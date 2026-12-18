







































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var doc=root.document;
if(!doc)return;


var WATCH=[
{id:'all',label:'EVERY BALL',short:'EVERY BALL',line:'Every delivery in full.'},
{id:'bch',label:'BOUNDARIES & CHANCES',short:'4s · 6s · CHANCES',line:'The fours, the sixes, the wickets and the chances: a drop, a catch that fell short, a close lbw.'},
{id:'wch',label:'WICKETS & CHANCES',short:'WKTS · CHANCES',line:'Wickets, drops, catches that fell short, close lbws. The balls that nearly were.'},
{id:'bnd',label:'BOUNDARIES ONLY',short:'4s · 6s',line:'The fours and the sixes, and nothing else.'},
{id:'wkt',label:'WICKETS ONLY',short:'WICKETS',line:'Only the wickets.'},
{id:'none',label:'NO HIGHLIGHTS',short:'TEXT ONLY',line:'The scoreboard and the commentary. The fastest way to find out.'}
];





var NUMBERS={story:true};
var STORY={id:'story',label:'THE STORY',short:'THE STORY',line:'Follows the match: every ball of a close finish, the fours, sixes and chances in between, only the wickets when it is one-sided.'};
var PAR_RR={T20:8,T10:9.5,ODI:5.6};

function levels(){return NUMBERS.story?[STORY].concat(WATCH):WATCH;}



var WATCH_PREF='tonk.mgr.watch.v1';
function prefWatch(){
var v=null;
try{v=root.localStorage?root.localStorage.getItem(WATCH_PREF):null;}catch(e){v=null;}
var ok=false;
levels().forEach(function(w){if(w.id===v)ok=true;});
return ok?v:null;
}
function keepWatch(id){try{if(root.localStorage)root.localStorage.setItem(WATCH_PREF,String(id));}catch(e){}}
function defWatch(){return prefWatch()||(NUMBERS.story?'story':DEF.watch);}
var PACES=[1,2,4];
var CAMS=[{n:1,id:'top',label:'TOP'},{n:2,id:'tv',label:'TV'},{n:3,id:'side',label:'SIDE'},{n:4,id:'umpire',label:'UMP'}];
var DEF={v:1,watch:'bch',pace:1,cam:1,prompts:false,stopW:true,n:5,intr:'off',pmf:'over'};
var COL={
ink:'#0E1210',cream:'#F4ECD8',lime:'#C8F03C',six:'#EEFF9A',glow:'rgba(200, 240, 60, 0.38)',red:'#FF5A4F',
amber:'#F5A524',cyan:'#3FD0E8',navy:'#14264A',deep:'#0B1733',dot:'rgba(244, 236, 216, 0.62)',
turfA:'#357F3A',turfB:'#2E7534',pitch:'#D8BE8A'
};



var TQ={run:0,del:0.14,s0:0.2,sk:0.075,smin:0.24,smax:0.5,th0:0.12,thk:0.05,hold:0.2,gap:0.08};
var TH={run:0.38,del:0.4,s0:0.36,sk:0.22,smin:0.55,smax:1.3,th0:0.34,thk:0.1,hold:0.9,gap:0.3};
var VIEW_M=68;
var SAVE_MS=1000;
var CARD_MS=2600;


function readMs(text,lo,hi){var n=str(text).trim().split(/\s+/).length;return Math.min(hi||6000,Math.max(lo||2500,1000+300*n));}
var PAINT_MS=250;
var SLICE_MS=8;
var SIMMING_MS=150;

var POS={STRIKER:{x: -0.42,z:9.45},NON_STRIKER:{x: -1.05,z: -9.55},BAT:{x:0,z:8.95},KEEPER:{x:0.35,z:13.4},
MARK:{x:0.6,z: -24},RELEASE:{x:0.3,z: -9.3},FOLLOW:{x:0.6,z: -6.2},UMP_B:{x: -0.2,z: -12.3},UMP_L:{x: -26,z:9.6}};


function now(){return root.performance&&performance.now?performance.now():Date.now();}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function lerp(a,b,u){return a+(b-a)*u;}
function ease(u){u=clamp(u,0,1);return u*u*(3-2*u);}
function easeOut(u){u=clamp(u,0,1);return 1-(1-u)*(1-u);}
function str(v){return v===null||v===undefined?'':String(v);}
function upper(v){return str(v).toUpperCase();}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function raf(fn){return(root.requestAnimationFrame||function(f){return root.setTimeout(function(){f(now());},16);})(fn);}
function caf(id){(root.cancelAnimationFrame||root.clearTimeout)(id);}
function report(e,where){try{if(root.console)console.error('[TC.ManagerCentre] '+where,e);}catch(x){}}
function Mg(){var M=TC.Manager;return M&&M.match&&typeof M.match.plan==='function'?M:null;}
function FMx(){return TC.FullMatch;}
function hashStr(s){var U=TC.Util;if(U&&U.hashString)return U.hashString(String(s));var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h;}
function rngFor(s){var U=TC.Util;return U&&U.makeRng?U.makeRng(hashStr(s)||1):Math.random;}
function oversOf(balls){balls=Math.max(0,Math.round(num(balls,0)));var o=Math.floor(balls/6),b=balls%6;return b?o+'.'+b:String(o);}
function ordinal(n){var s=['TH','ST','ND','RD'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
function nbsp(s){return str(s).replace(/ /g,' ');}


function h(tag,cls,a,kids){
var e=doc.createElement(tag);
if(cls)e.className=cls;
if(a){
for(var k in a){
if(!has(a,k))continue;
var v=a[k];
if(v===null||v===undefined||v===false)continue;
if(k==='text')e.textContent=glue(v);
else if(k==='on'){for(var ev in v)if(has(v,ev))e.addEventListener(ev,v[ev]);}
else e.setAttribute(k,v===true?'':v);
}
}
if(kids)for(var i=0;i<kids.length;i++)if(kids[i])e.appendChild(typeof kids[i]==='string'?doc.createTextNode(kids[i]):kids[i]);
return e;
}


function glue(s){return str(s).replace(/ \u00b7 /g,'\u00a0\u00b7 ').replace(/(\d) \u00d7 (\d)/g,'$1\u00a0\u00d7\u00a0$2');}

function wordsEl(s){
var frag=doc.createDocumentFragment();
glue(s).split(/(\S*-\S+)/).forEach(function(part,k){
if(part)frag.appendChild(k%2?h('span','mmc-nw',{text:part}):doc.createTextNode(part));
});
return frag;
}

function txt(el,s){if(!el)return;s=glue(s);if(el.textContent!==s)el.textContent=s;}
function tog(el,c,on){if(el&&el.classList.contains(c)!== !!on)el.classList.toggle(c,!!on);}
function show(el,on){if(el&&el.hidden=== !!on)el.hidden= !on;}
function attr(el,k,v){if(!el)return;v=str(v);if(el.getAttribute(k)!==v)el.setAttribute(k,v);}
function clear(el){while(el&&el.firstChild)el.removeChild(el.firstChild);}
function nameEl(tag,cls,name){return h(tag,'tc-name '+(cls||''),{text:nbsp(name)});}


var S={
open:false,o:null,mm:null,mgr:null,el:null,
cv:null,ctx:null,bg:null,wg:null,g:null,lay:'',size:'',
mk:null,glide:null,an:null,keep:null,
run:null,wait:0,raf:0,ts:0,anyFrame:false,hid:false,relayDue:false,
card:null,cardT:0,sheet:null,modalQ:[],
paintAt:0,paintDue:false,saveAt:0,saveT:0,lowEnd:false,frameSkip:false,fskip:0,
wagInn: -1,wagN:0,tag:'',tagSpr:null,sides:null,
view:'field',pbg:null,pbgKey:'',overBalls:[],lastOverBalls:null,replayQ:null,replayT:0,setupWas:'',pendIntr:null,intrShow:null,
v3d:'off',lensKey:'',lensFails:0,clipFull:false,saveDirty:false,syncAt:0,needSync:false,
perf:{frames:0,drawMs:0,maxMs:0,job:{}},
press:null,bubble:null,hold:[],unhook:[],ro:null,lastNote:null
};


function mm(){return S.mm;}
function fm(){return S.mm?S.mm.fm:null;}

function mPlayer(id){
var f=fm(),p=null;
if(!f||id===null||id===undefined)return null;
['A','B'].forEach(function(s){((f.teams&&f.teams[s]&&f.teams[s].players)||[]).forEach(function(x){if(!p&&x&&String(x.id)===String(id))p=x;});});
return p;
}

function pronM(t,who){return TC.Pron?TC.Pron.fill(String(t),TC.Pron.world?TC.Pron.world(who):who):String(t);}
function inn(){var F=FMx(),f=fm();try{return F&&f?F.currentInnings(f):null;}catch(e){return null;}}
function live(){var f=fm(),i=inn();return!!f&& !!i&& !f.result&&i.status==='in_progress';}
function isTest(){var F=FMx(),f=fm();try{return!!(F&&f&&F.isTest(f));}catch(e){return false;}}
function oursBat(){var i=inn();return!!i&&i.battingSide===(S.mm?S.mm.side:'A');}
function CE(){return S.mm?S.mm.centre:DEF;}
function watch(){var w=CE().watch;if(w==='story')return STORY;for(var i=0;i<WATCH.length;i++)if(WATCH[i].id===w)return WATCH[i];return WATCH[1];}
function pace(){var p=CE().pace;return PACES.indexOf(p)>=0?p:1;}



var WATCH_SHARE={all:1,bch:0.22,wch:0.12,bnd:0.17,wkt:0.05,none:0,story:0.22};
function watchTime(wid,p){
var info=null,left=0,test=false;
try{info=Mg().match.info(S.mm);}catch(e){info=null;}
if(!info)return'';
if(info.oversLimit){
var per=info.oversLimit*6,done=(info.innings||[]).filter(function(x){return!x.current;}).length;
left=Math.max(0,per*2-done*per-info.balls);
}else{test=true;left=540;}
var share=has(WATCH_SHARE,wid)?WATCH_SHARE[wid]:1;
var sec=left*(share*2.6/p+(1-share)*0.5/p);
if(wid==='none')sec=left*0.01;
if(test)return'ABOUT '+Math.max(1,Math.round(sec/60))+' MIN A DAY';
if(sec<45)return'UNDER A MINUTE';
return'ABOUT '+Math.max(1,Math.round(sec/60))+' MIN';
}
function humanOn(){return!!(S.mm&&S.mm.human);}
function hook(name){var G=TC.Game;return G&&typeof G[name]==='function'?G[name]:null;}
function cam3d(){return!!(hook('watchBall')&&hook('setWatchCamera'));}
function canPlay(){return!!hook('playManagerMatch');}


function ensureCentre(m){
var c=m.centre;
if(!c||typeof c!=='object'||Array.isArray(c))c=m.centre={};
for(var k in DEF)if(has(DEF,k)&&c[k]===undefined)c[k]=DEF[k];
if(!c.wag||typeof c.wag!=='object')c.wag={};
if(!c.worm||typeof c.worm!=='object')c.worm={};
if(c.watch===undefined||c.watch===DEF.watch&& !c.wPick)c.watch=defWatch();
var okW=false;levels().forEach(function(w){if(w.id===c.watch)okW=true;});
if(!okW)c.watch=defWatch();
if(PACES.indexOf(c.pace)<0)c.pace=DEF.pace;
if(!(c.cam>=1&&c.cam<=4))c.cam=1;
if(!(c.n>=1&&c.n<=200))c.n=DEF.n;
if(!c.pm||typeof c.pm!=='object'||Array.isArray(c.pm))c.pm={};
if(!c.ids||typeof c.ids!=='object'||Array.isArray(c.ids))c.ids={};
if(!c.rb||typeof c.rb!=='object'|| !Array.isArray(c.rb.cur)|| !Array.isArray(c.rb.last))c.rb={cur:[],last:[]};
if(!c.rp||typeof c.rp!=='object'|| !Array.isArray(c.rp.cur)|| !Array.isArray(c.rp.last))c.rp={cur:[],last:[]};
if(!Array.isArray(c.whys))c.whys=[];
if(['all','key','crucial','off'].indexOf(c.intr)<0)c.intr=DEF.intr;
if(has(c,'oc'))delete c.oc;
if(['bowler','over','batter','all'].indexOf(c.pmf)<0)c.pmf=DEF.pmf;
return c;
}


function teamOf(side){var f=fm();return f&&f.teams?f.teams[side]:null;}
function kitOf(side){
var t=teamOf(side),k=t&&t.kit?t.kit:null,ours=S.mm&&side===S.mm.side;


var f=fm(),K=TC.Kits;
if(K&&f&&f.teams&&f.teams.A&&f.teams.B&&k){
try{
if(!S.kits||S.kits.fm!==f)S.kits={fm:f,m:K.forMatch?K.forMatch(f.teams.A,f.teams.B,{home:S.mm&&S.mm.side==='B'?'B':'A'}):null};
if(S.kits.m)k=side==='A'?S.kits.m.A:side==='B'?S.kits.m.B:k;
}catch(e){}
}
var shirt=k&& /^#[0-9a-f]{6}$/i.test(k.shirt||'')?k.shirt:ours?'#1B8FB0':'#B81E2A';
var acc=k&& /^#[0-9a-f]{6}$/i.test(k.accent||'')?k.accent:ours?'#8CE9F7':'#F4ECD8';
return{shirt:shirt,accent:acc};
}
function shortName(e){return e?upper(e.short||e.name||''):'';}
function chaseWords(i){
var Ma=TC.Match;
try{var c=Ma&&typeof Ma.chase==='function'?Ma.chase(i):null;return c&&c.text?c.text:null;}catch(e){return null;}
}


function build(){
if(S.el)return S.el;
var E=S.el={};
E.layer=h('div','tc-ui mmc',{id:'tc-mmc',hidden:true});
E.scr=h('div','tc-screen mmc-scr',{role:'region','aria-label':'Match centre','data-lay':'p'});

E.score=h('button','mmc-score',{type:'button','aria-label':'Scorecard and match details',on:{click:function(){openSheet('match');}}});
E.team=h('span','mmc-team');E.runs=h('span','mmc-runs num');E.ovs=h('span','mmc-ovs num');E.rr=h('span','mmc-rr num');

E.s2=h('span','mmc-s2',null,[(E.s2a=h('span','mmc-s2a')),(E.s2b=h('span','mmc-s2b'))]);
E.score.appendChild(h('span','mmc-s1',null,[E.team,E.runs,E.ovs,E.rr]));
E.score.appendChild(E.s2);
E.det=h('div','mmc-det');
E.dRows={};

['ball','pship','last','bowl','cap'].forEach(function(k){
var row=h('div','mmc-drow mmc-drow--'+k,k==='ball'||k==='cap'?{hidden:true}:null),kk=h('span','mmc-dk'),vv=h('span','mmc-dv');
row.appendChild(kk);row.appendChild(vv);E.det.appendChild(row);
E.dRows[k]={row:row,k:kk,v:vv};
});
E.cardBtn=h('button','btn btn-ghost btn-sm mmc-scbtn',{type:'button',text:'SCORECARD',on:{click:function(){openSheet('match');}}});
E.det.appendChild(E.cardBtn);
E.info=h('section','mmc-info',null,[E.score,E.det]);

E.cams=h('div','mmc-cams',{role:'group','aria-label':'Camera'});
E.camBtns=CAMS.map(function(c){
var b=h('button','mmc-cam',{type:'button','data-cam':c.n,'aria-label':'Camera '+c.n+': '+c.label,on:{click:function(){setCam(c.n);}}},
[h('b',null,{text:String(c.n)}),h('i',null,{text:c.label})]);
E.cams.appendChild(b);
return b;
});
E.watchBtn=h('button','mmc-watch',{type:'button',on:{click:function(){openSheet('watch');}}},
[h('i',null,{text:'WATCH'}),(E.watchV=h('b',null,{text:''}))]);


E.cv=S.cv=h('canvas','mmc-field',{'aria-label':'The field from above',role:'img'});
E.fbox=h('div','mmc-fbox',null,[E.cv]);
E.card=h('div','mmc-card',{role:'status','aria-live':'polite',hidden:true,on:{click:function(){cardTap();}}});

E.oBan=h('button','mmc-oban',{type:'button',hidden:true,on:{click:function(e){e.stopPropagation();bannerTap();}}});
E.centre=h('div','mmc-centre',null,[E.fbox,E.card,E.oBan]);

E.tickOv=h('span','mmc-tick-ov');
E.chips=h('span','mmc-chips',{'aria-hidden':'true'});
E.chipEls=[];
for(var i=0;i<10;i++){var cp=h('span','chip mmc-chip',{hidden:true});E.chips.appendChild(cp);E.chipEls.push(cp);}
E.tickBtn=h('button','mmc-tickb',{type:'button','aria-label':'This over: details',on:{click:function(){overDetails();}}},[E.tickOv,E.chips]);

E.vSeg=h('button','mmc-vb',{type:'button','aria-pressed':'false',text:'PITCH','aria-label':'Pitch map',on:{click:function(){setView(nextView());}}});
E.pmSeg=h('div','mmc-pmseg',{role:'radiogroup','aria-label':'The pitch map shows',hidden:true});
E.pmBtns=PMF.map(function(x){
var b=h('button','mmc-pmb',{type:'button',role:'radio','data-f':x.id,'aria-checked':'false',text:x.label,on:{click:function(){setPmf(x.id);}}});
E.pmSeg.appendChild(b);
return b;
});



E.tline=h('div','mmc-tline',{'aria-live':'off'});
E.tickRow=h('div','mmc-tick-r',null,[E.tickBtn,E.pmSeg,E.vSeg]);
E.tick=h('div','mmc-tick',null,[E.tickRow,E.tline]);
E.centre.appendChild(E.tick);

E.sls=h('div','mmc-sls');
E.sl=[mkSlider(),mkSlider()];
E.sl.forEach(function(s){E.sls.appendChild(s.el);});
E.fq=mkFieldRow();
E.sls.appendChild(E.fq.el);
E.tq=mkTacRow();
E.sls.appendChild(E.tq.el);
E.note=h('p','mmc-note');
E.bBall=h('button','btn btn-primary mmc-b mmc-b-ball',{type:'button',text:'SIM BALL',on:{click:function(){press('ball');}}});
E.bOver=h('button','btn btn-secondary mmc-b mmc-b-over',{type:'button',text:'SIM OVER',on:{click:function(){press('over');}}});

E.bTo=h('button','btn btn-secondary mmc-b mmc-b-to',{type:'button','aria-label':'Sim to \u2026',on:{click:function(){openSheet('simto');}}},[h('span',null,{text:'SIM TO'})]);
var chev=h('span','ic mmc-b-chev',{'aria-hidden':'true'});
chev.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 4.5l7.5 7.5L9 19.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
E.bTo.appendChild(chev);
E.bMore=h('button','btn btn-ghost mmc-b mmc-b-more',{type:'button',text:'MORE',on:{click:function(){openSheet('more');}}});
E.bStop=h('button','btn btn-secondary mmc-b mmc-b-stop',{type:'button',text:'STOP',hidden:true,on:{click:function(){if(S.reel)reelSkip();else stopRun('user');}}});


E.bPlay=h('button','btn btn-primary mmc-b mmc-b-hero',{type:'button',hidden:true,'aria-label':'Play the match: you bat and bowl every ball',on:{click:function(){playTheMatch();}}},
[h('span','mmc-hero-t',{text:'PLAY THE MATCH'}),h('span','mmc-hero-s',{text:'You bat and bowl every ball'})]);

E.apChip=h('button','mmc-watch mmc-ap',{type:'button',on:{click:function(){openSheet('approach');}}},
[(E.apK=h('i',null,{text:'APPROACH'})),(E.apV=h('b',null,{text:''}))]);
E.watchBtn.classList.add('mmc-wb');
E.acts=h('div','mmc-acts',null,[E.bPlay,E.bBall,E.bOver,E.bStop,E.bTo,E.watchBtn,E.apChip,E.bMore]);

E.ctlSc=h('div','mmc-ctl-sc',null,[E.sls,E.note]);
E.ctlHold=h('div','mmc-ctl-hold',{hidden:true},[E.ctlSc]);
E.ctl=h('section','mmc-ctl',{'aria-label':'Controls'},[E.acts,E.ctlHold]);

E.hole=h('div','mmc-hole',{'aria-hidden':'true'});


E.pTitle=h('h3','pui-modal-t mmc-pt',{id:'mmc-pt'});
E.pX=h('button','btn btn-icon pui-modal-x mmc-x',{type:'button','aria-label':'Close',on:{click:function(){closeSheet(true);}}});
E.pX.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
E.pTabs=h('div','mmc-tabs',{hidden:true});
E.pBody=h('div','mmc-pb');
E.pFoot=h('div','mmc-pf',{hidden:true});
E.panel=h('div','pui-modal-card mmc-panel',{role:'dialog','aria-modal':'true','aria-labelledby':'mmc-pt'},[h('header','mmc-ph',null,[E.pTitle]),E.pX,E.pTabs,E.pBody]);
E.sheet=h('div','pui-modal mmc-sheet',{hidden:true,on:{click:function(ev){if(ev.target===E.sheet)sheetScrim();}}},[E.panel]);
[E.hole,E.info,E.centre,E.ctl].forEach(function(x){E.scr.appendChild(x);});
E.layer.appendChild(E.scr);

E.reelL=h('span','mmc-reel-l');
E.reel=h('div','mmc-reel',{hidden:true,role:'status','aria-live':'polite'},[E.reelL]);
E.skipHint=h('span','mmc-skiphint tc-skipchip',{hidden:true,'aria-hidden':'true',text:'TAP TO SKIP'});
E.layer.appendChild(E.reel);
E.layer.appendChild(E.skipHint);
E.layer.appendChild(E.sheet);

E.cv.addEventListener('pointerdown',fieldDown);
E.cv.addEventListener('pointerup',fieldUp);
E.cv.addEventListener('pointercancel',fieldUp);
E.cv.addEventListener('pointerleave',fieldUp);
E.cv.addEventListener('contextmenu',function(ev){ev.preventDefault();});
E.cv.addEventListener('contextrestored',function(){redrawAll();});
S.ctx=E.cv.getContext('2d',{alpha:false});
S.mk=mkMarkers();
return E;
}
function mkSlider(){
var s={who:null,id:null,kind:null,cells:[]};
s.dot=h('span','mmc-sl-on',{'aria-hidden':'true'});
s.name=h('span','tc-name mmc-sl-name');
s.fig=h('span','mmc-sl-fig num');
s.bar=h('div','mmc-sl-bar',{role:'radiogroup'});
var labels=aggLabels();
for(var l= -2;l<=2;l++){
(function(lv){
var c=h('button','mmc-step mmc-step--'+(lv+2),{type:'button',role:'radio','aria-checked':'false','data-l':lv,
'aria-label':labels.long[lv+2],on:{click:function(){setLevel(s,lv);}}},
[h('span',null,{text:labels.short[lv+2]})]);
s.cells.push(c);
s.bar.appendChild(c);
})(l);
}
s.el=h('div','mmc-sl',{hidden:true},[h('div','mmc-sl-who',null,[s.dot,s.name,s.fig]),s.bar]);
return s;
}


function mkFieldRow(){
var r={btns:[]};
var b=h('button','mmc-step mmc-fq-b',{type:'button','aria-pressed':'false','data-p':'auto','aria-label':'Field: your plan sets it',on:{click:function(){quickField('auto');}}},
[h('span',null,{text:'AUTO'})]);
r.btns.push(b);
r.set=TC.SetFieldButton?TC.SetFieldButton.make({cls:'mmc-fq-set',attrs:{'data-fid':'fq-set'}}):null;
if(r.set)r.set.addEventListener('click',function(){if(!running0())openFieldEditor();});
r.el=h('div','mmc-sl mmc-fq',{hidden:true},[h('div','mmc-fq-bar',{role:'group','aria-label':'The field'},[b,r.set])]);
return r;
}
function running0(){return!!(E0()&&E0().fq&&E0().fq.btns[0].disabled);}
function E0(){return S.el;}

function fieldWord(key,type){var n=TC.Fielding&&TC.Fielding.nameOf?TC.Fielding.nameOf(key,type):'';return n||upper(key);}
function quickField(preset){
var M=Mg();
if(!M|| !live()||oursBat())return;
try{M.match.call(S.mm,'field',preset);}catch(e){report(e,'field');}
sfx('ui_tap');
fieldBuild(true);kick();
paintCtl();
saveSoon();
}
function aggLabels(){
var A=TC.ManagerData&&TC.ManagerData.AGG?TC.ManagerData.AGG:null;
return{short:A&&A.short?A.short:['V DEF','DEF','NOR','AGG','V AGG'],
long:A&&A.labels?A.labels:['VERY DEFENSIVE','DEFENSIVE','NORMAL','AGGRESSIVE','VERY AGGRESSIVE'],
bat:A&&A.bat?A.bat:[],bowl:A&&A.bowl?A.bowl:[]};
}
function attach(){
var E=build(),root2=doc.getElementById('ui-root')||doc.body;
if(E.layer.parentNode!==root2||root2.lastChild!==E.layer)root2.appendChild(E.layer);
E.layer.hidden=false;
E.scr.classList.add('is-in');
S.lowEnd= /(^|\s)tier-(low|potato)(\s|$)/.test(doc.documentElement.className);
S.frameSkip= /(^|\s)tier-potato(\s|$)/.test(doc.documentElement.className);
if(!S.ro&&root.ResizeObserver){


try{S.ro=new root.ResizeObserver(function(){if(S.roDue)return;S.roDue=true;raf(function(){S.roDue=false;relayout(false);});});S.ro.observe(E.layer);S.ro.observe(E.fbox);}catch(e){S.ro=null;}
}
root.addEventListener('resize',onResize);
doc.addEventListener('visibilitychange',onVis);
doc.addEventListener('click',swallowClick,true);
doc.addEventListener('pointerdown',tapDown,true);
}
function detach(){
var E=S.el;
if(!E)return;
E.scr.classList.remove('is-in');
E.layer.hidden=true;
root.removeEventListener('resize',onResize);
doc.removeEventListener('visibilitychange',onVis);
doc.removeEventListener('click',swallowClick,true);
doc.removeEventListener('pointerdown',tapDown,true);
if(S.ro){try{S.ro.disconnect();}catch(e){}S.ro=null;}
}
function onResize(){relayout(false);}




function onVis(){if(doc.visibilityState==='visible'&&S.open)redrawAll();}
function redrawAll(){if(!S.open|| !S.el)return;S.size='';relayout(true);}
function remeasure(){if(S.open&&S.el){relayout(false);frame();}}



function relayout(force){
var E=S.el;
if(!E|| !S.open)return;


if(S.hid){S.relayDue=true;return;}
var W=root.innerWidth||360,H=root.innerHeight||640;
var lay=W>H*1.15?'l3':'p';
if(lay!==S.lay){S.lay=lay;attr(E.scr,'data-lay',lay);if(S.mm)paintInfo();}



var tb=E.tick&&E.tick.offsetHeight?Math.max(0,E.tick.offsetTop+E.tick.offsetHeight+4-E.fbox.offsetTop):0,mt=tb+'px';
if(S.cv.style.marginTop!==mt)S.cv.style.marginTop=mt;
S.capKey='';
var bw=E.fbox.clientWidth,bh=E.fbox.clientHeight-tb;
var sideC=Math.floor(Math.max(80,Math.min(bw,bh)));
var dpr=clamp(root.devicePixelRatio||1,1,S.lowEnd?2:2.5);
var key=sideC+'x'+dpr;
S.nameW=0;S.figBase=0;
E.sl.forEach(function(sl){sl.fitDue=true;});
if(key===S.size&& !force){paintCtl();placeBanner();return;}
var tR=now();
S.size=key;
var cv=S.cv;
cv.style.width=sideC+'px';
cv.style.height=sideC+'px';
cv.width=Math.round(sideC*dpr);
cv.height=Math.round(sideC*dpr);
var half=sideC/2;
S.g={side:sideC,dpr:dpr,cx:half,cy:half,k:(half-1)/VIEW_M,R:half-1,mr:clamp(sideC*0.021,4,8)};
drawBg();
wagonRedraw();
fieldBuild(false);
if(S.an)restartAnimGeometry();
frame();
if(S.mm)paintBar();
S.lensKey='';
applyLens();
placeBanner();
pm('relayout',tR);
}

function uiK(){
var v=1;
try{v=parseFloat(root.getComputedStyle(doc.documentElement).getPropertyValue('--ui-k'))||1;}catch(e){v=1;}
return clamp(v,1,1.6);
}

var P0={x:0,y:0};
function toS(x,z,mir,out){
var g=S.g;out=out||P0;
out.x=g.cx+(mir? -x:x)*g.k;
out.y=g.cy+z*g.k;
return out;
}


function mkCanvas(w,hgt){var c=doc.createElement('canvas');c.width=w;c.height=hgt;return c;}
function drawBg(){
var g=S.g,cv=S.cv;
if(!S.bg||S.bg.width!==cv.width||S.bg.height!==cv.height)S.bg=mkCanvas(cv.width,cv.height);
var c=S.bg.getContext('2d'),d=g.dpr;
c.setTransform(1,0,0,1,0,0);
c.fillStyle=COL.deep;
c.fillRect(0,0,S.bg.width,S.bg.height);
c.setTransform(d,0,0,d,0,0);
var cx=g.cx,cy=g.cy,R=g.R,rope=62*g.k;

var sg=c.createRadialGradient(cx,cy,rope,cx,cy,R);
sg.addColorStop(0,'#1E3563');sg.addColorStop(1,'#0B1733');
c.fillStyle=sg;
c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.fill();
c.strokeStyle='rgba(244, 236, 216, 0.06)';
c.lineWidth=1;
for(var r=rope+4;r<R-1;r+=3.2){c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.stroke();}
var rng=rngFor('mmc-crowd'),cols=['rgba(244,236,216,0.30)','rgba(63,208,232,0.28)','rgba(200,240,60,0.22)','rgba(255,90,79,0.24)','rgba(242,194,48,0.26)'];
var n=Math.round((R-rope)*R*0.55);
for(var i=0;i<n;i++){
var a=rng()*Math.PI*2,rr=rope+4+rng()*(R-rope-5);
c.fillStyle=cols[(rng()*cols.length)|0];
c.fillRect(cx+Math.cos(a)*rr-0.6,cy+Math.sin(a)*rr-0.6,1.2,1.2);
}

c.save();
c.beginPath();c.arc(cx,cy,rope,0,Math.PI*2);c.clip();
var sw=Math.max(6,8*g.k);
for(var x=cx-rope-(rope%sw);x<cx+rope;x+=sw*2){
c.fillStyle=COL.turfA;c.fillRect(x,cy-rope,sw,rope*2);
c.fillStyle=COL.turfB;c.fillRect(x+sw,cy-rope,sw,rope*2);
}
var vg=c.createRadialGradient(cx,cy,rope*0.45,cx,cy,rope);
vg.addColorStop(0,'rgba(11, 23, 51, 0)');vg.addColorStop(1,'rgba(11, 23, 51, 0.32)');
c.fillStyle=vg;c.fillRect(cx-rope,cy-rope,rope*2,rope*2);

c.fillStyle='rgba(244, 236, 216, 0.05)';
c.fillRect(cx-9*g.k,cy-13.5*g.k,18*g.k,27*g.k);
c.restore();

c.setLineDash([3,4]);
c.strokeStyle='rgba(244, 236, 216, 0.38)';
c.lineWidth=1;
TC.Util.ringCanvas(c,cx,cy,g.k);c.stroke();
c.setLineDash([]);
c.strokeStyle='rgba(14, 18, 16, 0.55)';c.lineWidth=4;
c.beginPath();c.arc(cx,cy,rope+1.5,0,Math.PI*2);c.stroke();
c.strokeStyle=COL.cream;c.lineWidth=2;
c.beginPath();c.arc(cx,cy,rope,0,Math.PI*2);c.stroke();

var pw=Math.max(5,3.05*g.k),pl=22*g.k;
c.fillStyle=COL.pitch;
c.strokeStyle='rgba(14, 18, 16, 0.45)';c.lineWidth=1;
c.fillRect(cx-pw/2,cy-pl/2,pw,pl);
c.strokeRect(cx-pw/2+0.5,cy-pl/2+0.5,pw-1,pl-1);
c.strokeStyle='rgba(255, 255, 255, 0.85)';c.lineWidth=1;
[8.84,-8.84].forEach(function(z){c.beginPath();c.moveTo(cx-pw*0.9,cy+z*g.k);c.lineTo(cx+pw*0.9,cy+z*g.k);c.stroke();});
c.fillStyle=COL.ink;
[10.06,-10.06].forEach(function(z){c.fillRect(cx-1.2,cy+z*g.k-0.8,2.4,1.6);});
}




function wagonRedraw(){
var g=S.g;
if(!g|| !S.cv)return;
if(!S.wg||S.wg.width!==S.cv.width||S.wg.height!==S.cv.height)S.wg=mkCanvas(S.cv.width,S.cv.height);

var c=S.wg.getContext('2d');
c.setTransform(1,0,0,1,0,0);
if(S.bg)c.drawImage(S.bg,0,0);else c.clearRect(0,0,S.wg.width,S.wg.height);
S.wagN=0;
var f=fm(),i=f?f.current: -1;
S.wagInn=i;
var list=S.mm&&S.mm.centre&&S.mm.centre.wag?S.mm.centre.wag[String(i)]:null;
if(!list)return;
for(var j=0;j+2<list.length;j+=3)wagonLine(c,list[j]/10,list[j+1]/10,list[j+2]);
S.wagN=list.length;
}
function wagonLine(c,x,z,code){
var g=S.g,d=g.dpr,out=code&64,six=code&32,four=code&16,runs=code&15;
c.setTransform(d,0,0,d,0,0);
var o=toS(POS.BAT.x,POS.BAT.z,false,{x:0,y:0}),e=toS(x,z,false,{x:0,y:0});
if(out){
c.strokeStyle='rgba(255, 90, 79, 0.85)';c.lineWidth=1.6;
c.beginPath();c.moveTo(e.x-3,e.y-3);c.lineTo(e.x+3,e.y+3);c.moveTo(e.x+3,e.y-3);c.lineTo(e.x-3,e.y+3);c.stroke();
return;
}
if(!runs&& !four&& !six)return;
c.lineCap='round';
c.strokeStyle=six?'rgba(238, 255, 154, 0.55)':four?'rgba(200, 240, 60, 0.5)':'rgba(244, 236, 216, 0.3)';
c.lineWidth=six?1.8:four?1.5:1;
c.beginPath();c.moveTo(o.x,o.y);c.lineTo(e.x,e.y);c.stroke();
}
function wagonAdd(planned,ev,mir){
var m=S.mm,f=fm();
if(!m|| !f)return;
var c=planned.contact||{},p=planned.play||null,br=planned.ballResult||{},end=null;
if(ev.wicket&&p&&p.result==='caught'&&p.collectPos)end=p.collectPos;
else if(c.connected&&c.launch&&(br.runs>0||br.boundary)){
if(br.boundary){
var hp=probeOf(c);
end=hp?(br.boundary===6?(hp.crowdLanding||hp.boundary):hp.boundary):null;
if(!end&&p&&p.collectPos)end=p.collectPos;
}else if(p&&p.collectPos)end=p.collectPos;
}
if(!end|| !isFinite(end.x)|| !isFinite(end.z))return;
var x=mir? -end.x:end.x,z=end.z;
var dd=Math.sqrt(x*x+z*z);
if(dd>VIEW_M-1){x*=(VIEW_M-1)/dd;z*=(VIEW_M-1)/dd;}
var code=(ev.wicket?64:0)+(br.boundary===6?32:br.boundary===4?16:0)+clamp(br.runs|0,0,15);
var key=String(ev.inn),list=m.centre.wag[key]||(m.centre.wag[key]=[]);
list.push(Math.round(x*10),Math.round(z*10),code);

if(S.wg&& !S.hid&&S.wagInn===ev.inn&&f.current===ev.inn){wagonLine(S.wg.getContext('2d'),x,z,code);S.wagN=list.length;}
}





function mkMarkers(){
var out=[];
for(var i=0;i<15;i++)out.push({i:i,kind:i<9?'f':i===9?'k':i===10?'b':i<13?'bat':'u',x:0,y:0,hx:0,hy:0,fx:0,fy:0,
r:6,fill:'#888',ring:COL.cream,name:'',label:'',id:null,vis:false,fix:i>=9&&i<=12});
return out;
}

function fieldBuild(glide){
var M=Mg(),g=S.g,m=S.mm;
if(!M|| !g|| !m)return;
var v=null;
try{v=M.match.view(m);}catch(e){report(e,'view');v=null;}
var mk=S.mk,i,mir= !!(v&&v.mirror),r=g.mr,tmp={x:0,y:0};
var cur=inn(),fside=cur?cur.bowlingSide:'B',bside=cur?cur.battingSide:'A';
var fk=kitOf(fside),bk=kitOf(bside);
S.mir=mir;
for(i=0;i<15;i++)mk[i].vis=false;
if(v&&v.fielders){
v.fielders.forEach(function(f,j){
if(j>8)return;
var q=mk[j];
toS(f.x,f.z,mir,tmp);
q.hx=tmp.x;q.hy=tmp.y;q.vis=true;q.r=r;q.fill=fk.shirt;q.ring=fk.accent;
q.name=upper(f.name||'');q.label=upper(f.label||'');q.id=f.playerId||null;q.up= !!f.up;
});
}
var setM=function(q,wx,wz,name,label,fill,ring,rad){
toS(wx,wz,mir,tmp);
q.hx=tmp.x;q.hy=tmp.y;q.vis=true;q.r=rad;q.fill=fill;q.ring=ring;q.name=upper(name||'');q.label=label;
};
if(v&&cur){
var kp=v.keeper||{x:POS.KEEPER.x,z:POS.KEEPER.z};
setM(mk[9],kp.x,kp.z,v.keeper?v.keeper.name:'','KEEPER',fk.shirt,fk.accent,r);
setM(mk[10],POS.MARK.x,POS.MARK.z,v.bowler?v.bowler.name:'','BOWLER',fk.shirt,fk.accent,r);
setM(mk[11],POS.STRIKER.x,POS.STRIKER.z,v.striker?v.striker.name:'','ON STRIKE',bk.shirt,bk.accent,r);
setM(mk[12],POS.NON_STRIKER.x,POS.NON_STRIKER.z,v.nonStriker?v.nonStriker.name:'','NON-STRIKER',bk.shirt,bk.accent,r);
setM(mk[13],POS.UMP_B.x,POS.UMP_B.z,'','UMPIRE','#F4ECD8',COL.ink,r*0.72);
setM(mk[14],POS.UMP_L.x,POS.UMP_L.z,'','UMPIRE','#F4ECD8',COL.ink,r*0.72);
mk[11].id=cur.batters&&cur.batters[cur.strikerIdx]&&cur.batters[cur.strikerIdx].player?cur.batters[cur.strikerIdx].player.id:null;
mk[12].id=cur.batters&&cur.batters[cur.nonStrikerIdx]&&cur.batters[cur.nonStrikerIdx].player?cur.batters[cur.nonStrikerIdx].player.id:null;
var bwE=FMx()&&FMx().currentBowler?FMx().currentBowler(fm()):null;
mk[10].id=bwE&&bwE.player?bwE.player.id:null;
}
relax(mk);
if(glide&&S.anyFrame){
var far=0;
for(i=0;i<15;i++){
var q=mk[i];
if(!q.vis)continue;
q.fx=q.x;q.fy=q.y;
var dx=q.hx-q.x,dy=q.hy-q.y;
if(dx*dx+dy*dy>far)far=dx*dx+dy*dy;


q.polar=q.kind==='f'||q.i===14;
if(q.polar){
var ax=q.x-g.cx,ay=q.y-g.cy,bx=q.hx-g.cx,by=q.hy-g.cy,d=Math.atan2(by,bx)-Math.atan2(ay,ax);
while(d>Math.PI)d-=2*Math.PI;
while(d< -Math.PI)d+=2*Math.PI;
q.r0=Math.sqrt(ax*ax+ay*ay);q.r1=Math.sqrt(bx*bx+by*by);q.t0=Math.atan2(ay,ax);q.dt=d;
}
}
var farM=Math.sqrt(far)/g.k;
S.glide={t:0,dur:farM>18?0.42:0.24};
}else{
for(i=0;i<15;i++){mk[i].x=mk[i].hx;mk[i].y=mk[i].hy;}
S.glide=null;
}
S.anyFrame=true;
}

function relax(mk){
for(var it=0;it<8;it++){
var moved=false;
for(var a=0;a<15;a++){
var A=mk[a];
if(!A.vis)continue;
for(var b=a+1;b<15;b++){
var B=mk[b];
if(!B.vis)continue;
var dx=B.hx-A.hx,dy=B.hy-A.hy,d2=dx*dx+dy*dy,md=A.r+B.r+1.5;
if(d2>=md*md)continue;
var wa=A.fix?0:1,wb=B.fix?0:1;
if(!wa&& !wb){wb=1;}
var d=Math.sqrt(d2),ux,uy;
if(d<0.01){ux=a<b?1: -1;uy=0;d=0;}else{ux=dx/d;uy=dy/d;}
var push=md-d,sa=push*wa/(wa+wb),sb=push*wb/(wa+wb);
A.hx-=ux*sa;A.hy-=uy*sa;B.hx+=ux*sb;B.hy+=uy*sb;
moved=true;
}
}
if(!moved)break;
}
}
function markerBase(q,out){
if(S.glide&&q.vis){
var u=ease(S.glide.t/S.glide.dur);
if(q.polar){var r=lerp(q.r0,q.r1,u),th=q.t0+q.dt*u;out.x=S.g.cx+Math.cos(th)*r;out.y=S.g.cy+Math.sin(th)*r;}
else{out.x=lerp(q.fx,q.hx,u);out.y=lerp(q.fy,q.hy,u);}
}else{out.x=q.hx;out.y=q.hy;}
return out;
}






function whyOf(ball,ev){
var w=whyOf0(ball,ev),evs=ev&&ev.events||[];

var ms=evs.indexOf('hundred')>=0?'HUNDRED':evs.indexOf('fifty')>=0?'FIFTY':'';
if(ms){
var msw=ms+' FOR '+upper(ev.batter||'');
w=w?{kind:w.kind,rank:Math.max(w.rank,ms==='HUNDRED'?70:40),label:w.label+' · '+msw}:{kind:'milestone',rank:ms==='HUNDRED'?70:40,label:msw};
}

if(w&&ev){var I=fm()?fm().innings[ev.inn]:null;w.side=ev.ours==='bat'?'OURS':ev.ours==='bowl'?'THEIRS':'';w.bat=I?I.battingSide:null;}
return w;
}
function whyOf0(ball,ev){
var c=ball.contact||{},p=ball.play||{},br=ball.ballResult||{},dp=ev&&ev.depth?ev.depth:null,ch=dp?dp.chance:null;
if(ev&&ev.wicket)return{kind:'wicket',rank:100,label:'WICKET · '+howWords(ev.wicket,p)};
var at=posWords(p.fielderLabel||(dp&&dp.fielder?dp.fielder.label:''));
if(p.dropped||ch==='drop')return{kind:'chance',rank:60,label:'CHANCE · DROPPED'+(at?(at.who?' BY ':' AT ')+at.w:'')};
if(ch==='runout_missed'||ch==='run_out_missed')return{kind:'chance',rank:55,label:'CHANCE · RUN OUT MISSED'};
if(ch==='stumping_missed')return{kind:'chance',rank:55,label:'CHANCE · STUMPING MISSED'};
if(p.fellShort||ch==='edge_short')return{kind:'chance',rank:50,label:'CHANCE · '+(c.edge&&c.edge!=='none'?'EDGED, FELL SHORT':'FELL SHORT')+(at?' OF '+at.w:'')};
if(c.missOutcome==='pad_not_out'){var lb=lbwClose(ball);if(lb)return{kind:'chance',rank:45,label:'CHANCE · LBW, '+lb};}
if(br.boundary===6||br.boundary===4){

var hp=probeOf(c),six=br.boundary===6,L=null;
L=hp?(six?hp.crowdLanding||hp.boundary:hp.boundary):null;
var ok=L&&isFinite(L.x)&&isFinite(L.z);
if(six)return{kind:'six',rank:30,label:'SIX'+(ok?' · '+Math.round(Math.sqrt(L.x*L.x+(L.z-POS.BAT.z)*(L.z-POS.BAT.z)))+' m':'')};
return{kind:'four',rank:20,label:'FOUR'+(ok?' · '+upper(regionName(L.x,L.z)):c.connected?'':' · '+upper(br.byesType==='legbye'?'LEG BYES':'BYES'))};
}
return null;
}

function probeOf(c){
var L=c&&c.connected?c.launch:null,Ph=TC.Physics,hp=null;
if(!L||typeof L!=='object'|| !Ph||typeof Ph.hitProbe!=='function')return null;
if(L.__hp!==undefined)return L.__hp;
try{hp=Ph.hitProbe(L);}catch(e){hp=null;}
try{Object.defineProperty(L,'__hp',{value:hp,enumerable:false,writable:true,configurable:true});}catch(e2){}
return hp;
}

function posWords(lb){
var t=upper(lb).trim();
if(!t)return null;
if(/KEEPER|^WK$/.test(t))return{w:'THE KEEPER',who:true};
if(t==='BOWLER')return{w:'THE BOWLER',who:true};
return{w:t,who:false};
}
function howWords(w,p){
var how=String(w&&w.how||''),at=posWords(p&&p.fielderLabel||'');
if(how==='caught_behind'||(how==='caught'&&at&&at.w==='THE KEEPER'))return'CAUGHT BEHIND';
if(how==='caught')return at&&at.w==='THE BOWLER'?'CAUGHT AND BOWLED':'CAUGHT'+(at?' AT '+at.w:'');
return upper(how.replace(/_/g,' '))||'OUT';
}
var LBW_CLOSE=0.05;


function lbwClose(ball){
var Ph=TC.Physics,d=ball.delivery,tr=ball.traj,c=ball.contact||{},tk=null;
if(!Ph||typeof Ph.trackBall!=='function'|| !d|| !tr||typeof tr.sample!=='function'|| !tr.samples)return'';
var shot= !!(c.shot&&c.anim!=='duck'&&c.timing&&c.timing.grade&&c.timing.grade!=='leave');
try{tk=Ph.trackBall(d,tr,{impact:c.padFirst?tr.arrival:(tr.padHit||tr.arrival),shot:shot});}catch(e){tk=null;}
if(!tk)return'';
if(tk.verdict==='umpires_call')return'UMPIRE\u2019S CALL';
if(tk.verdict==='out')return'NOT GIVEN';
if(!(isFinite(tk.margin)&&tk.margin> -LBW_CLOSE))return'';
return tk.reason==='missing'?'MISSING BY A WHISKER':tk.reason==='pitched_outside_leg'?'PITCHED JUST OUTSIDE LEG':'JUST OUTSIDE THE LINE';
}


function momentOf(ball,ev){
var c=ball.contact||{},p=ball.play||{};
if(ev&&ev.wicket)return'wicket';
if(p.dropped)return'drop';
if(c.edge&&c.edge!=='none')return'edge';
if(c.missOutcome==='pad_not_out')return'appeal';
if(c.missOutcome==='beaten')return'beaten';
if(p.fellShort)return'short';
if(p.save)return'save';
if(p.misfield)return'misfield';
return null;
}


function storyNow(f,i){
if(!f|| !i||f.result)return'mid';
if(closeOf(f,i))return'close';
var lim=isFinite(i.oversLimit)&& !f.test,need=i.target>0?i.target-i.runs:null;
if(lim){
var left=i.oversLimit*6-i.balls,par=PAR_RR[f.format]||8;
if(need!==null&&left>0&&Math.abs(need*6/left-par)>=4)return'flat';
return(i.wickets|0)>=7?'flat':'mid';
}
var F=FMx(),bl=F&&typeof F.ballsLeft==='function'?num(F.ballsLeft(f),0):0;
if(need!==null&&bl>0&&(need*6/bl>=6||need*6/bl<=1.5))return'flat';
return(i.wickets|0)>=7?'flat':'mid';
}

function hlOf(why,sm){
var w=watch().id,k=why?why.kind:'';
if(w==='story'){
if(!sm){var f0=fm();sm=storyNow(f0,f0?FMx().currentInnings(f0):null);}
w=sm==='close'?'all':sm==='flat'?'wkt':'bch';
}
if(w==='all')return true;
if(w==='none')return false;
if(w==='bnd')return k==='six'||k==='four';
if(w==='wkt')return k==='wicket';
if(w==='wch')return k==='wicket'||k==='chance'||k==='milestone';
return!!k;
}
function isHighlight(ball,ev){return hlOf(whyOf(ball,ev));}
var TMP={x:0,y:0},TMP2={x:0,y:0},SMP={x:0,y:0,z:0};
var DASH=[4,4],NODASH=[];

function startAnim(ball,ev,hl,pre){
var g=S.g,tA=now();
if(!g)return;
var T=hl?TH:TQ,k=hl?Math.sqrt(pace()):pace();
var c=ball.contact||{},p=ball.play||null,br=ball.ballResult||{},tr=ball.traj||null,mir=pre.mir;
var A={hl:hl,T:T,k:k,t:0,ev:ev,ball:ball,mir:mir,pre:pre,runs:0,swap:false,flash:null,label:null,
ring: -1,keeperTo:null,sp:null,sn:0,st:null,sb: -1,tEnd:0,chaser:null,moves:[],thr:null,col:COL.cream};
var t=0;
A.r0=t;t+=T.run;A.r1=t;
A.d0=t;t+=T.del;A.d1=t;

var tArr=tr&&tr.arrival?tr.arrival.t:0.6;
if(!c.connected){
if(ev.wicket&&(ev.wicket.how==='bowled'))tArr=tr&&tr.atStumps?tr.atStumps.t:tArr;
else if(ev.wicket&&ev.wicket.how==='lbw')tArr=tr&&tr.arrival?tr.arrival.t:tArr;
else tArr=tr&&tr.keeper?tr.keeper.t:tArr;
}
A.dp=new Float32Array(3*10);
for(var i=0;i<10;i++){
var tt=tArr*i/9;
if(tr&&typeof tr.sample==='function')tr.sample(tt,SMP);else{SMP.x=0;SMP.y=1;SMP.z=lerp(-9,9,i/9);}
toS(SMP.x,SMP.z,mir,TMP);
A.dp[i*3]=TMP.x;A.dp[i*3+1]=TMP.y;A.dp[i*3+2]=SMP.y;
}
A.pitch=null;
if(tr&&tr.bounce){toS(tr.bounce.x,tr.bounce.z,mir,TMP);A.pitch={x:TMP.x,y:TMP.y};A.pitchU=clamp(tr.bounce.t/tArr,0,1);}

var hit=null;
if(c.connected&&c.launch&&TC.Physics&&typeof TC.Physics.simulateHit==='function'){
try{hit=TC.Physics.simulateHit(c.launch);}catch(e){hit=null;}
}
var tEnd=0;
if(hit){
if(p&&p.result==='caught'&&p.catchT)tEnd=p.catchT;
else if(br.boundary===6)tEnd=hit.crowdLanding?hit.crowdLanding.t:hit.boundary?hit.boundary.t+0.3:hit.duration;
else if(br.boundary===4)tEnd=hit.boundary?hit.boundary.t:p&&p.collectT?p.collectT:hit.duration;
else if(p&&p.collectT)tEnd=p.collectT;
else tEnd=hit.stop?hit.stop.t:hit.duration;
tEnd=clamp(num(tEnd,1),0.12,Math.max(0.12,num(hit.duration,tEnd)));
var N=36;
A.sp=new Float32Array(N*3);A.st=new Float32Array(N);A.sn=N;
for(var j=0;j<N;j++){
var tj=tEnd*j/(N-1);
hit.sample(tj,SMP);
var x=SMP.x,z=SMP.z,dd=Math.sqrt(x*x+z*z);
if(dd>VIEW_M-0.5){x*=(VIEW_M-0.5)/dd;z*=(VIEW_M-0.5)/dd;}
toS(x,z,mir,TMP);
A.sp[j*3]=TMP.x;A.sp[j*3+1]=TMP.y;A.sp[j*3+2]=Math.max(0,SMP.y);
A.st[j]=tj;
}
A.sb=hit.firstBounce?hit.firstBounce.t: -1;
A.tEnd=tEnd;
}else if(!c.connected&&br.byes>0){

var lb=br.byesType==='legbye',ex=lb? -9:7,ez=lb?24:26,N2=12;
A.sp=new Float32Array(N2*3);A.st=new Float32Array(N2);A.sn=N2;
var sx0=lb?POS.STRIKER.x:POS.KEEPER.x,sz0=lb?POS.BAT.z:POS.KEEPER.z;
for(var q=0;q<N2;q++){
var u=q/(N2-1);
toS(lerp(sx0,ex,easeOut(u)),lerp(sz0,ez,easeOut(u)),mir,TMP);
A.sp[q*3]=TMP.x;A.sp[q*3+1]=TMP.y;A.sp[q*3+2]=0;A.st[q]=u*1.6;
}
A.sb=0;A.tEnd=tEnd=1.6;
}
var shotDur=A.sp?clamp(T.s0+T.sk*tEnd,T.smin,T.smax):0;
A.s0=t;t+=shotDur;A.s1=t;

if(p&&p.chaser&&hit){
var ci=p.chaser.index>=0?p.chaser.index:p.chaser.index=== -1?9:10;
toS(p.chaser.to.x,p.chaser.to.z,mir,TMP);
A.chaser={i:ci,tx:TMP.x,ty:TMP.y,t0:num(p.chaser.startT,0.2),t1:Math.max(num(p.chaser.arriveT,tEnd),num(p.chaser.startT,0.2)+0.05)};
if(p.catchBy||br.dismissal)A.ring=ci;
}
if(p&&p.fielderMoves&&hit){
p.fielderMoves.forEach(function(mv){
if(!mv|| !mv.to||mv.index===undefined)return;
var mi=mv.index>=0?mv.index:mv.index=== -1?9:10;
if(A.chaser&&mi===A.chaser.i)return;
toS(mv.to.x,mv.to.z,mir,TMP);
A.moves.push({i:mi,tx:TMP.x,ty:TMP.y});
});
}

var runs=br.boundary?0:(br.runs|0)+(br.byes|0);
if(br.extrasType==='wide'||br.extrasType==='noball')runs=Math.max(0,(br.runs|0)-1+(br.byes|0));
A.runs=clamp(runs,0,4);
if(p&&p.throw&&p.throw.to&&hit&& !br.boundary){
var fromP=p.collectPos||p.throw.from;
toS(fromP.x,fromP.z,mir,TMP);toS(p.throw.to.x,p.throw.to.z,mir,TMP2);
A.thr={fx:TMP.x,fy:TMP.y,tx:TMP2.x,ty:TMP2.y,toEnd:p.throw.toEnd};
}
var thDur=A.thr||A.runs?T.th0+T.thk*A.runs:0;
A.t0=t;t+=thDur;A.t1=t;
A.h0=t;t+=T.hold;A.dur=t;

toS(POS.STRIKER.x,POS.STRIKER.z,mir,TMP);A.se={x:TMP.x,y:TMP.y};
toS(POS.NON_STRIKER.x,POS.NON_STRIKER.z,mir,TMP);A.ne={x:TMP.x,y:TMP.y};
toS(POS.RELEASE.x,POS.RELEASE.z,mir,TMP);A.rel={x:TMP.x,y:TMP.y};
toS(POS.FOLLOW.x,POS.FOLLOW.z,mir,TMP);A.fol={x:TMP.x,y:TMP.y};
A.swap=A.runs%2===1;

resultLook(A,ball,ev,hit,mir);
S.an=A;
S.keep=null;
pm('anim',tA);
kick();
}
function restartAnimGeometry(){

if(S.an)endAnim(true);
}
function resultLook(A,ball,ev,hit,mir){
var br=ball.ballResult||{},p=ball.play||{},c=ball.contact||{},w=ev.wicket,ch=momentOf(ball,ev);
var col=COL.dot,text='',sub='',at=null;
var endP=A.sp&&A.sn?{x:A.sp[(A.sn-1)*3],y:A.sp[(A.sn-1)*3+1]}:{x:A.dp[27],y:A.dp[28]};
if(w){
col=COL.red;
var how=w.how;
text='OUT';
sub=how==='caught'?(p.catchBy&&p.catchBy.index=== -2?'CAUGHT & BOWLED':'CAUGHT'):how==='caught_behind'?'CAUGHT BEHIND':how==='bowled'?'BOWLED':
how==='lbw'?'LBW':how==='run_out'?'RUN OUT':how==='stumped'?'STUMPED':how==='hit_wicket'?'HIT WICKET':upper(how||'');
if(how==='bowled'){toS(0,10.06,mir,TMP);at={x:TMP.x,y:TMP.y};A.flash={x:TMP.x,y:TMP.y,col:COL.red,kind:'stumps'};}
else if(how==='lbw'){at={x:A.dp[27],y:A.dp[28]};A.flash={x:at.x,y:at.y,col:COL.red,kind:'pad'};}
else if(how==='stumped'){toS(0,10.06,mir,TMP);at={x:TMP.x,y:TMP.y};A.keeperTo={x:TMP.x,y:TMP.y+2};A.flash={x:TMP.x,y:TMP.y,col:COL.red,kind:'stumps'};A.ring=9;}
else if(how==='run_out'){
var toEnd=A.thr&&A.thr.toEnd==='bowler'? -10.06:10.06;
toS(0,toEnd,mir,TMP);at={x:TMP.x,y:TMP.y};
if(A.thr){A.thr.tx=TMP.x;A.thr.ty=TMP.y;}
A.flash={x:TMP.x,y:TMP.y,col:COL.red,kind:'stumps'};
}else{at=endP;A.flash={x:endP.x,y:endP.y,col:COL.red,kind:'catch'};}
}else if(br.boundary===6){
col=COL.six;text='SIX';at=endP;A.flash={x:endP.x,y:endP.y,col:COL.six,kind:'crowd'};
if(hit&&hit.boundary){toS(hit.boundary.x,hit.boundary.z,mir,TMP);A.rope={x:TMP.x,y:TMP.y};}
}else if(br.boundary===4){
col=COL.lime;text='FOUR';at=endP;A.flash={x:endP.x,y:endP.y,col:COL.lime,kind:'rope'};
}else if(br.extrasType==='wide'){col=COL.amber;text='WIDE';at=endP;if((br.runs|0)+(br.byes|0)>1)sub='+'+((br.runs|0)+(br.byes|0)-1);}
else if(br.extrasType==='noball'){col=COL.amber;text='NO BALL';at=endP;if(br.runs>1)sub='+'+(br.runs-1);}
else if(br.byes){col=COL.amber;text=br.byes+(br.byesType==='bye'?' BYE':' LEG BYE')+(br.byes===1?'':'S');at=endP;}
else if(br.runs>0){col=COL.cream;text=String(br.runs);at=endP;}
else{col=COL.dot;text='';at=endP;}

if(A.hl&& !w&&ch){
var CH={drop:'DROPPED',edge:'EDGED',appeal:'APPEAL',beaten:'BEATEN',short:'FELL SHORT',save:'WHAT A SAVE',misfield:'MISFIELD'};
if(!text||text==='1'||text==='2'||text==='3'){sub=text?text+(text==='1'?' RUN':' RUNS'):(ch==='appeal'?'NOT OUT':'');text=CH[ch]||text;if(ch==='drop')col=COL.amber;}
else sub=ch==='edge'?'OFF THE EDGE':ch==='drop'?'DROPPED':sub;
}
if(ch==='drop'&&p.catchBy===null&&p.chaser)A.ring=p.chaser.index>=0?p.chaser.index:p.chaser.index=== -1?9:10;

if(!text&& !w&&Feel()){
var bl=null;
try{bl=Feel().ballLine(ev,{format:fm()?fm().format:null});}catch(eI){bl=null;}
var IW={leave:'LEFT',duck:'SWAYED',block:'BLOCKED',swing:'SWUNG',edge:'EDGED',loft:'IN THE AIR',charge:'CHARGED',drive:'DRIVEN',rotate:''};
if(bl&&bl.intent&&IW[bl.intent]){text=IW[bl.intent];A.lcol=COL.cream;at=endP;}
}
A.col=col;
if(text){
var g=S.g,c2=S.ctx,big=A.hl?clamp(g.side*0.085,17,28):clamp(g.side*0.06,13,19);
c2.font=big+'px "Lilita One", "Arial Black", Impact, sans-serif';
var tw=c2.measureText(text).width,sw=0,sf=Math.round(big*0.5);
if(sub){c2.font='800 '+sf+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';sw=c2.measureText(sub).width;}
var lx=clamp(at.x,Math.max(tw,sw)/2+6,g.side-Math.max(tw,sw)/2-6),ly=clamp(at.y-big*0.9,big+4,g.side-(sub?sf+8:6));
A.label={text:text,sub:sub,col:A.lcol||col,x:lx,y:ly,size:big,sf:sf};
}
}

function animPositions(A){
var mk=S.mk,i,q,t=A.t;

for(i=0;i<15;i++){q=mk[i];if(!q.vis)continue;markerBase(q,TMP);q.x=TMP.x;q.y=TMP.y;}

var bw=mk[10];
if(bw.vis){
if(t<A.d0){var u0=A.r1>A.r0?ease((t-A.r0)/(A.r1-A.r0)):1;bw.x=lerp(bw.x,A.rel.x,u0);bw.y=lerp(bw.y,A.rel.y,u0);}
else{var u1=ease((t-A.d0)/Math.max(0.05,(A.d1-A.d0)*1.6));bw.x=lerp(A.rel.x,A.fol.x,u1);bw.y=lerp(A.rel.y,A.fol.y,u1);}
}

var tp=A.sp&&t>=A.s0?clamp((t-A.s0)/Math.max(0.01,A.s1-A.s0),0,1)*A.tEnd: -1;
if(A.chaser&&tp>=0){
q=mk[A.chaser.i];
if(q&&q.vis){var uc=ease((tp-A.chaser.t0)/(A.chaser.t1-A.chaser.t0));q.x=lerp(q.x,A.chaser.tx,uc);q.y=lerp(q.y,A.chaser.ty,uc);}
}
if(A.moves.length&&tp>=0){
var um=ease(tp/Math.max(0.2,A.tEnd));
for(i=0;i<A.moves.length;i++){q=mk[A.moves[i].i];if(q&&q.vis){q.x=lerp(q.x,A.moves[i].tx,um*0.8);q.y=lerp(q.y,A.moves[i].ty,um*0.8);}}
}
if(A.keeperTo&&t>=A.d1){q=mk[9];var uk=ease((t-A.d1)/0.25);q.x=lerp(q.x,A.keeperTo.x,uk);q.y=lerp(q.y,A.keeperTo.y,uk);}

if(A.runs>0){
var rs=A.sp?A.s0+(A.s1-A.s0)*0.15:A.d1,re=Math.max(A.t1,rs+0.1);
var ur=clamp((t-rs)/(re-rs),0,1)*A.runs,done=Math.floor(ur),part=ease(ur-done);
if(ur>=A.runs){done=A.runs;part=0;}
var sAt=done%2===0,s=mk[11],n=mk[12];

var ax=sAt?A.se.x:A.ne.x,ay=sAt?A.se.y:A.ne.y,bx=sAt?A.ne.x:A.se.x,by=sAt?A.ne.y:A.se.y;
if(s.vis){s.x=lerp(ax,bx,part)+3;s.y=lerp(ay,by,part);}
if(n.vis){n.x=lerp(bx,ax,part)-3;n.y=lerp(by,ay,part);}
}
}

var BALL={x:0,y:0,h:0,vis:false,ph:''};
function ballNow(A){
var t=A.t,B=BALL;
B.vis=false;
if(t>=A.d0&&t<A.d1){
var u=(t-A.d0)/(A.d1-A.d0)*9,i=Math.min(8,Math.floor(u)),f=u-i;
B.x=lerp(A.dp[i*3],A.dp[i*3+3],f);B.y=lerp(A.dp[i*3+1],A.dp[i*3+4],f);B.h=lerp(A.dp[i*3+2],A.dp[i*3+5],f);
B.vis=true;B.ph='del';
}else if(A.sp&&t>=A.s0&&t<A.s1+(A.thr?0:A.T.hold)){
var tp=clamp((t-A.s0)/Math.max(0.01,A.s1-A.s0),0,1)*A.tEnd;
var j=pathIdx(A,tp),fj=A.st[j+1]>A.st[j]?clamp((tp-A.st[j])/(A.st[j+1]-A.st[j]),0,1):0;
B.x=lerp(A.sp[j*3],A.sp[j*3+3],fj);B.y=lerp(A.sp[j*3+1],A.sp[j*3+4],fj);B.h=lerp(A.sp[j*3+2],A.sp[j*3+5],fj);
B.vis= !(A.ev&&A.ev.boundary===6&&t>=A.s1);
B.ph='shot';
}else if(A.thr&&t>=A.t0&&t<A.t1){
var ut=ease((t-A.t0)/(A.t1-A.t0));
B.x=lerp(A.thr.fx,A.thr.tx,ut);B.y=lerp(A.thr.fy,A.thr.ty,ut);B.h=Math.sin(ut*Math.PI)*4;B.vis=true;B.ph='thr';
}else if(!A.sp&&t>=A.d1&&t<A.h0+0.2){
B.x=A.dp[27];B.y=A.dp[28];B.h=A.dp[29];B.vis=t<A.h0;B.ph='end';
}
return B;
}
function pathIdx(A,tp){
var n=A.sn,lo=0,hi=n-2;
if(tp<=A.st[0])return 0;
if(tp>=A.st[n-1])return n-2;
while(lo<hi){var mid=(lo+hi+1)>>1;if(A.st[mid]<=tp)lo=mid;else hi=mid-1;}
return lo;
}
function endAnim(instant){
var A=S.an;
if(!A)return;
if(!instant){A.t=A.dur;animPositions(A);}
else{A.t=A.dur;animPositions(A);}

if(A.swap){
var s=S.mk[11],n=S.mk[12],x=s.x,y=s.y;
s.x=n.x;s.y=n.y;n.x=x;n.y=y;
}
S.keep=A;
S.an=null;
onBallShown(A);
}




function kick(){if(!S.raf&& !S.inLoop&&S.open&& !S.hid){S.ts=0;S.raf=raf(loop);}}
function loop(ts){
S.raf=0;
if(!S.open||S.hid)return;

if(S.frameSkip&&(S.an||S.glide)){S.fskip^=1;if(S.fskip){S.raf=raf(loop);return;}}
var dt=S.ts?clamp((ts-S.ts)/1000,0,0.1):0;
S.ts=ts;
S.inLoop=true;
try{tick(dt);}catch(e){report(e,'frame');S.run=null;S.an=null;}
S.inLoop=false;


if(!S.raf&&S.open&& !S.hid&&(S.an||S.glide||S.run||S.paintDue||S.setupFor))S.raf=raf(loop);
}
function tick(dt){
if(S.glide){S.glide.t+=dt*(S.an?S.an.k:pace());if(S.glide.t>=S.glide.dur){S.glide=null;settle();}}
if(S.an){
S.an.t+=dt*S.an.k;

if(S.an.onRes&&S.an.t>=S.an.h0){var said=S.an.onRes;S.an.onRes=null;said();}
if(S.an&&S.an.t>=S.an.dur)endAnim(false);
}
if(S.card&&S.cardT&&now()>S.cardT&&S.run){var nx=S.cardWait;hideCard();if(nx&&fm()&&nx.inn===fm().current)showCard(nx);}
if(S.run&& !S.an&& !S.clip){
if(S.wait>0)S.wait-=dt*pace();
if(S.wait<=0){
if(S.run.stop&& !S.instPlan)finishRun();
else if(watch().id==='none'||S.run.kind!=='ball'||S.instPlan)fastSlice();
else nextBall();
}
}
if(S.paintDue&&(!S.run||now()-S.paintAt>PAINT_MS)&& !S.an)paint();
frame();
}
function settle(){var mk=S.mk;for(var i=0;i<15;i++){mk[i].x=mk[i].hx;mk[i].y=mk[i].hy;}}

function frame(){
var c=S.ctx,g=S.g;
if(!c|| !g|| !S.bg||S.hid)return;
if(lensShows())return;
var t0=now();
if(S.an)animPositions(S.an);
else if(S.glide){for(var i=0;i<15;i++){var q=S.mk[i];if(q.vis){markerBase(q,TMP);q.x=TMP.x;q.y=TMP.y;}}}
if(S.view==='pitch'&&S.mm){
drawPitchView(c);
var pms=now()-t0,PP=S.perf;
PP.frames++;PP.drawMs+=pms;if(pms>PP.maxMs)PP.maxMs=pms;
return;
}
c.setTransform(1,0,0,1,0,0);
c.drawImage(S.wg||S.bg,0,0);
c.setTransform(g.dpr,0,0,g.dpr,0,0);


drawSides(c);
if(S.tag)drawTag(c,S.tag);
if(S.replayQ&&S.replayQ.label)drawReplayTag(c,S.replayQ.label);
var A=S.an||S.keep;
if(A)drawPath(c,A,!S.an);
drawMarkers(c,A);
if(S.an)drawBall(c,S.an);
if(A&&A.label)drawLabel(c,A,!S.an);
if(S.bubble)drawBubble(c);
var ms=now()-t0,P=S.perf;
P.frames++;P.drawMs+=ms;if(ms>P.maxMs)P.maxMs=ms;
}
function drawPath(c,A,rest){
var t=rest?A.dur:A.t;

if(A.pitch&&A.hl&&t>=A.d0+(A.d1-A.d0)*A.pitchU){
c.fillStyle='rgba(14, 18, 16, 0.55)';
c.beginPath();c.arc(A.pitch.x,A.pitch.y,2.2,0,Math.PI*2);c.fill();
c.strokeStyle=COL.cream;c.lineWidth=1;
c.beginPath();c.arc(A.pitch.x,A.pitch.y,3.4,0,Math.PI*2);c.stroke();
}
if(!A.sp||t<A.s0){
if(!A.sp&&t>=A.d1&&A.flash)drawFlash(c,A,t);
return;
}
var tp=clamp((t-A.s0)/Math.max(0.01,A.s1-A.s0),0,1)*A.tEnd;
var j=pathIdx(A,tp),fj=A.st[j+1]>A.st[j]?clamp((tp-A.st[j])/(A.st[j+1]-A.st[j]),0,1):0;
var hx=lerp(A.sp[j*3],A.sp[j*3+3],fj),hy=lerp(A.sp[j*3+1],A.sp[j*3+4],fj);
var air=A.sb<0?A.tEnd:A.sb;
var w=A.hl?2.4:1.8,six=A.col===COL.six;
c.lineCap='round';c.lineJoin='round';
for(var pass=0;pass<(six?2:1);pass++){
c.strokeStyle=pass===0&&six?COL.glow:A.col;
c.lineWidth=pass===0&&six?w+4:w;

c.setLineDash(DASH);
c.beginPath();c.moveTo(A.sp[0],A.sp[1]);
var k;
for(k=1;k<=j&&A.st[k]<=air;k++)c.lineTo(A.sp[k*3],A.sp[k*3+1]);
if(tp<=air)c.lineTo(hx,hy);
c.stroke();
if(tp>air){
c.setLineDash(NODASH);
c.beginPath();
var k0=Math.max(0,k-1);
c.moveTo(A.sp[k0*3],A.sp[k0*3+1]);
for(;k<=j;k++)c.lineTo(A.sp[k*3],A.sp[k*3+1]);
c.lineTo(hx,hy);
c.stroke();
}
}
c.setLineDash(NODASH);
if(A.sb>=0&&tp>=A.sb&&A.sb>0.05){

var bj=pathIdx(A,A.sb);
c.strokeStyle=A.col;c.lineWidth=1;
c.beginPath();c.arc(A.sp[bj*3],A.sp[bj*3+1],2.4,0,Math.PI*2);c.stroke();
}
if(A.thr&&t>=A.t0){
var ut=rest?1:ease((t-A.t0)/Math.max(0.01,A.t1-A.t0));
c.strokeStyle='rgba(244, 236, 216, 0.45)';c.lineWidth=1;c.setLineDash(DASH);
c.beginPath();c.moveTo(A.thr.fx,A.thr.fy);c.lineTo(lerp(A.thr.fx,A.thr.tx,ut),lerp(A.thr.fy,A.thr.ty,ut));c.stroke();
c.setLineDash(NODASH);
}
if(A.flash&&t>=A.s1-0.02)drawFlash(c,A,t);
}
function drawFlash(c,A,t){
var F=A.flash,t0=A.kind==='x'?0:(A.sp?A.s1:A.d1);
if(F.kind==='stumps'&&A.thr)t0=A.t1;
var u=clamp((t-t0)/0.45,0,1);
if(t<t0)return;
var rr=3+u*(F.kind==='crowd'?10:7);
c.globalAlpha=1-u*0.75;
c.strokeStyle=F.col;c.lineWidth=2;
c.beginPath();c.arc(F.x,F.y,rr,0,Math.PI*2);c.stroke();
if(F.kind==='catch'||F.kind==='stumps'||F.kind==='pad'){
c.lineWidth=2;
c.beginPath();c.moveTo(F.x-3.5,F.y-3.5);c.lineTo(F.x+3.5,F.y+3.5);c.moveTo(F.x+3.5,F.y-3.5);c.lineTo(F.x-3.5,F.y+3.5);c.stroke();
}
c.globalAlpha=1;
}
function drawMarkers(c,A){
var mk=S.mk,g=S.g;
for(var i=14;i>=0;i--){
var q=mk[i];
if(!q.vis)continue;
var r=q.r;

c.fillStyle='rgba(0, 0, 0, 0.28)';
c.beginPath();c.arc(q.x+1,q.y+1.4,r,0,Math.PI*2);c.fill();
c.fillStyle=q.fill;
c.beginPath();c.arc(q.x,q.y,r,0,Math.PI*2);c.fill();
c.lineWidth=Math.max(1.2,r*0.28);
c.strokeStyle=q.ring;
c.beginPath();c.arc(q.x,q.y,r-c.lineWidth/2,0,Math.PI*2);c.stroke();
c.lineWidth=1;
c.strokeStyle=COL.ink;
c.beginPath();c.arc(q.x,q.y,r+0.5,0,Math.PI*2);c.stroke();
if(q.kind==='u'){c.fillStyle=COL.ink;c.beginPath();c.arc(q.x,q.y,r*0.32,0,Math.PI*2);c.fill();}
else if(q.kind==='k'){c.fillStyle=COL.cream;c.fillRect(q.x-r*0.5,q.y-r*0.22,r,r*0.44);}
if(i===11){

c.strokeStyle=COL.lime;c.lineWidth=1.6;
c.beginPath();c.arc(q.x,q.y,r+3,0,Math.PI*2);c.stroke();
}
if(q.up&&q.kind==='f'){

c.strokeStyle=COL.cyan;c.lineWidth=1.4;
c.beginPath();c.moveTo(q.x-3,q.y-r-2);c.lineTo(q.x,q.y-r-5);c.lineTo(q.x+3,q.y-r-2);c.stroke();
}
}
if(A&&A.ring>=0){
var qq=mk[A.ring],t=S.an?S.an.t:A.dur;
if(qq&&qq.vis&&t>=(A.sp?A.s1-0.05:A.d1)){
c.strokeStyle=A.col;c.lineWidth=2;
c.beginPath();c.arc(qq.x,qq.y,qq.r+4,0,Math.PI*2);c.stroke();
}
}
if(S.bubble&&S.bubble.i>=0){
var b=mk[S.bubble.i];
if(b&&b.vis){c.strokeStyle=COL.cream;c.lineWidth=1.5;c.beginPath();c.arc(b.x,b.y,b.r+3.5,0,Math.PI*2);c.stroke();}
}
void g;
}
function drawBall(c,A){
var B=ballNow(A);
if(!B.vis)return;
var lift=B.h*S.g.k*0.45,r=3.1+Math.min(B.h,30)*0.075;
c.fillStyle='rgba(0, 0, 0, 0.38)';
c.beginPath();c.ellipse(B.x+lift*0.3,B.y+1,3,1.8,0,0,Math.PI*2);c.fill();
c.fillStyle=S.redBall?'#D0313A':'#FFFDF5';
c.strokeStyle=COL.ink;c.lineWidth=1.2;
c.beginPath();c.arc(B.x,B.y-lift,r,0,Math.PI*2);c.fill();c.stroke();
}
function drawLabel(c,A,rest){
var L=A.label,t=rest?A.dur:A.t,t0=A.sp?A.s1:A.d1;
if(t<t0-0.02)return;
var u=clamp((t-t0)/0.18,0,1),sc=A.hl?0.6+0.4*easeOut(u)+0.08*Math.sin(u*Math.PI):1;
var alpha=rest?0.85:1;
c.save();
c.globalAlpha=alpha*(A.hl?1:u);
c.translate(L.x,L.y);
c.scale(sc,sc);
c.textAlign='center';c.textBaseline='middle';
c.font=L.size+'px "Lilita One", "Arial Black", Impact, sans-serif';
c.lineJoin='round';
c.lineWidth=Math.max(3,L.size*0.2);
c.strokeStyle=COL.ink;
c.strokeText(L.text,0,0);
c.fillStyle=L.col;
c.fillText(L.text,0,0);
if(L.sub){
c.font='800 '+L.sf+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
c.lineWidth=3;c.strokeText(L.sub,0,L.size*0.62);
c.fillStyle=COL.cream;c.fillText(L.sub,0,L.size*0.62);
}
c.restore();
}


function inCircle(w){var r=S.g.side/2,hw=w/2+3;return hw>=r?r:r-Math.sqrt(r*r-hw*hw)+1;}


function sprite(text,o){
var g=S.g,d=g.dpr,fs=o.size,cvs=mkCanvas(1,1),c=cvs.getContext('2d');
c.font='800 '+fs+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
var tw=Math.ceil(c.measureText(text).width)+(o.pad||0)*2,th=fs+(o.tag?7:4);
var W=o.rot?th:tw,H=o.rot?tw:th;
cvs.width=Math.ceil(W*d);cvs.height=Math.ceil(H*d);
c=cvs.getContext('2d');
c.setTransform(d,0,0,d,0,0);
if(o.rot){c.translate(W/2,H/2);c.rotate(o.rot*Math.PI/180);c.translate(-tw/2,-th/2);}
if(o.tag){c.fillStyle=o.bg||'#3FD0E8';c.strokeStyle=COL.ink;c.lineWidth=1.5;roundRect(c,0.75,0.75,tw-1.5,th-1.5,4);c.fill();c.stroke();}
c.font='800 '+fs+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
c.fillStyle=o.color;c.textAlign='center';c.textBaseline='middle';
c.fillText(text,tw/2,th/2+0.5);
return{cv:cvs,w:W,h:H};
}
function drawSides(c){
var g=S.g,key=S.size;
if(!S.sides||S.sides.key!==key){
var fs=g.side>260?10:9,col='rgba(244, 236, 216, 0.55)';
S.sides={key:key,offL:sprite('OFF SIDE',{size:fs,color:col,rot: -90}),legL:sprite('LEG SIDE',{size:fs,color:col,rot: -90}),
offR:sprite('OFF SIDE',{size:fs,color:col,rot:90}),legR:sprite('LEG SIDE',{size:fs,color:col,rot:90})};
}
var sideX=g.R-(VIEW_M-62)*g.k/2,L=S.mir?S.sides.offL:S.sides.legL,R=S.mir?S.sides.legR:S.sides.offR;
c.drawImage(L.cv,g.cx-sideX-L.w/2,g.cy-L.h/2,L.w,L.h);
c.drawImage(R.cv,g.cx+sideX-R.w/2,g.cy-R.h/2,R.w,R.h);
}
function drawTag(c,tag){
var g=S.g;
if(!S.tagSpr||S.tagSpr.text!==tag||S.tagSpr.key!==S.size){
S.tagSpr=sprite(tag,{size:g.side>260?11:10,color:COL.ink,tag:true,pad:6});
S.tagSpr.text=tag;S.tagSpr.key=S.size;
}
var T=S.tagSpr;
c.drawImage(T.cv,g.cx-T.w/2,inCircle(T.w),T.w,T.h);
}

function drawReplayTag(c,text){
var g=S.g;
if(!S.rpSpr||S.rpSpr.text!==text||S.rpSpr.key!==S.size){
S.rpSpr=sprite(text,{size:g.side>260?11:10,color:COL.ink,tag:true,pad:6,bg:COL.cream});
S.rpSpr.text=text;S.rpSpr.key=S.size;
}
c.drawImage(S.rpSpr.cv,g.cx-S.rpSpr.w/2,g.side-inCircle(S.rpSpr.w)-S.rpSpr.h,S.rpSpr.w,S.rpSpr.h);
}
function drawBubble(c){
var B=S.bubble,q=B.i>=0?S.mk[B.i]:null,g=S.g;
if(!q|| !q.vis)return;
var x=clamp(q.x,B.w/2+4,g.side-B.w/2-4),y=q.y-q.r-18;
if(y<16)y=q.y+q.r+18;
c.fillStyle='rgba(11, 23, 51, 0.94)';
c.strokeStyle=COL.ink;c.lineWidth=1.5;
roundRect(c,x-B.w/2,y-11,B.w,22,5);
c.fill();c.stroke();
c.fillStyle=COL.cream;
c.textAlign='center';c.textBaseline='middle';
c.font='800 13px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
c.fillText(B.text,x,y+0.5);
}
function roundRect(c,x,y,w,hh,r){
c.beginPath();
c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);
c.lineTo(x+w,y+hh-r);c.quadraticCurveTo(x+w,y+hh,x+w-r,y+hh);
c.lineTo(x+r,y+hh);c.quadraticCurveTo(x,y+hh,x,y+hh-r);
c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);
c.closePath();
}


function fieldPick(ev){
var r=S.cv.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top,best= -1,bd=22*22;
for(var i=0;i<15;i++){
var q=S.mk[i];
if(!q.vis)continue;
var dx=q.x-x,dy=q.y-y,d2=dx*dx+dy*dy;
if(d2<bd){bd=d2;best=i;}
}
return best;
}
function fieldDown(ev){
if(S.reel||S.clip||lensShows())return;
var i=fieldPick(ev);
clearTimeout(S.press);
if((i===11||i===12)&&S.mk[i].id&& !S.run&&S.view!=='pitch'&&S.mm&&S.mm.tac&&S.mm.tac.on&&live()&& !oursBat()){openSheet('scout',{id:S.mk[i].id});return;}
if(i<0){if(S.bubble){S.bubble=null;frame();}return;}
var q=S.mk[i],words=(q.name?q.name+' · ':'')+q.label;
S.ctx.font='800 13px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
S.bubble={i:i,text:words,w:S.ctx.measureText(words).width+16,until:0};
frame();
}
function fieldUp(){
if(!S.bubble)return;
clearTimeout(S.press);
S.press=root.setTimeout(function(){S.bubble=null;frame();},1800);
}


function canSim(){return S.open&&live()&& !humanOn()&& !S.sheet&& !S.reel&& !S.reelDue;}
var REEL_CAP=8;



function runOf(R){
R.stop=null;R.why=null;R.count=0;R.t0=now();
R.picks=R.kind!=='ball'&&watch().id!=='none'?[]:null;
R.rest=[];R.cards=null;R.wev=null;
R.cap=R.kind==='over'||(R.kind==='overs'&&R.n<=1)?12:REEL_CAP;


R.iq=Feel()?Feel().reelQuota(R.cap===REEL_CAP):null;
return R;
}

function Feel(){var F=TC.ManagerFeel;return F&&typeof F.intentOf==='function'?F:null;}

function intentPick(R,ev){
var F=Feel(),f=fm();
if(!F|| !R|| !R.iq|| !ev|| !f)return null;
var w=null;
try{w=F.reelIntent(R.iq,ev,{watch:watch().id,format:f.format,key:S.mm.key||''});}catch(e){report(e,'intent');w=null;}
if(w)w.bat=S.mm.side;
return w;
}


function shown(b){
var F=Feel(),c=null;
if(!F|| !b)return b;
try{c=F.shownContact(b);}catch(e){c=null;}
if(!c)return b;
var x={};
for(var k in b)if(has(b,k))x[k]=b[k];
x.contact=c;
return x;
}

function press(kind,n){
if(S.reel||S.reelDue)return false;
if(S.card&&S.card.kind==='best'){cardOff();if(!canSim())return false;}
if(S.replayQ&& !S.run)stopReplay(false);
if(S.run){if(kind==='ball'&&S.an){S.an.t=S.an.dur;}return false;}
if(S.an){S.an.t=S.an.dur;}
if(!canSim())return false;
hideCard();
var f=fm(),i=inn();
S.run=runOf({kind:kind,n:n||0,inn:f.current,balls0:i.balls,endBalls:kind==='overs'?i.balls+6*Math.max(1,n||1):0,
day:f.test?f.test.day:0,ses:f.test?f.test.session:0});
S.lastRun=null;
S.ocDue=false;
S.wait=0;
paintCtl();
cueArm();
kick();
return true;
}

function resume(R){
if(S.replayQ&& !S.run)stopReplay(false);
if(!R||S.run||S.reel|| !canSim())return false;
var f=fm();
if(R.kind!=='match'&&f.current!==R.inn)return false;
if(R.kind==='overs'&&inn().balls>=R.endBalls)return false;
S.run=runOf({kind:R.kind,n:R.n,inn:R.inn,balls0:R.balls0,endBalls:R.endBalls,day:R.day,ses:R.ses});
S.lastRun=null;
hideCard();
S.wait=0;
paintCtl();
kick();
return true;
}
function stopRun(why){
var R=S.run;
if(!R)return;
if(!R.stop){R.stop=why||'user';R.why=why||'user';}
if(S.instPlan)instApply(R,Mg());
if(!S.an)finishRun();
}

function checkStop(ev){
var R=S.run,f=fm();
if(!R||R.stop)return;
R.count++;
if(!f||f.result){R.stop='end';return;}
if(R.kind==='ball'){R.stop='done';finStop(R);return;}
if(f.current!==R.inn&&R.kind!=='match'){R.stop='innings';return;}
var ev2=ev.events||[];
if(R.kind==='over'&&ev2.indexOf('over_complete')>=0){R.stop='done';S.ocDue=true;}
if(R.kind==='over'&&R.stop){if(ev.wicket&&wicketStops(R)){R.stop='wicket';R.wev=ev;S.ocDue=false;}else finStop(R);return;}
if(R.kind==='overs'){var i=inn();if(i&&f.current===R.inn&&i.balls>=R.endBalls){R.stop='done';finStop(R);return;}}
if(R.kind==='session'&&f.test&&(f.test.day!==R.day||f.test.session!==R.ses)){R.stop='session';return;}
var ints=S.pendIntr||[],stopI=null;
S.pendIntr=null;
for(var k=0;k<ints.length&& !stopI;k++)if(R.kind==='event'?CE().intr!=='off'&&(LEVEL_RANK[ints[k].level]||1)>=({all:1,key:2,crucial:3}[CE().intr]||2):intrStops(ints[k].level,R))stopI=ints[k];


if(ev.wicket&&f.current===ev.inn&&(R.kind==='event'||wicketStops(R))){R.stop='wicket';R.wev=ev;S.intrShow=stopI;return;}
if(stopI){R.stop='intr';S.intrShow=stopI;return;}
if(CE().prompts&&ev.ours==='bowl'&&ev2.indexOf('over_complete')>=0&&live()&& !oursBat()){R.stop='call';return;}
finStop(R);
}







function finStop(R){
var c=S.mm&&S.mm.centre;
if(!R|| !c||c.fin||R.kind==='match'|| !canPlay()||humanOn()|| !closeFinish())return false;
if(R.stop&&R.stop!=='done')return false;
R.finRest= !R.stop;
R.stop='finish';
S.ocDue=false;
c.fin=1;
return true;
}

function finishWords(f,i){
if(!f|| !i|| !(i.target>0))return'';
var need=Math.max(0,i.target-i.runs),parts=[need+(need===1?' RUN':'')+' TO WIN'];
if(!f.test&&isFinite(i.oversLimit)){
var left=Math.max(0,i.oversLimit*6-i.balls);
parts.push(left%6===0?(left/6)+(left===6?' OVER':' OVERS'):left+(left===1?' BALL':' BALLS'));
}
parts.push(i.wickets+' DOWN');
return parts.join(' · ');
}

function finishCard(R){
var E=S.el,f=fm(),i=inn();
if(!E|| !f|| !i|| !live())return false;
var chase=oursBat(),rest=f.test?'the rest of it':'the last overs';
hideBanner();
clear(E.card);
E.card.className='mmc-card mmc-card--fin';
E.card.appendChild(h('span','mmc-cs',{text:'THE FINISH IS YOURS'}));
E.card.appendChild(h('span','mmc-cb',null,[
h('span','mmc-fin-big num',{text:finishWords(f,i)}),
h('span','mmc-cl mmc-cl--assist',{text:(chase?'You are chasing. Bat ':'They are chasing. Bowl ')+rest+' yourself, or let the side finish it.'})]));
var row=h('div','mmc-cbtns');
row.appendChild(h('button','btn btn-secondary btn-sm mmc-fin-no',{type:'button',text:'LEAVE IT TO THEM',on:{click:function(e){e.stopPropagation();finishNo(R);}}}));
E.cardGo=h('button','btn btn-primary btn-sm mmc-cgo mmc-fin-go',{type:'button',text:'PLAY THE FINISH',on:{click:function(e){e.stopPropagation();hideCard();S.lastRun=null;playTheMatch();}}});
row.appendChild(E.cardGo);
E.card.appendChild(row);
E.card.hidden=false;
S.card={kind:'fin',inn:f.current,stop:true};
S.cardT=0;
S.lastRun=R;
placeCard();
kick();
return true;
}


function finishNo(R){
hideCard();
S.lastRun=null;
if(R&&R.finRest)resume(R);
}


function wicketStops(R){
if(!R||R.kind==='ball'|| !CE().stopW)return false;
return CE().intr!=='crucial'||closeFinish();
}


function closeFinish(){return closeOf(fm(),inn());}

function closeOf(f,i){
if(!f|| !i||f.result|| !(i.target>0))return false;
var need=i.target-i.runs,wl=(i.wicketsLimit||10)-i.wickets;
if(need<=0)return false;
if(f.test|| !isFinite(i.oversLimit))return need<=60||wl<=2;
var left=i.oversLimit*6-i.balls;
return left>0&&left<=30&&need<=left*2&&(need>=left*0.6||wl<=3);
}
function finishRun(){
var R=S.run;
if(R&&R.stop!=='done')S.ocDue=false;
S.run=null;
S.wait=0;
flushSave();
if(S.saveDirty){S.saveDirty=false;saveNow();}
paint();
if(!(R&&R.picks&&R.picks.length&&S.open))simBarOff();
if(!R){if(S.needSync)sync3d(true);return;}
S.lastRun=R.stop==='wicket'||R.stop==='call'||R.stop==='intr'||R.stop==='finish'?R:null;

if(R.picks&&R.picks.length&&S.open){
S.reelDue=true;
raf(function(){S.reelDue=false;if(S.open&& !S.run&& !S.reel)reelStart(R.picks,{rest:R.rest},function(){bestCard(R);});else{simBarOff();afterRun(R);}});
return;
}
if(S.needSync)sync3d(true);
afterRun(R);
}

function afterRun(R){

R.picks=null;R.rest=null;
if(!S.open)return;
var f=fm();
if(R.cards&&R.stop!=='wicket'&&R.stop!=='finish'){S.pendCards=R.cards;cardsAfter(true);}
R.cards=null;
if(f&&f.result){queueModal('result');showModalNext();return;}
if(R.stop==='finish'){if(!finishCard(R)&&R.finRest)resume(R);return;}
if(R.stop==='innings')queueModal('innings');
else if(R.stop==='call')queueModal('call');

else if(R.stop==='done'&&R.kind==='over'&&S.ocDue&&S.lastOverBalls&&overBig(S.lastOverBalls)&& !S.card)overBanner();
else if(R.stop==='intr'&&S.intrShow){showCard({kind:'intr',intr:S.intrShow,inn:f.current});S.cardT=0;showCardGo(true);}
else if(R.stop==='wicket'&&R.wev&&live()&&R.wev.inn===f.current)wicketCard(R);
else if(R.stop==='wicket'&&S.card){S.cardT=0;showCardGo(true);}
else if(R.stop==='session'){if(S.card)S.cardT=0;}
showModalNext();
}

function nextBall(){
var R=S.run,M=Mg();
if(!R|| !M)return;
if(!live()){R.stop=R.stop||'end';finishRun();return;}
var i0=inn(),pre={mir: !!S.mir,inn:fm().current,pship:i0&&i0.partnership?i0.partnership.runs|0:0,pp:powerplayLabel(i0)};
var planned=null,ev=null;
try{planned=M.match.plan(S.mm);}catch(e){report(e,'plan');planned=null;}
if(!planned){R.stop='end';finishRun();return;}
pre.snap=rpWant()?snapOf():null;
var br0=planned.ballResult||{},hl0=isHighlight(planned,{wicket:br0.dismissal?{}:null,boundary:br0.boundary||null});
if(CE().cam>1&&S.w3d===true&&hl0&&clip3d(planned,pre))return;
if(lensShows()&&lensBall(planned,pre,hl0?pace():'quick'))return;
S.aInts=[];
try{ev=M.match.apply(S.mm,planned);}catch(e2){report(e2,'apply');ev=null;}
if(!ev){R.stop='stale';finishRun();return;}
var hl=isHighlight(planned,ev);
afterBall(planned,ev,pre);
checkStop(ev);
if(!show2d()){lensShown(ev);return;}
startAnim(planned,ev,hl,pre);
}



function clip3d(planned,pre){
var G=TC.Game;
if(!G||typeof G.watchBall!=='function')return false;
S.mm.centre.pend={br:planned.ballResult,at:planned.at||null,agg:planned.agg||null};
saveNow();
S.clip={ball:planned,pre:pre,lens:false};
S.clipFull=true;
applyLens();
hideForClip();
S.tapGuard=now();
skipHint(true);
var ok=false;
try{ok= !!G.watchBall({ball:shown(planned),camera:CAMS[CE().cam-1].id,speed:pace(),pace:pace(),onDone:function(r){clipDone(r);}});}catch(e){report(e,'watchBall');ok=false;}
if(!ok&&S.clip)clipDone({ok:false});
return true;
}


function lensBall(planned,pre,speed){
var G=lensApi();
if(!G)return false;
S.mm.centre.pend={br:planned.ballResult,at:planned.at||null,agg:planned.agg||null};
saveNow();
S.saveDirty=false;
S.clip={ball:planned,pre:pre,lens:true};
S.tapGuard=now();
var ok=false;
try{ok= !!G.watchBall({ball:shown(planned),camera:'top',speed:speed,pace:pace(),onDone:function(r){clipDone(r);},onResult:function(){clipResult();}});}catch(e){report(e,'watchBall');ok=false;}
if(!ok&&S.clip)clipDone({ok:false});
return true;
}




function clipResult(){
var C=S.clip,M=Mg();
if(!C|| !C.lens||C.applied|| !M|| !S.mm)return;
C.applied=true;
S.aInts=[];
var ev=null,tA=now();
try{ev=M.match.apply(S.mm,C.ball);}catch(e){report(e,'apply');ev=null;}
pm('apply',tA);
delete S.mm.centre.pend;
C.ev=ev;
if(!ev)return;
afterBall(C.ball,ev,C.pre);
S.paintDue=true;S.paintAt=0;
kick();
}
function clipDone(r){var t0=now();try{clipDone0(r);}finally{pm('done',t0);}}
function clipDone0(r){
var C=S.clip,M=Mg(),R=S.run,failed= !!(r&&r.ok===false);
if(!C)return;
S.clip=null;
if(!C.lens){
skipHint(false);
S.clipFull=false;showLayer(true);
if(lensOn()){try{TC.Game.setWatchCamera('top');}catch(e0){report(e0,'setWatchCamera');}}
applyLens();
}
else S.lensFails=failed?S.lensFails+1:0;
var ev=null;
if(C.applied)ev=C.ev||null;
else{
S.aInts=[];
var tA=now();
try{ev=M.match.apply(S.mm,C.ball);}catch(e){report(e,'apply');ev=null;}
pm('apply',tA);
delete S.mm.centre.pend;
}
if(!ev){if(R){R.stop='stale';finishRun();}return;}
if(!C.applied)afterBall(C.ball,ev,C.pre);
checkStop(ev);



if(lensShows()|| !show2d()){
if(S.saveT){clearTimeout(S.saveT);S.saveT=0;S.saveDirty=true;}
lensShown(ev);
if(C.lens&&S.lensFails>=2)lost3d();
return;
}

startAnim(C.ball,ev,true,C.pre);
if(!failed)endAnim(true);
if(C.lens&&S.lensFails>=2)lost3d();
kick();
}

function lensShown(ev){
var f=fm();
if(S.innChanged||(f&&S.wagInn!==f.current)){S.innChanged=false;wagonRedraw();}
S.mir=mirNow();
S.keep=null;

S.paintDue=true;S.paintAt=0;
cardsAfter(false);
if(S.run){
S.wait=TQ.gap+((ev.events||[]).indexOf('over_complete')>=0?0.25:0);
if(S.run.stop)S.wait=Math.min(S.wait,0.05);
}
kick();
}



function hideForClip(){
var E=S.el;
if(!E)return;
tog(E.scr,'is-in',false);
raf(function(){raf(function(){if(S.clipFull&&S.el)S.el.layer.style.visibility='hidden';});});
}
function showLayer(on){
var E=S.el;
if(!E)return;
E.layer.style.visibility=on?'':'hidden';
if(on&& !E.scr.classList.contains('is-in'))snapIn();
tog(E.scr,'is-in',on);
}


function snapIn(){
var E=S.el;
if(!E)return;
tog(E.scr,'is-instant',true);
raf(function(){raf(function(){if(S.el)tog(S.el.scr,'is-instant',false);});});
}
function endWatch3d(){
if(!S.w3d)return;
S.w3d=false;
try{if(TC.Game&&typeof TC.Game.watchEnd==='function')TC.Game.watchEnd();}catch(e){report(e,'watchEnd');}
}

function fastSlice(){
var R=S.run,M=Mg(),t0=now();
try{fastSlice0(R,M,t0);}finally{pm('slice',t0);}
}




function fastSlice0(R,M,t0){
if(!R|| !M)return;
while(now()-t0<SLICE_MS){
if(S.instPlan){instApply(R,M);continue;}
if(!S.run||R.stop)break;
if(!live()){R.stop='end';break;}
var i1=inn(),pre={mir: !!S.mir,inn:fm().current,pship:i1&&i1.partnership?i1.partnership.runs|0:0,pp:powerplayLabel(i1)},planned=null;
try{planned=M.match.plan(S.mm);}catch(e){report(e,'plan');planned=null;}
if(!planned){R.stop='end';break;}
pre.snap=R.picks||rpWant()?snapOf():null;
S.instPlan={planned:planned,pre:pre};
}
if(!R.stop&&R.kind!=='ball'&&now()-R.t0>SIMMING_MS)simBar();
if(S.innChanged||S.wagInn!==fm().current){S.innChanged=false;wagonRedraw();}
if(!lensShows())fieldBuild(false);
S.keep=null;
S.paintDue=true;
S.needSync=true;
if(R.stop&& !S.instPlan){



if(R.picks&&R.picks.length){R.cards=S.pendCards;S.pendCards=[];kick();return;}
cardsAfter(true);
finishRun();
}
}

function instApply(R,M){
var P=S.instPlan,ev=null;
S.instPlan=null;
if(!P|| !M)return;
S.aInts=[];
try{ev=M.match.apply(S.mm,P.planned);}catch(e){report(e,'apply');ev=null;}
if(!ev){if(R&& !R.stop)R.stop='stale';return;}

S.pendCards=[];
afterBall(P.planned,ev,P.pre);
if(R&&R.picks)pickInto(R,P.planned,ev,P.pre);
checkStop(ev);
S.mir=mirNow();
}

function simBar(){
var E=S.el,i=inn();
if(!E||S.reel)return;
var t=i?'OVER '+(Math.floor(i.balls/6)+1):'';
if(S.simTxt===t&& !E.reel.hidden)return;
S.simTxt=t;
clear(E.reelL);
E.reelL.appendChild(h('b',null,{text:'SIMMING\u2026'}));
if(t)E.reelL.appendChild(doc.createTextNode(' · '+t));
if(E.reel.hidden){E.reel.hidden=false;tog(E.reel,'is-full',false);tog(E.scr,'is-reel',true);barPlace();}
}
function simBarOff(){
var E=S.el;
S.simTxt='';
if(E&& !S.reel&& !E.reel.hidden){E.reel.hidden=true;tog(E.scr,'is-reel',false);}
}
function mirNow(){
var F=FMx(),f=fm();
try{var st=F&&f?F.striker(f):null;return!!(st&&st.player&&st.player.bat==='L');}catch(e){return false;}
}


function bookBall(planned,ev,pre){
var f=fm(),m=S.mm,evs=ev.events||[];
wagonAdd(planned,ev,pre.mir);
pitchAdd(planned,ev,pre);



var RB=m.centre.rb,rec=rbRec(planned,ev,pre),it=rbItem(rec,null),RP=m.centre.rp;
rbKeep(RB.cur,rec);
if(it){S.overBalls.push(it);if(S.overBalls.length>14)S.overBalls.shift();}
rpKeep(planned,ev,pre.snap);
if(evs.indexOf('over_complete')>=0||f.current!==pre.inn||f.result){S.lastOverBalls=S.overBalls;S.overBalls=[];RB.last=RB.cur;RB.cur=[];RP.last=RP.cur;RP.cur=[];}

var I=f.innings[ev.inn];
if(I&&evs.indexOf('over_complete')>=0){
var w=m.centre.worm[String(ev.inn)]||(m.centre.worm[String(ev.inn)]=[]);
w[Math.floor((I.balls-1)/6)]=[I.runs,I.wickets];
}
}

function mirOfId(id){
var f=fm(),left=false;
if(!f||id===null||id===undefined)return mirNow();
['A','B'].forEach(function(sd){((f.teams[sd]||{}).players||[]).forEach(function(pl){if(String(pl.id)===String(id)&&pl.bat==='L')left=true;});});
return left;
}

function afterBall(planned,ev,pre){
var f=fm();
bookBall(planned,ev,pre);
var evs=ev.events||[],why=pre.why=whyOf(planned,ev);
if(why&&why.kind==='chance')whyKeep(ev,why.label);
S.pendIntr=intrFor(planned,ev,pre);
S.lastNote=null;
var I=f.innings[ev.inn];

var cards=S.pendCards||(S.pendCards=[]);
if(ev.wicket)cards.push({kind:'wicket',ev:ev,inn:ev.inn});
if(evs.indexOf('hundred')>=0)cards.push({kind:'hundred',ev:ev,inn:ev.inn});
else if(evs.indexOf('fifty')>=0)cards.push({kind:'fifty',ev:ev,inn:ev.inn});
if(ev.wicket&&I){
var bw=null;
(I.bowlers||[]).forEach(function(b){if(b.player&&b.player.id===ev.bowlerId)bw=b;});
if(bw&&bw.wickets===5&&ev.wicket.how!=='run_out')cards.push({kind:'fivefor',ev:ev,bowler:bw,inn:ev.inn});
}
if(f.test&&(evs.indexOf('session_end')>=0||evs.indexOf('stumps')>=0))cards.push({kind:evs.indexOf('stumps')>=0?'stumps':'session',ev:ev,inn:ev.inn});
if(evs.indexOf('declaration')>=0)cards.push({kind:'declared',ev:ev,inn:ev.inn});


var RS=TC.ManagerSeason;
if(RS&&typeof RS.live==='function'&&S.mm&&S.mm.rec){
var recs=[];
try{recs=RS.live(S.mm,ev)||[];}catch(eR){report(eR,'record');recs=[];}
recs.forEach(function(r){cards.push({kind:'record',ev:ev,inn:ev.inn,rec:r});});
}
if(f.current!==pre.inn||evs.indexOf('innings_break')>=0){S.innChanged=true;}
saveSoon();
}

function onBallShown(A){
var f=fm();
if(A.replay){S.replayT=root.setTimeout(replayNext,A.tapped?120:650);kick();return;}
if(S.innChanged||(f&&S.wagInn!==f.current)){S.innChanged=false;wagonRedraw();}
S.mir=mirNow();
fieldBuild(true);
paint();
cardsAfter(false);
if(S.run){
S.wait=(A.hl?TH.gap*pace()/Math.sqrt(pace()):TQ.gap)+((A.ev.events||[]).indexOf('over_complete')>=0?0.25:0);
if(S.run.stop)S.wait=Math.min(S.wait,0.05);
}
kick();
}












function storySnap(ev){
var Co=TC.Commentary;
try{return Co&&typeof Co.storySnap==='function'&&ev?Co.storySnap(fm(),ev.inn):null;}catch(e){report(e,'story.snap');return null;}
}
function storyOf(x){
var Co=TC.Commentary,f=fm();
if(x.story!==undefined)return x.story;
x.story=null;
if(!Co||typeof Co.storyReplay!=='function'|| !x.ss|| !x.ev|| !f|| !f.innings[x.ev.inn])return null;
var I=f.innings[x.ev.inn],row=function(list,id){var r=null;(list||[]).forEach(function(b){if(b&&b.player&&String(b.player.id)===String(id))r=b;});return r;};
try{
var r=Co.storyReplay({id:'fm:mgr:'+(f.seed>>>0),clock:f.balls|0,fm:f,mode:'mgr',side:S.mm.side},
{snap:x.ss,br:x.ball&&x.ball.ballResult,events:x.ev.events||[],bat:row(I.batters,x.ev.batterId),bw:row(I.bowlers,x.ev.bowlerId),
out:x.ev.wicket?row(I.batters,x.ev.wicket.batterId):null});
x.story=r&&r.line?r.line:null;
}catch(e){report(e,'story');x.story=null;}
return x.story;
}



function pickInto(R,planned,ev,pre){
var x=null;

if(hlOf(pre.why,pre.sm))x={ball:planned,ev:ev,pre:pre,snap:pre.snap,why:pre.why,quick: !pre.why,ss:storySnap(ev)};
else{
var iw=intentPick(R,ev);
if(iw)x={ball:planned,ev:ev,pre:pre,snap:pre.snap,why:iw,quick:true,story:iw.story||null};
}
if(x)reelAdd(R,x);
return x;
}

function reelAdd(R,x){
R.picks.push(x);
if(R.picks.length<=R.cap)return;
var lo=0,rk=function(y){return y.why?y.why.rank:0;};
for(var k=1;k<R.picks.length;k++)if(rk(R.picks[k])<rk(R.picks[lo]))lo=k;
var g=R.picks.splice(lo,1)[0];

if(g.why&&g.why.kind!=='intent')R.rest.push({b:String(g.ev.ball),kind:g.why.kind,label:g.why.label,batter:upper(g.ev.batter||'')});
}

function resWords(ev){
if(!ev)return'';
if(ev.extrasType==='wide')return'WIDE';
if(ev.extrasType==='noball')return'NO BALL';
var r=ev.runs|0;
return r?r+(r===1?' RUN':' RUNS'):(ev.extras|0)?(ev.extras|0)+' '+((ev.extras|0)===1?'BYE':'BYES'):'DOT BALL';
}


function reelStart(items,o,after){
var E=S.el;
o=o||{};
if(!E|| !items|| !items.length){if(after)after();return;}
stopReplay(false);
hideCard();
S.reel={items:items,rest:o.rest||[],head:o.head||'',cam:o.cam||CE().cam,i: -1,after:after||null,skip:false,mode:null,safeT:0};
S.simTxt='';
cueArm();
E.reel.hidden=false;
tog(E.scr,'is-reel',true);
paintCtl();
reelNext();
}
function reelNext(){
var Q=S.reel,E=S.el;
if(!Q|| !E)return;
Q.i++;
if(Q.skip||Q.i>=Q.items.length|| !S.open){reelEnd();return;}
var x=Q.items[Q.i],G=TC.Game,cam=Q.cam,ok=false,n=Q.items.length;
if(x.tapped){reelNext();return;}
if(Q.guardI!==Q.i){Q.guardI=Q.i;S.tapGuard=now();}
var words=x.why?x.why.label:resWords(x.ev),side=x.why&&x.why.side?x.why.side:x.ev&&x.ev.ours==='bat'?'OURS':x.ev&&x.ev.ours==='bowl'?'THEIRS':'';

var named= !x.why&&Feel()&&x.ev?Feel().ballLine(x.ev,{format:fm()?fm().format:null}):null;
if(named&&named.intent)words=named.parts.intent+' · '+words;
var batSide=x.why&&x.why.bat?x.why.bat:side==='OURS'?S.mm.side:side==='THEIRS'?(S.mm.side==='A'?'B':'A'):null;


var who=x.why&&x.ev?(x.why.kind==='wicket'?(x.ev.wicket&&x.ev.wicket.batter)||x.ev.batter:x.why.kind==='chance'||x.why.kind==='intent'?x.ev.batter:''):'';
if(who&&batSide){side=upper(who);if(x.why.kind==='wicket')words=words.replace(/^WICKET\b/,'OUT');}

var recap= !!(x.ev&&fm()&&x.ev.inn!==fm().current);
clear(E.reelL);
E.reelL.appendChild(h('b',null,{text:Q.head?Q.head+' · '+x.ev.ball:(recap?'RECAP':'HIGHLIGHT')+(n>1?' '+(Q.i+1)+' OF '+n:'')}));



x.said=false;
var recapI=recap?x.ev.inn: -1;
if(recapI!==S.recapI||recapI<0){S.recapI=recapI;paintInfo();}
if(side){
var kt=kitOf(batSide||(side==='OURS'?S.mm.side:S.mm.side==='A'?'B':'A'));
E.reelL.appendChild(doc.createTextNode(glue(' · ')));
E.reelL.appendChild(h('span','mmc-reel-side',null,[h('i','mmc-reel-dot',{'aria-hidden':'true',style:'background:'+kt.shirt+';box-shadow:0 0 0 2px '+kt.accent}),doc.createTextNode(glue(side))]));
}
var wHold=h('span','mmc-reel-w');
E.reelL.appendChild(wHold);
x.sayRes=function(){
if(x.said||S.reel!==Q||Q.items[Q.i]!==x)return;
x.said=true;
wHold.appendChild(wordsEl(' · '+words));
paintInfo();
};


var story=storyOf(x),told=false,say=function(){if(story&& !told){told=true;E.reelL.appendChild(h('span','mmc-reel-s',null,[wordsEl(story)]));}};

if(x.snap&& !x.no3d&&G&&typeof G.watchReplay==='function'&&S.w3d===true&&(cam>1||lensOn())){
if(cam>1&& !S.clipFull){S.clipFull=true;applyLens();hideForClip();}
Q.mode=cam>1?'full':'lens';
say();
reelPlace();
skipHint(true);
try{ok= !!G.watchReplay({ball:shown(x.ball3||x.ball),pre:x.snap,camera:cam>1?CAMS[cam-1].id:'top',speed:x.quick?'quick':pace(),pace:pace(),onDone:reelDone,onResult:x.sayRes});}catch(e){report(e,'watchReplay');ok=false;}
if(ok)return;


var ws=null;
try{ws=typeof G.watchState==='function'?G.watchState():null;}catch(e2){ws=null;}
if(ws&&(ws.sync||ws.playing||ws.pending)&&(x.tries=(x.tries|0)+1)<25){Q.i--;Q.mode='wait';Q.waitT=root.setTimeout(function(){if(S.reel===Q)reelNext();},200);return;}
}

if(S.clipFull){S.clipFull=false;showLayer(true);applyLens();}
Q.mode='2d';
reelPlace();
if(S.v3d==='warming'&&want3d()){Q.i--;Q.mode='wait';Q.waitT=root.setTimeout(function(){if(S.reel===Q)reelNext();},250);return;}
if(!x.ball|| !x.ball.traj|| !diagramOk()){root.setTimeout(reelNext,0);return;}
say();
skipHint(true);
replay([{ball:x.ball,ev:x.ev,pre:x.pre,hl: !x.quick,noTag:true,onRes:x.sayRes}],function(){if(S.reel===Q)reelNext();});
}

function reelDone(r){
var Q=S.reel;
if(!Q)return;
if(r&&r.ok===false&& !Q.skip&&Q.items[Q.i]){Q.items[Q.i].no3d=true;Q.i--;}
reelNext();
}










var TAP_GUARD=200;
var HINT_KEY='tonk.mmc.tapHint';
function tapDown(e){
var E=S.el,t=e.target;
if(!S.open|| !E|| !t|| !t.closest||e.isPrimary===false||(e.button!==undefined&&e.button>0))return;
var on2d= !!(S.an&& !S.an.replay&&S.run);
if(!S.reel&& !S.clip&& !on2d)return;
if(t.closest('button, a, input, select, textarea, [role="button"], [role="tab"], [role="radio"], [role="switch"], [data-noskip], .tc-hud'))return;
if(E.layer.contains(t)){
if(!E.centre.contains(t)||E.card.contains(t)||E.tick.contains(t)||(E.oBan&&E.oBan.contains(t)))return;
}else if(!S.clipFull)return;
if(now()-(S.tapGuard||0)<TAP_GUARD){S.tapIgn=(S.tapIgn|0)+1;return;}
S.tapGuard=now();
S.tapN=(S.tapN|0)+1;
S.tapAt=now();S.tapPid=e.pointerId;
e.stopPropagation();
if(E.layer.contains(t))e.preventDefault();
skipHint(false);
if(S.reel)reelTap();
else if(S.clip)skipClip(null);
else if(on2d)S.an.t=S.an.dur;
}


function skipClip(Q){
var key=Q?Q.items[Q.i]:S.clip,tries=0;
clearTimeout(S.skipT);S.skipT=0;
var go=function(){
S.skipT=0;
if(Q?S.reel!==Q||Q.items[Q.i]!==key:S.clip!==key)return;
if(skip3d())return;
if(++tries<60)S.skipT=root.setTimeout(go,50);
};
go();
}

function skipHint(on){
var E=S.el;
if(!E)return;
if(!on){clearTimeout(S.hintT);S.hintT=0;E.skipHint.hidden=true;return;}
if(S.hintSeen)return;
S.hintSeen=true;
try{if(root.localStorage){if(root.localStorage.getItem(HINT_KEY)==='1')return;root.localStorage.setItem(HINT_KEY,'1');}}catch(e0){}
var full= !!S.clipFull,st=E.skipHint.style;
tog(E.skipHint,'is-full',full);
tog(E.skipHint,'is-bar',full&& !!S.reel);
if(full){
st.left='';st.top='';

var bh=S.reel?E.reel.offsetHeight:0;
st.bottom=bh>46?'calc('+(bh+30)+'px + env(safe-area-inset-bottom, 0px))':'';
}else{
var r=E.fbox.getBoundingClientRect(),L=E.layer.getBoundingClientRect();
st.left=(r.left-L.left+r.width/2)+'px';st.top=(r.bottom-L.top-40)+'px';st.bottom='';
}
E.skipHint.hidden=false;
clearTimeout(S.hintT);
S.hintT=root.setTimeout(function(){S.hintT=0;if(S.el)S.el.skipHint.hidden=true;},2600);
}


function swallowClick(e){
var E=S.el;
if(!S.tapAt||now()-S.tapAt>=600|| !E|| !E.layer.contains(e.target))return;
if(S.tapPid!==undefined&&e.pointerId!==undefined&&e.pointerId!==S.tapPid&&e.pointerId>0)return;
S.tapAt=0;e.preventDefault();e.stopPropagation();
}

function reelTap(){
var Q=S.reel;
if(!Q)return;
if(Q.mode==='lens'||Q.mode==='full')skipClip(Q);
else if(Q.mode==='wait'){var nx=Q.items[Q.i+1];if(nx)nx.tapped=true;}
else if(S.replayQ&&S.an){S.an.t=S.an.dur;S.an.tapped=true;}
else if(S.replayQ&&S.replayT){clearTimeout(S.replayT);S.replayT=0;replayNext();}
}

function reelSkip(){
var Q=S.reel;
if(!Q||Q.skip)return;
Q.skip=true;
if(Q.mode==='lens'||Q.mode==='full'){skip3d();Q.safeT=root.setTimeout(function(){if(S.reel===Q)reelEnd();},1500);}
else{stopReplay(false);reelNext();}
}
function reelEnd(){
var Q=S.reel,E=S.el;
S.reel=null;
if(!Q)return;
S.recapI= -1;
if(Q.safeT)clearTimeout(Q.safeT);
if(Q.waitT)clearTimeout(Q.waitT);
clearTimeout(S.skipT);S.skipT=0;
if(E){E.reel.hidden=true;tog(E.reel,'is-full',false);tog(E.scr,'is-reel',false);}
skipHint(false);
if(S.replayQ)stopReplay(false);
if(S.clipFull){S.clipFull=false;showLayer(true);}
if(lensOn()){try{TC.Game.setWatchCamera('top');}catch(e){report(e,'setWatchCamera');}}
S.lensKey='';applyLens();
S.needSync=true;sync3d(true);
if(S.open&&S.el){S.mir=mirNow();fieldBuild(false);paint();frame();}
if(Q.after)Q.after(Q);
}

function reelPlace(){
var E=S.el,Q=S.reel;
if(!E|| !Q)return;
var full=Q.mode==='full',st=E.reel.style;
tog(E.reel,'is-full',full);
if(full){st.left='';st.top='';st.width='';return;}
barPlace();
}
function barPlace(){
var E=S.el,st=E.reel.style,r=E.tick.getBoundingClientRect(),L=E.layer.getBoundingClientRect();
st.left=(r.left-L.left)+'px';st.top=(r.top-L.top)+'px';st.width=r.width+'px';
}






function bestCard(R){
var E=S.el,rest=R.rest||[];
if(!E|| !rest.length|| !S.open){afterRun(R);return;}
var n={six:0,four:0},groups=[],by={};
rest.forEach(function(x){
if(x.kind==='six'||x.kind==='four'){n[x.kind]++;return;}
var label=str(x.label).replace(/^CHANCE · /,''),bat=x.batter&&label.indexOf(x.batter)<0?x.batter:'',k=label+'|'+bat,g=by[k];
if(!g){g=by[k]={label:label,batter:bat,balls:[]};groups.push(g);}
g.balls.push(x.b);
});
var parts=[];
if(n.six)parts.push(n.six+(n.six===1?'\u00a0SIX':'\u00a0SIXES'));
if(n.four)parts.push(n.four+(n.four===1?'\u00a0FOUR':'\u00a0FOURS'));
hideBanner();
clear(E.card);
E.card.className='mmc-card mmc-card--best';
E.card.appendChild(h('span','mmc-cs',{text:'ALSO'}));
var body=h('span','mmc-best'),said='also';
if(parts.length){said+=' '+parts.join(' ');body.appendChild(h('span','mmc-best-n',{text:parts.join(' · ')}));}
groups.slice(0,3).forEach(function(g){
var line=g.label+(g.batter?' · '+g.batter:'');
said+=' '+line;
body.appendChild(h('span','mmc-best-i',null,[h('b','num',{text:(g.balls.length>1?g.balls.length+' ×':g.balls[0])+' '}),wordsEl(line)]));
});
if(groups.length>3)body.appendChild(h('span','mmc-best-i',{text:'+ '+(groups.length-3)+' MORE IN THE COMMENTARY'}));
E.card.appendChild(body);
E.cardGo=null;
E.card.hidden=false;

S.card={kind:'best',R:R,recap:fm()&&R.inn!==fm().current&&R.kind!=='match'?R.inn: -1};
S.cardT=0;
if(S.card.recap>=0)paintInfo();
placeCard();
clearTimeout(S.bestT);
S.bestT=root.setTimeout(function(){
S.bestT=0;
if(!(S.card&&S.card.kind==='best'&&S.card.R===R)|| !S.el)return;
tog(S.el.card,'is-out',true);
S.bestT=root.setTimeout(function(){S.bestT=0;if(S.card&&S.card.kind==='best'&&S.card.R===R)cardOff();},320);
},readMs(said,2500,5000));
kick();
}




function rpWant(){var G=TC.Game;return!!(G&&typeof G.watchReplay==='function')&&can3d();}
function snapOf(){
var f=fm(),i=inn();
if(!f|| !i|| !i.batters)return null;
var sb=i.batters[i.strikerIdx],nb=i.batters[i.nonStrikerIdx];
return{inn:f.current,striker:i.strikerIdx,nonStriker:i.nonStrikerIdx,bowler:i.bowlerIdx,runs:i.runs,wickets:i.wickets,balls:i.balls,
freeHit: !!i.freeHit,sRuns:sb?sb.runs|0:0,sBalls:sb?sb.balls|0:0,nRuns:nb?nb.runs|0:0,nBalls:nb?nb.balls|0:0};
}


function rpPack(b){
var o={};
['delivery','choice','contact','play','ballResult','fielders','at'].forEach(function(k){var v=rpClean(b[k],k!=='delivery',0);if(v!==undefined)o[k]=v;});
return o;
}
function rpClean(v,round,depth){
if(v===null||v===undefined||typeof v==='function')return undefined;
if(typeof v==='number')return isFinite(v)?(round?Math.round(v*1e4)/1e4:v):undefined;
if(typeof v!=='object')return v;
if(depth>5)return undefined;
if(Array.isArray(v))return v.map(function(x){var y=rpClean(x,round,depth+1);return y===undefined?null:y;});
var o={};
for(var k in v)if(has(v,k)){var y=rpClean(v[k],round,depth+1);if(y!==undefined)o[k]=y;}
return o;
}
function rpKeep(planned,ev,snap){
if(!snap|| !(snap.bowler>=0)|| !rpWant())return;
var RP=S.mm.centre.rp,e={i:ev.inn|0,o:ev.over|0,b:String(ev.ball),pre:snap};


Object.defineProperty(e,'raw',{value:planned,enumerable:false,writable:true,configurable:true});
Object.defineProperty(e,'ball',{enumerable:true,configurable:true,get:function(){
var v=this.raw?rpPack(this.raw):null;
Object.defineProperty(this,'ball',{value:v,enumerable:true,writable:true,configurable:true});
this.raw=null;
return v;
}});
RP.cur.push(e);
if(RP.cur.length>12)RP.cur.shift();
}

function rpFind(ev){
var RP=S.mm.centre.rp,hit=null;
[RP.last,RP.cur].forEach(function(L){(L||[]).forEach(function(r){if(r&&r.i===(ev.inn|0)&&r.o===(ev.over|0)&&r.b===String(ev.ball))hit=r;});});
return hit&&hit.ball&&hit.ball.delivery&&hit.ball.ballResult&&hit.pre?hit:null;
}

function whyKeep(ev,label){
var W=S.mm.centre.whys;
W.push([ev.inn|0,String(ev.ball),label]);
if(W.length>120)W.splice(0,W.length-100);
}


function cardsAfter(fast){
var list=S.pendCards||[],f=fm();
S.pendCards=[];

if(f)list=list.filter(function(x){return x.inn===f.current;});
if(!list.length)return;

var pick=null,order={fivefor:6,hundred:5,wicket:4,fifty:3,declared:2,stumps:2,session:1,record:0};
list.forEach(function(x){if(!pick||(order[x.kind]||0)>(order[pick.kind]||0))pick=x;});

var rec=null;
list.forEach(function(x){if(x.kind==='record'&&(!rec||x.rec.sc==='p'))rec=x;});
if(rec&&pick!==rec)pick={kind:pick.kind,ev:pick.ev,inn:pick.inn,bowler:pick.bowler,intr:pick.intr,rec:rec.rec};
if(fast&&S.run&& !S.run.stop&&pick.kind!=='fivefor'&&pick.kind!=='hundred'&& !pick.rec)return;

if(S.run&&S.card&&S.cardT&&now()<S.cardT){S.cardWait=pick;return;}
showCard(pick);
}

function mmBreakWord(f,s){
var b=null;
try{b=TC.Clock&&TC.Clock.breakOf?TC.Clock.breakOf(TC.Clock.forMatch(f),s):null;}catch(e){b=null;}
return b?b.word:s===1?'LUNCH':s===2?'TEA':null;
}
function showCard(x){
var E=S.el,I=fm().innings[x.inn],ev=x.ev;
hideBanner();
clear(E.card);
E.card.className='mmc-card mmc-card--'+x.kind;

var ito=x.kind==='intr'&&x.intr.data?x.intr.data.to:'';
var IST={hundred:'HUNDRED',fifty:'FIFTY',new_batter:'NEW BATTER',partnership:'THE STAND',new_ball:'NEW BALL',weather:'RAIN',powerplay:'POWERPLAY',tiring:'TIRING',review:'REVIEW',light:'LIGHT',
close_call:'CLOSE CALL',phase:ito==='death'?'DEATH OVERS':ito==='middle'?'MIDDLE OVERS':'NEW PHASE'};
var stamp=x.kind==='record'?x.rec.stamp:x.kind==='intr'?IST[x.intr.kind]||'THE ASSISTANT':{wicket:'OUT',fifty:'FIFTY',hundred:'HUNDRED',fivefor:'FIVE-FOR',session:'SESSION',stumps:'STUMPS',declared:'DECLARED'}[x.kind]||'';
E.card.appendChild(h('span','mmc-cs',{text:stamp}));
var body=h('span','mmc-cb');
if(x.kind==='record'){

body.appendChild(nameEl('span','mmc-cn',x.rec.name));
body.appendChild(h('span','mmc-cl num',{text:x.rec.fig}));
body.appendChild(h('span','mmc-cl',{text:x.rec.what}));
if(x.rec.was)body.appendChild(h('span','mmc-cl mmc-cl--dim num',{text:x.rec.was}));
}else if(x.kind==='intr'){
body.appendChild(h('span','mmc-cl mmc-cl--assist',{text:x.intr.line}));
if(x.intr.sub)body.appendChild(h('span','mmc-cc',{text:x.intr.sub}));
}else if(x.kind==='wicket'){
var b=null;
(I?I.batters:[]).forEach(function(bb){if(bb.player&&bb.player.id===ev.wicket.batterId)b=bb;});
body.appendChild(nameEl('span','mmc-cn',ev.wicket.batter||(b?b.short:'')));
var line=(ev.wicket.text||'')+(b?' · '+b.runs+' ('+b.balls+')':'');
body.appendChild(h('span','mmc-cl',{text:line}));
if(I)body.appendChild(h('span','mmc-cl mmc-cl--dim num',{text:I.runs+'/'+I.wickets+' · '+oversOf(I.balls)+' OV'}));
if(ev.commentary)body.appendChild(h('span','mmc-cc',{text:'\u201c'+ev.commentary+'\u201d'}));
}else if(x.kind==='fifty'||x.kind==='hundred'){
var bt=null;
(I?I.batters:[]).forEach(function(bb){if(bb.player&&bb.player.id===ev.batterId)bt=bb;});
body.appendChild(nameEl('span','mmc-cn',ev.batter));


if(bt){
var f4=bt.fours|0,s6=bt.sixes|0;
body.appendChild(h('span','mmc-cl num',null,[h('span',null,{text:bt.runs+(bt.out?'':'*')+' ('+bt.balls+') · '}),
h('span',null,{text:f4+(f4===1?' FOUR':' FOURS')+' ·'}),' ',h('span',null,{text:s6+(s6===1?' SIX':' SIXES')})]));
}
var ml=milestoneLine(x.kind==='hundred'?'hundred':'fifty',ev.batter);
if(ml)body.appendChild(h('span','mmc-cc',{text:'\u201c'+ml+'\u201d'}));
}else if(x.kind==='fivefor'){
body.appendChild(nameEl('span','mmc-cn',x.bowler.short||ev.bowler));
body.appendChild(h('span','mmc-cl num',{text:oversOf(x.bowler.balls)+'-'+(x.bowler.maidens|0)+'-'+(x.bowler.runs|0)+'-'+(x.bowler.wickets|0)}));
var fl=milestoneLine('five_for',x.bowler.short);
if(fl)body.appendChild(h('span','mmc-cc',{text:'\u201c'+fl+'\u201d'}));
}else{
var T=fm().test,label=T?(x.kind==='stumps'?'STUMPS · DAY '+(T.breaks&&T.breaks.length?T.breaks[T.breaks.length-1].day:T.day):(mmBreakWord(fm(),T.session-1)||'SESSION')+' · DAY '+T.day):'';
if(x.kind==='declared')label=upper(teamOf(I?I.battingSide:'A').name||'')+' DECLARE';
body.appendChild(h('span','mmc-cn',{text:label}));
if(I)body.appendChild(h('span','mmc-cl num',{text:upper(teamOf(I.battingSide).short||'')+' '+I.runs+'/'+I.wickets+' · '+oversOf(I.balls)+' OV'}));
}
if(x.rec&&x.kind!=='record')body.appendChild(h('span','mmc-rec',null,[h('b','mmc-rec-s',{text:x.rec.stamp}),h('span',null,{text:' '+x.rec.what})]));
E.card.appendChild(body);
var sug=x.kind==='intr'?x.intr.suggest:x.kind==='wicket'&&S.intrShow&&S.intrShow.suggest?S.intrShow.suggest:null;
E.cardGo=h('button','btn btn-secondary btn-sm mmc-cgo',{type:'button',text:x.kind==='intr'?'CARRY ON':'CONTINUE',hidden:true,on:{click:function(e){e.stopPropagation();cardContinue();}}});
if(sug){
E.cardApply=h('button','btn btn-primary btn-sm mmc-capply',{type:'button',text:sug.label||'DO IT',on:{click:function(e){e.stopPropagation();var sg=sug;applySuggest(sg);cardContinue();}}});
var row=h('div','mmc-cbtns',null,[E.cardApply,E.cardGo]);
E.card.appendChild(row);
}else E.card.appendChild(E.cardGo);
if(x.kind==='intr')S.intrShow=null;
E.card.hidden=false;
placeCard();
S.card=x;
S.cardT=now()+Math.max(CARD_MS*(x.kind==='wicket'?1:1.2),readMs(E.card.textContent));
kick();
}








var BIG_OVER=15;
function overBig(list){
var runs=0,big=false;
(list||[]).forEach(function(x){
var e=x.ev,evs=e.events||[];
runs+=(e.runs|0)+(e.extras|0);
if(e.wicket||evs.indexOf('fifty')>=0||evs.indexOf('hundred')>=0)big=true;
});
return big||runs>=BIG_OVER||((list||[]).length>=6&&runs===0);
}

function overNote(list){
var f=fm(),first=list[0],runs=0,w=0,ms=[];
list.forEach(function(x){
var e=x.ev,evs=e.events||[];
runs+=(e.runs|0)+(e.extras|0);
if(e.wicket)w++;
if(evs.indexOf('hundred')>=0)ms.push('HUNDRED FOR '+upper(e.batter||''));
else if(evs.indexOf('fifty')>=0)ms.push('FIFTY FOR '+upper(e.batter||''));
});
var I=f.innings[first.ev.inn],ours= !!(I&&S.mm&&I.bowlingSide===S.mm.side),M=tacApi(),rep=null;
try{rep=M&&typeof M.match.overReport==='function'&&first.ev.inn===f.current?M.match.overReport(S.mm,first.ev.over):null;}catch(e){rep=null;}
if(rep&&rep.over!==first.ev.over+1)rep=null;
var plan=rep&&rep.plan&&rep.plan!=='stock'?planWords(rep.plan).name:'';
var who=plan?(ours?plan:'THEIR '+plan):upper(first.ev.bowler||'');
var what=runs===0&&list.length>=6?'A MAIDEN':runs+(runs===1?' RUN':' RUNS')+(ours?' CONCEDED':'');
if(w)what+=' · '+w+(w===1?' WICKET':' WICKETS');
return(who?who+': ':'')+what+(ms.length?' · '+ms.join(' · '):'');
}
function overBanner(){
var E=S.el,list=S.lastOverBalls||[],first=list[0],last=list[list.length-1],f=fm();
if(!E|| !first|| !S.open|| !f)return false;
var I=f.innings[first.ev.inn],note=overNote(list),ov='OVER '+(first.ev.over+1);
clear(E.oBan);
E.oBan.appendChild(h('span','mmc-ob-s',{text:ov}));
E.oBan.appendChild(h('span','mmc-ob-t',{text:note}));
if(I&&last.ev.score)E.oBan.appendChild(h('span','mmc-ob-sc num',{text:upper(teamOf(I.battingSide).short||'')+' '+last.ev.score}));
attr(E.oBan,'aria-label',ov+': '+note+'. Replay the over.');
S.ban={list:list};
tog(E.oBan,'is-out',false);
E.oBan.hidden=false;
placeBanner();
clearTimeout(S.banT);
S.banT=root.setTimeout(function(){S.banT=0;if(S.el){tog(S.el.oBan,'is-out',true);S.banT=root.setTimeout(hideBanner,320);}},readMs(ov+' '+note,2500,4500));
return true;
}
function placeBanner(){
var E=S.el;
if(!E||E.oBan.hidden)return;
E.oBan.style.top=Math.max(E.tick.offsetTop+E.tick.offsetHeight+6,E.fbox.offsetTop+6)+'px';
}
function hideBanner(){
var E=S.el;
clearTimeout(S.banT);S.banT=0;
S.ban=null;
if(E&& !E.oBan.hidden){E.oBan.hidden=true;tog(E.oBan,'is-out',false);}
}

function bannerTap(){
var B=S.ban;
hideBanner();
if(!B||S.run||S.reel||S.sheet|| !B.list.length)return;
var km=keyMoment(B.list),key=km&&km.x?km.x:replayPick(B.list);
replayBest(B.list.map(function(x){return{ball:x.ball,ev:x.ev,pre:x.pre,hl:x===key};}),null,false);
}

function overDetails(){
var f=fm(),i=inn();
if(!f||S.run||S.reel||S.reelDue)return;
var going= !!(i&&i.thisOver&&i.thisOver.length&&S.overBalls.length),list=going?S.overBalls:S.lastOverBalls;
if(!list|| !list.length||list[0].ev.inn!==f.current)return;
hideBanner();
openSheet('over',{list:list.slice(),now:going});
}




function replayBest(items,back,wicket){
var G=TC.Game;
if(G&&typeof G.watchReplay==='function'&&S.w3d===true&&viewPref()==='3d'&&can3d()){
var list=items.map(function(x){
var r=rpFind(x.ev);
return r?{ball:x.ball,ball3:r.ball,ev:x.ev,pre:x.pre,snap:r.pre,why:whyOf(r.ball,x.ev),quick:x.hl===false}:null;
});
if(list.length&&list.every(Boolean)){reelStart(list,{head:'REPLAY',cam:CE().cam>2?CE().cam:2},back);return;}
}
if(!diagramOk()){if(back)back();return;}
if(wicket)replayWicket(items[0],back);else replay(items,back);
}



function wicketCard(R,changed){
var E=S.el,f=fm(),ev=R.wev,I=f?f.innings[ev.inn]:null;
if(!E|| !I|| !ev.wicket)return;
var out=null;
(I.batters||[]).forEach(function(b){if(b.player&&b.player.id===ev.wicket.batterId)out=b;});
var ni=I.nextBatIdx-1,nb=f.current===ev.inn&&ni>=0&&(ni===I.strikerIdx||ni===I.nonStrikerIdx)?I.batters[ni]:null;
if(nb&&(nb===out|| !nb.player||nb.out))nb=null;
var bowl=ev.ours==='bowl',TV=tacNow();
hideBanner();
clear(E.card);
E.card.className='mmc-card mmc-card--wicket mmc-card--wk';
E.card.appendChild(h('span','mmc-cs',{text:'OUT'}));
E.card.appendChild(h('span','mmc-cb',null,[nameEl('span','mmc-cn',ev.wicket.batter||(out?out.short:'')),
h('span','mmc-cl',{text:(ev.wicket.text||howWords(ev.wicket,null))+(out?' · '+out.runs+' ('+out.balls+')':'')})]));
if(nb){
var inRow=h('div','mmc-wk-in',null,[h('span','mmc-wk-k',{text:'IN'}),nameEl('span','mmc-wk-n',upper(nb.short||nb.name||nb.player.name||''))]);
if(bowl){var sl=scoutWord(nb.player.id);if(sl)inRow.appendChild(h('span','mmc-wk-sw',{text:sl}));}
E.card.appendChild(inRow);
if(!bowl)E.card.appendChild(aggSteps(nb.player.id,function(){wicketCard(R,true);}));
}
var back=function(){if(S.open&& !S.run&& !S.card)wicketCard(R,true);};
if(bowl){

var plan=TV.on&&TV.plan?upper(TV.plan.name):'',fw=txtOf(E.fq.set?E.fq.set.querySelector('.setfb-name'):null);
if(plan||fw)E.card.appendChild(h('button','mmc-watch mmc-ap mmc-wk-plan',{type:'button',on:{click:function(e){e.stopPropagation();openSheet(TV.on?'plan':'approach',{back:back});}}},
[h('i',null,{text:TV.on?'THE PLAN · THE FIELD':'THE FIELD'}),h('b',null,{text:[plan,fw].filter(Boolean).join(' · ')})]));
}
var it=S.intrShow&&S.intrShow.suggest?S.intrShow:null;
if(it&&it.line)E.card.appendChild(h('span','mmc-cl mmc-cl--assist mmc-occ',{text:it.line}));
var row=h('div','mmc-cbtns');
if(it)row.appendChild(h('button','btn btn-secondary btn-sm mmc-capply',{type:'button',text:it.suggest.label||'DO IT',on:{click:function(e){e.stopPropagation();applySuggest(it.suggest);S.intrShow=null;wicketCard(R,true);}}}));
row.appendChild(h('button','btn btn-ghost btn-sm mmc-cgo',{type:'button',text:bowl?'CHANGE PLAN':'CHANGE',on:{click:function(e){e.stopPropagation();openSheet(bowl&&TV.on?'plan':'more',{back:back,tab:'tactics'});}}}));
E.cardGo=h('button','btn btn-primary btn-sm mmc-cgo',{type:'button',text:changed?'CONTINUE':'KEEP',on:{click:function(e){e.stopPropagation();hideCard();resume(R);}}});
row.appendChild(E.cardGo);
E.card.appendChild(row);
E.card.hidden=false;
S.card={kind:'wicket',inn:ev.inn,stop:true};
S.cardT=0;
S.lastRun=R;
placeCard();
kick();
}
function txtOf(el){return el?str(el.textContent).trim():'';}



function heWord(word,who){
var w=str(word).trim(),first=w.split(' ')[0].toLowerCase();
if(!w)return'';
return/[a-z]s$/.test(first)&& !/(ss|us|ous)$/.test(first)?pronM('{He} ',who)+w:pronM("{He}'s ",who)+w;
}

function scoutWord(id){
var M=tacApi(),sc=null,top=null;
try{sc=M?M.match.scout(S.mm,id):null;}catch(e){sc=null;}
(sc&&sc.traits?sc.traits:[]).forEach(function(t){if(t.word&&t.step&&(!top||Math.abs(t.step)>Math.abs(top.step)||(Math.abs(t.step)===Math.abs(top.step)&&t.step<top.step)))top=t;});
return top?heWord(top.word,mPlayer(id))+'.':'';
}

function aggSteps(id,after){
var M=Mg(),ctl=null,lv=0,LV=aggLabels().short||['V DEF','DEF','NOR','AGG','V AGG'];
try{ctl=M.match.control(S.mm);}catch(e){ctl=null;}
(ctl?ctl.sliders:[]).forEach(function(d){if(String(d.id)===String(id))lv=d.level|0;});
var seg=h('div','seg mmc-seg mmc-wk-agg',{role:'radiogroup','aria-label':pronM('{His} approach',mPlayer(id))});
LV.forEach(function(t,k){
var on=k-2===lv;
seg.appendChild(h('button','seg-btn'+(on?' is-on':''),{type:'button',role:'radio','aria-checked':on?'true':'false',text:t,
on:{click:function(e){e.stopPropagation();try{M.match.setAggression(S.mm,'bat',id,k-2);}catch(x){report(x,'setAggression');}saveSoon();paintCtl();if(after)after();}}}));
});
return seg;
}

function placeCard(){
var E=S.el;
if(!E|| !E.tick)return;

var whole= !!(S.card&&S.card.stop&&S.lay==='l3'),top=whole?6:Math.max(E.tick.offsetTop+E.tick.offsetHeight+6,E.fbox.offsetTop+6);
tog(E.scr,'has-stop',whole);
E.card.style.top=top+'px';
E.card.style.maxHeight=Math.max(120,E.centre.clientHeight-top-6)+'px';
}
function showCardGo(on){var E=S.el;if(E&&E.cardGo)show(E.cardGo,on&&live());}
function milestoneLine(kind,name){
var Co=TC.Commentary;
if(!Co||typeof Co.forMilestone!=='function')return null;
try{return Co.forMilestone(kind,{batter:name,bowler:name,rng:rngFor('mmc:'+kind+':'+name+':'+(fm()?fm().balls:0))});}catch(e){return null;}
}
function hideCard(){var E=S.el;hideBanner();clearTimeout(S.bestT);S.bestT=0;S.cardWait=null;if(E&&S.card){E.card.hidden=true;S.card=null;S.cardT=0;tog(E.scr,'has-stop',false);}}
function cardTap(){if(S.run||(S.card&&S.card.stop))return;cardOff();}
function cardContinue(){var R=S.lastRun;hideCard();if(R)resume(R);}



function cardOff(){
var c=S.card;
if(!c)return;
hideCard();
if(c.kind==='best'&&c.recap>=0)paintInfo();
if(c.kind==='best'&&c.R)afterRun(c.R);else resultDue();
netArm();
}

function resultDue(){
var f=fm();
if(!S.open|| !f|| !f.result||S.run||S.sheet||S.reel||S.card||humanOn())return;
queueModal('result');showModalNext();
}



function netArm(){
if(S.netTo|| !S.open)return;
var f=fm();
if(!f|| !f.result||S.sheet)return;
S.netTo=root.setTimeout(netPoll,500);
}
function netPoll(){
S.netTo=0;
var f=fm();
if(!S.open|| !f|| !f.result||S.sheet){S.netN=0;return;}
if(S.card||S.reel||S.reelDue||S.replayQ||S.clip||S.run||S.an||S.glide||humanOn()||S.h5Un)S.netN=0;
else if((S.netN=(S.netN|0)+1)>=5){S.netN=0;queueModal('result');showModalNext();return;}
netArm();
}


function paint(){
var tP=now();
paint0();
pm('paint',tP);
netArm();
}
function paint0(){
S.paintDue=false;
S.paintAt=now();
if(!S.el|| !S.mm)return;
paintInfo();
paintTicker();
paintCtl();
paintBar();
}

function recapInn(){
var Q=S.reel,f=fm(),x=Q&&Q.i>=0?Q.items[Q.i]:null;
if(!Q&&S.card&&S.card.kind==='best'&&S.card.recap>=0)return S.card.recap;
return x&&x.ev&&f&&x.ev.inn!==f.current&&f.innings[x.ev.inn]?x.ev.inn: -1;
}


function resultLine(){
var f=fm(),r=f&&f.result,t=r?str(r.text):'',w=r&&r.winner?teamOf(r.winner):null;
if(w&&w.name&&w.short&&t.indexOf(w.name)===0)t=w.short+t.slice(w.name.length);
return upper(t).replace(/(\d) /g,'$1\u00a0');
}

function paintRecap(ix){
var E=S.el,M=Mg(),f=fm(),I=f.innings[ix],t=teamOf(I.battingSide)||{},sc=null,D=E.dRows;
try{sc=M.match.scorecard(S.mm);}catch(e){sc=null;}
var si=sc&&sc.innings?sc.innings[ix]:null;
txt(E.team,upper(t.short||t.name||''));
txt(E.runs,I.runs+'/'+I.wickets);
txt(E.ovs,oversOf(I.balls)+(isFinite(I.oversLimit)&& !isTest()?' / '+I.oversLimit:'')+' OV');
txt(E.rr,'RR '+(I.balls?(I.runs*6/I.balls).toFixed(2):'0.00'));
txt(E.s2a,'INNINGS RECAP');txt(E.s2b,'');
var bt=si?(si.batting||[]).slice().sort(function(a,b){return b.runs-a.runs;})[0]:null;
var bw=si?(si.bowling||[]).slice().sort(function(a,b){return b.wickets-a.wickets||a.runs-b.runs;})[0]:null;
show(D.pship.row,!!bt);if(bt){txt(D.pship.k,'TOP SCORE');txt(D.pship.v,upper(bt.short||bt.name)+' '+bt.runs+(bt.notOut?'*':'')+' ('+bt.balls+')');}

show(D.bowl.row,!!bw);if(bw){txt(D.bowl.k,bw.wickets?'BEST BOWLING':'TIGHTEST BOWLING');txt(D.bowl.v,upper(bw.short||bw.name)+' '+bw.wickets+'-'+bw.runs);}
show(D.last.row,false);show(D.ball.row,false);
attr(E.score,'aria-label','Innings recap: '+(t.name||'')+' '+I.runs+' for '+I.wickets+'. Scorecard.');
}

function reelClip(){
var Q=S.reel,f=fm(),x=Q&&Q.i>=0?Q.items[Q.i]:null;
return x&&x.ev&&x.ev.score&&f&&x.ev.inn===f.current?x:null;
}



function paintClip(x){
var E=S.el,f=fm(),I=f.innings[f.current],ev=x.ev,D=E.dRows;
var t=teamOf(I.battingSide)||{},lim=isFinite(I.oversLimit)&& !isTest();
var m= /^(\d+)\.(\d)$/.exec(String(ev.ball||'')),sc= /^(\d+)\/(\d+)$/.exec(String(ev.score));
var before=m? +m[1]*6+(+m[2]-1):null;
var runs=sc? +sc[1]-((ev.runs|0)+(ev.extras|0)):NaN,wk=sc? +sc[2]-(ev.wicket?1:0):NaN;
if(!(runs>=0)|| !(wk>=0)||x.said){runs=sc? +sc[1]:NaN;wk=sc? +sc[2]:NaN;}

if(x.said&&before!==null&&ev.extrasType!=='wide'&&ev.extrasType!=='noball')before++;
var ov=before!==null?oversOf(before):String(ev.ball||'');
txt(E.team,upper(t.short||t.name||''));
txt(E.runs,isFinite(runs)?runs+'/'+wk:String(ev.score));
txt(E.ovs,(/\./.test(ov)||before===null?ov:ov+'.0')+(lim?' / '+I.oversLimit:'')+' OV');
txt(E.rr,'');
var need=I.target>0&&isFinite(runs)?I.target-runs:0,left=lim&&before!==null?I.oversLimit*6-before:null;
txt(E.s2a,need>0&&left>0?('NEED '+need+' OFF '+left).replace(/ (\d)/g,' $1'):'');
txt(E.s2b,ev.bowler?(E.s2a.textContent?' · ':'BOWLING ')+upper(ev.bowler):'');
show(D.pship.row,!!ev.batter);if(ev.batter){txt(D.pship.k,'ON STRIKE');txt(D.pship.v,upper(ev.batter));}
show(D.bowl.row,!!ev.bowler);if(ev.bowler){txt(D.bowl.k,'BOWLING');txt(D.bowl.v,upper(ev.bowler));}
show(D.last.row,false);

var ck=Feel()?Feel().kmh(ev)||(x.ball?Feel().kmh(x.ball):null):null;
show(D.ball.row,!!ck);if(ck){S.dbKey='';txt(D.ball.k,'SPEED GUN');txt(D.ball.v,ck+'\u00a0KM/H');}
attr(E.score,'aria-label','Highlight, ball '+(ev.ball||'')+': '+(t.name||'')+' '+E.runs.textContent+'. Scorecard.');
}
function paintInfo(){
var E=S.el,M=Mg(),info=null;
var ri=recapInn();
if(ri>=0){paintRecap(ri);return;}
var cx=reelClip();
if(cx){paintClip(cx);return;}
try{info=M?M.match.info(S.mm):null;}catch(e){info=null;}
if(!info)return;
var f=fm(),lim= !!info.oversLimit;
txt(E.team,upper(info.batting.short||info.batting.name||''));
txt(E.runs,info.runs+'/'+info.wickets);
txt(E.ovs,info.overs+(lim?' / '+info.oversLimit:'')+' OV');
var chasing= !!(info.chase&&info.target&&info.rrr!==null&&info.rrr!==undefined);

txt(E.rr,f.result?'':chasing?'RRR '+Number(info.rrr).toFixed(2):'CRR '+Number(info.crr||0).toFixed(2));


var s2='',bwl=info.bowler&& !f.result?' · '+upper(info.bowler.name)+' '+info.bowler.figures:'';



var tl=info.test&&info.test.label?upper(info.test.label):'';
if(tl&&S.lay==='l3')tl=tl.replace(/^DAY (\d+) · SESSION (\d+)/,'D$1 · S$2');
if(f.result)s2=resultLine();
else s2=info.chase&&info.target?upper(info.chase):tl?tl
:info.projected?'PROJECTED '+info.projected.now:'P\u2019SHIP '+info.partnership.runs+' ('+info.partnership.balls+')';
txt(E.s2a,s2.replace(/ (\d)/g,'\u00a0$1'));txt(E.s2b,bwl);

var D=E.dRows,P=info.partnership;
show(D.pship.row,true);
txt(D.pship.k,'PARTNERSHIP');txt(D.pship.v,P.runs+' ('+P.balls+')');
show(D.last.row,!!info.lastWicket);
if(info.lastWicket){txt(D.last.k,'LAST WICKET');txt(D.last.v,info.lastWicket.batter+' '+(info.lastWicket.runs!==null?info.lastWicket.runs+' ('+info.lastWicket.balls+')':'')+' · '+info.lastWicket.score);}
show(D.bowl.row,!!info.bowler);
if(info.bowler){txt(D.bowl.k,'BOWLING');txt(D.bowl.v,info.bowler.name+' '+info.bowler.figures);}

var lb=f.result?null:lastLine(),oc=oppCap();
show(D.ball.row,!!lb);
if(lb&&S.dbKey!==lb.text){S.dbKey=lb.text;txt(D.ball.k,'LAST BALL');clear(D.ball.v);ballKids(D.ball.v,lb.parts,false);}
show(D.cap.row,!!oc);
if(oc&&S.capFor!==S.mm){
S.capFor=S.mm;
txt(D.cap.k,oc.short?'THEIR CAPTAIN':'THEIR SIDE');
clear(D.cap.v);
var cr=oppCrest('mmc-crest');
if(cr)D.cap.v.appendChild(cr);
D.cap.v.appendChild(h('span',null,{text:(oc.short||oc.teamShort)+' · '+oc.styleShort}));
}




attr(E.score,'aria-label',(info.batting.name||'')+' '+info.runs+' for '+info.wickets+', '+info.overs+' overs. Scorecard.');
}
function paintTicker(){
var E=S.el,i=inn();
if(!i)return;
var chips=i.thisOver&&i.thisOver.length?i.thisOver:null,ovNo=Math.floor(i.balls/6)+1;
if(!chips&&i.overs&&i.overs.length){chips=i.overs[i.overs.length-1];ovNo=i.overs.length;}
txt(E.tickOv,(fm().result?'OVER ':chips===i.thisOver?'OVER ':'LAST OVER ')+(chips===i.thisOver||fm().result?ovNo:''));
if(chips!==i.thisOver&& !fm().result)txt(E.tickOv,'OVER '+ovNo);
if(S.view!=='pitch'&&S.capKey!==E.tickOv.textContent){S.capKey=E.tickOv.textContent;chipCap();}
chips=chips||[];
var n=Math.min(E.chipEls.length,S.chipCap||10,chips.length),start=chips.length-n;
for(var k=0;k<E.chipEls.length;k++){
var el=E.chipEls[k];
if(k>=n){if(!el.hidden)el.hidden=true;continue;}
var cch=String(chips[start+k]),cls='chip mmc-chip '+chipCls(cch);
if(el.className!==cls)el.className=cls;
txt(el,cch==='\u2022'?'':cch==='wdW'?'wd W':cch);
if(el.hidden)el.hidden=false;
}

E.tickBtn.disabled= !chips.length;
attr(E.tickBtn,'aria-label',E.tickOv.textContent+(chips.length?': '+chips.map(function(c){return c==='\u2022'?'dot':c;}).join(', ')+'. Details.':''));
var tag='';
var Fi=TC.Fielding,f=fm();
try{
var pp=Fi&&typeof Fi.powerplay==='function'&&isFinite(i.oversLimit)&& !isTest()?Fi.powerplay(f.format,i.balls,i.oversLimit):null;
if(pp&&pp.label)tag=pp.label;
}catch(e){tag='';}
if(!tag&&f.test&&i.test&&i.test.newBallIn!==undefined&&i.test.newBallIn!==null&&i.test.newBallIn<=6&&i.test.newBallIn>0)tag='NEW BALL DUE';
if(tag!==S.tag){S.tag=tag;frame();}
paintLine();
paintTickerView();
}


function oppCap(){
var F=Feel(),f=fm(),M=Mg();
if(!F|| !f|| !S.mm)return null;
if(S.ocap&&S.ocap.mm===S.mm)return S.ocap.v;
var them=S.mm.side==='A'?'B':'A',t=f.teams?f.teams[them]:null,cap=null,co=null;
if(t&&t.players){
t.players.forEach(function(p){if(!cap&&p&&p.captain)cap=p;});
if(!cap&&t.captain>=0)cap=t.players[t.captain]||null;
}
try{co=S.mgr&&M&&typeof M.oppCoach==='function'?M.oppCoach(S.mgr,S.mm.opp):null;}catch(e){co=null;}
var v=null;
try{v=t?F.captainView({captain:cap?{id:cap.id,name:cap.name,short:cap.short}:null,coach:co,team:{name:t.name,short:t.short,ref:t.ref||S.mm.opp||t.id}}):null;}catch(e2){v=null;}
S.ocap={mm:S.mm,v:v};
return v;
}

function oppCrest(cls){
var P=TC.ProUI,them=S.mm?(S.mm.side==='A'?'B':'A'):'B',t=teamOf(them);
if(!P||typeof P.crest!=='function'|| !t)return null;
try{return P.crest({id:t.id,name:t.name,short:t.short,kit:t.kit,ref:t.ref||(S.mm&&S.mm.opp)||null,level:t.level},cls||'mmc-crest');}catch(e){return null;}
}

function lastLine(){
var F=Feel(),f=fm(),log=S.mm?S.mm.log||[]:[],ev=log.length?log[log.length-1]:null;
if(!F|| !f|| !ev||(ev.inn!==f.current&& !f.result))return null;
try{return F.ballLine(ev,{format:f.format});}catch(e){return null;}
}
function paintLine(){
var E=S.el,F=Feel();
if(!E|| !E.tline|| !S.mm)return;
if(!F){E.tline.hidden=true;return;}
var log=S.mm.log||[],msg=S.lineMsg&&S.lineMsg.mm===S.mm&&S.lineMsg.ev===(log.length?log[log.length-1]:null)?S.lineMsg:null,L=msg?null:lastLine(),oc= !msg&& !L?oppCap():null;
var key=msg?'m:'+msg.text:L?'b:'+L.text:oc?'c:'+oc.short+oc.style:'-';
if(key===S.tlKey&&S.tlLay===S.size)return;
S.tlKey=key;S.tlLay=S.size;
clear(E.tline);
E.tline.className='mmc-tline'+(msg?' is-msg':oc?' is-cap':'');
if(msg){
E.tline.appendChild(h('b','mmc-tl-k',{text:'ASSISTANT'}));
E.tline.appendChild(h('span','mmc-tl-w',{text:' '+msg.text}));
}else if(L){
ballKids(E.tline,L.parts,true);
}else if(oc){
var cr=oppCrest('mmc-crest');
if(cr)E.tline.appendChild(cr);
E.tline.appendChild(h('b','mmc-tl-k',{text:oc.short?'THEIR CAPTAIN':'THEIR SIDE'}));
E.tline.appendChild(h('span','mmc-tl-w',{text:' '+(oc.short||oc.teamShort)+' · '+oc.style}));
}else E.tline.appendChild(doc.createTextNode('\u00a0'));
attr(E.tline,'aria-label',E.tline.textContent);
fitLine(E.tline);
}


function ballKids(el,P,withBall){
var r=P.result,rc=r==='OUT'?' is-w':r==='SIX'?' is-6':r==='FOUR'?' is-4':'',first=true;
var sep=function(){var s=first?(withBall?' ':''):' · ';first=false;return glue(s);};
if(withBall)el.appendChild(h('b','mmc-tl-b num',{text:P.ball}));
if(P.kmh)el.appendChild(h('span','mmc-tl-k num',{text:sep()+P.kmh}));
if(P.bowler){var bw=h('span','mmc-tl-w');bw.appendChild(doc.createTextNode(sep()));bw.appendChild(nameEl('span',null,P.bowler));bw.appendChild(doc.createTextNode(', '+P.bowlStep));el.appendChild(bw);}
var w=h('span','mmc-tl-w'+(P.intent?' is-intent':''));
w.appendChild(doc.createTextNode(sep()));
if(P.who)w.appendChild(nameEl('span',null,P.who));
if(P.intent)w.appendChild(doc.createTextNode(', '+P.intent));
el.appendChild(w);
el.appendChild(h('b','mmc-tl-r'+rc,{text:sep()+r}));
}

function fitLine(el){
if(!S.ctx|| !el)return;
el.style.fontSize='';
tog(el,'is-tight',false);
var w=el.clientWidth;
if(!w)return;


var crest=el.querySelector('.mmc-crest');
if(crest&&crest.offsetWidth)w-=crest.offsetWidth+(parseFloat(root.getComputedStyle(crest).marginRight)||0);
var cs=root.getComputedStyle(el),base=parseFloat(cs.fontSize)||12.5,ls=parseFloat(cs.letterSpacing)||0,text=el.textContent||'';
S.ctx.font='800 '+base+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
var tw=S.ctx.measureText(text).width+text.length*ls+4,k=w/tw;
if(tw>w)el.style.fontSize=Math.max(10.5,Math.floor(base*k*4)/4)+'px';

if(base*k<10.5)tog(el,'is-tight',true);
}


function chipCap(){
var E=S.el,w=E.tick.clientWidth,ch=E.chipEls[0];
if(!w|| !E.tickOv.offsetWidth){S.chipCap=10;S.capKey='';return;}
var step=(ch&&ch.offsetWidth?ch.offsetWidth:19.6)+3;
S.chipCap=clamp(Math.floor((w-27-E.tickOv.offsetWidth-E.vSeg.offsetWidth+3)/step),4,10);
}
function chipCls(c){
if(c==='W')return'chip--wkt';
if(c==='wdW')return'chip--wd chip--wdw';
if(c==='6')return'chip--six';
if(c==='4')return'chip--four';
if(c==='\u2022')return'chip--dot';
if(c==='wd')return'chip--wd';
if(c==='nb')return'chip--nb';
if(/b$/.test(c))return'chip--wd';
return'chip--run';
}
function paintCtl(){
var E=S.el,M=Mg(),ctl=null;
if(!E|| !M)return;
try{ctl=M.match.control(S.mm);}catch(e){ctl=null;}
var running= !!S.run|| !!S.reel|| !!S.reelDue,L=aggLabels(),TV=tacNow();
var sliders=ctl?ctl.sliders:[];
if(ctl&&ctl.mode==='over'&&S.lastSliders)sliders=S.lastSliders;
else S.lastSliders=sliders;
var bowling= !!sliders[0]&&sliders[0].kind==='bowl';
for(var i=0;i<2;i++){
var s=E.sl[i],d=sliders[i];
if(!d){show(s.el,false);s.id=null;continue;}
show(s.el,true);
s.who=d.who;s.id=d.id;s.kind=d.kind;
var nm=nbsp(upper(d.short||d.name));
if(s.lastName!==nm||s.lastLay!==S.lay){s.lastName=nm;s.lastLay=S.lay;txt(s.name,nm);s.fitDue=true;}
var fat=d.kind==='bowl'&&TV.on&&TV.bowler&&String(TV.bowler.id)===String(d.id)&&TV.bowler.fatigue?TV.bowler.fatigue:null;
txt(s.fig,d.kind==='bowl'?d.figures+(fat&&fat.value>=0.3?' · '+upper(fat.word):''):d.runs+'* ('+d.balls+')');
tog(s.fig,'is-tired',!!(fat&&fat.tired));
tog(s.el,'is-striker',d.who==='striker');
tog(s.el,'is-bowl',d.kind==='bowl');
attr(s.bar,'aria-label',(d.name||d.short)+': aggression');
for(var c=0;c<5;c++){
var on=c-2===d.level;
tog(s.cells[c],'is-on',on);
attr(s.cells[c],'aria-checked',on?'true':'false');
}
}
show(E.fq.el,bowling&& !TV.on);
paintTac(bowling,running);
if(bowling){
var f0=fm(),i0=inn(),curP=f0&&i0&&f0.capField&&f0.capField.inn===i0.inningsNo?f0.capField.preset:'auto',vv=null;
try{vv=M.match.view(S.mm);}catch(e2){vv=null;}
E.fq.btns.forEach(function(b){
var on=b.getAttribute('data-p')===curP;
if(vv&&vv.custom)on=false;
tog(b,'is-on',on);attr(b,'aria-pressed',on?'true':'false');
b.disabled=running|| !live();
});
if(E.fq.set&&vv){
TC.SetFieldButton.paint(E.fq.set,{field:vv.fielders,bat:vv.mirror?'L':'R',cls:'mmc-fq-set',own: !!vv.custom||curP!=='auto',
name:vv.custom?upper(vv.custom.name||'YOUR OWN'):vv.preset?fieldWord(vv.preset,vv.bowler?vv.bowler.type:null):''});
}
}

for(var fi=0;fi<2;fi++)if(E.sl[fi].fitDue&& !E.sl[fi].el.hidden){E.sl[fi].fitDue=false;fitName(E.sl[fi].name);}

for(var fj=0;fj<2;fj++)if(!E.sl[fj].el.hidden)fitSmall(E.sl[fj].fig);

var nd=null;
if(S.lastNote)sliders.forEach(function(d){if(d.id===S.lastNote)nd=d;});
if(!nd)nd=sliders[0]||null;
var note='';
if(nd)note=stepWords(nd.kind,nd.level,upper(nd.short||nd.name))||(nd.kind==='bowl'?L.bowl:L.bat)[nd.level+2]||nd.note||'';

if(TV.on&&TV.plan&& !S.lastNote){


if(TV.ours)note=(TV.plan.notes&&TV.plan.notes[0])||battleNote(TV)||TV.plan.line||note;
else note='They are bowling '+TV.plan.name.toLowerCase()+'. '+(TV.plan.line||'');
}
if(!ctl||ctl.mode==='over')note=fm()&&fm().result?upper(fm().result.text):'';
if(humanOn())note='Your side is being played by hand. HAND BACK from the pause menu.';
txt(E.note,note);

var can=ctl?ctl.can:{};
show(E.bStop,running);
E.bStop.style.visibility=S.reel||S.reelDue?'hidden':'';
show(E.bBall,!running);
show(E.bOver,!running);
E.bBall.disabled= !can.simBall;
E.bOver.disabled= !can.simOver;
E.bTo.disabled=running|| !can.simInnings;
E.bMore.disabled=running;


var hero=canPlay()&&live()&& !humanOn()&&(!!can.playBat||running);
show(E.bPlay,hero);
E.bPlay.disabled=running|| !can.playBat;
tog(E.bBall,'btn-primary',!hero);tog(E.bBall,'btn-secondary',hero);
tog(E.acts,'has-hero',hero);
var LV=aggLabels().short||['V DEF','DEF','NOR','AGG','V AGG'];
if(bowling&&TV.on&&TV.plan){txt(E.apK,'THE PLAN');txt(E.apV,upper(TV.plan.name));}
else if(sliders.length){txt(E.apK,'APPROACH');txt(E.apV,approachWords(sliders,LV));}
else{txt(E.apK,'APPROACH');txt(E.apV,'\u2014');}
E.apChip.disabled= !live();
attr(E.apChip,'aria-label',(bowling&&TV.on&&TV.plan?'The plan: '+TV.plan.name:'Approach')+'. Change.');
tog(E.ctl,'is-running',running);
tog(E.ctl,'is-bowl',!!ctl&&ctl.mode==='bowl');
tog(E.ctl,'is-tac',!!TV.on);
}


function approachWords(sliders,short){
var L=aggLabels(),lv=sliders.map(function(d){return clamp(d.level|0,-2,2);});
var same=lv.every(function(v){return v===lv[0];});
return same?(L.long[lv[0]+2]||short[lv[0]+2]):lv.map(function(v){return short[v+2];}).join(' · ');
}
function paintBar(){
var E=S.el,c3=cam3d(),cam=CE().cam;
E.camBtns.forEach(function(b,i){
var n=i+1,dis=n>1&& !c3;
tog(b,'is-on',n===cam);
tog(b,'is-warming',n===cam&&(n>1?S.w3d==='starting':S.v3d==='warming'));
attr(b,'aria-pressed',n===cam?'true':'false');
b.disabled=dis;
attr(b,'title',dis?'The 3D cameras come with the 3D watch':'');
});
var wv=watch().short;
if(E.watchV.textContent!==glue(wv)||S.watchFitLay!==S.size){txt(E.watchV,wv);S.watchFitLay=S.size;fitText(E.watchV,E.watchBtn,null);}
attr(E.watchBtn,'aria-label','Watch: '+watch().label+'. Change.');
}




function fitText(el,box,pad){
if(!S.ctx|| !box)return;
el.style.fontSize='';
var cs=root.getComputedStyle(el),base=parseFloat(cs.fontSize)||13,ls=parseFloat(cs.letterSpacing)||0;
if(pad===null||pad===undefined)pad=parseFloat(root.getComputedStyle(box).paddingLeft)||0;
var avail=box.clientWidth-2*pad-4,text=el.textContent||'',w=0;
S.ctx.font=(cs.fontWeight||'800')+' '+base+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
(cs.whiteSpace==='normal'?text.split(' '):[text]).forEach(function(t){w=Math.max(w,S.ctx.measureText(t).width+t.length*ls);});
if(avail>0&&w>avail)el.style.fontSize=Math.max(10.5,Math.floor(base*avail/w*4)/4)+'px';
}

function fitSmall(el){
if(!S.nameW|| !S.ctx)return;
var text=el.textContent||'';
if(!S.figBase){var keep=el.style.fontSize;el.style.fontSize='';S.figBase=parseFloat(root.getComputedStyle(el).fontSize)||14;el.style.fontSize=keep;}
var base=S.figBase;
if(el.__fitText===text&&el.__fitW===S.nameW)return;
el.__fitText=text;el.__fitW=S.nameW;
S.ctx.font='700 '+base+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
var w=S.ctx.measureText(text).width+text.length*0.45+1,avail=S.nameW-2;
var want=w>avail?Math.max(10.5,Math.floor(base*avail/w*4)/4)+'px':'';
if(el.style.fontSize!==want)el.style.fontSize=want;
}
function fitName(el){
if(!S.nameW){
el.style.fontSize='';
S.nameW=el.clientWidth;
var cs=root.getComputedStyle(el);
S.nameBase=parseFloat(cs.fontSize)||15;
S.nameLs=parseFloat(cs.letterSpacing)||0;
}
if(!S.nameW|| !S.ctx)return;
var base=S.nameBase,text=el.textContent||'';
S.ctx.font='800 '+base+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
var w=S.ctx.measureText(text).width+text.length*S.nameLs+1;
var size=w>S.nameW?Math.max(10.5,Math.floor(base*S.nameW/w*4)/4):0;
var want=size?size+'px':'';
if(el.style.fontSize!==want)el.style.fontSize=want;
}
function setLevel(s,lv){
var M=Mg();
if(!M|| !s.id)return;
var r=null;
try{r=M.match.setAggression(S.mm,s.kind,s.id,lv);}catch(e){r=null;}
if(!r|| !r.ok)return;
S.lastNote=s.id;


var t=stepWords(s.kind,lv,s.name?s.name.textContent:'');
if(t){

var ci=t.indexOf(': '),head=ci>0?t.slice(0,ci+2):'',rest=ci>0?t.slice(ci+2):t;
S.lineMsg={mm:S.mm,ev:S.mm.log&&S.mm.log.length?S.mm.log[S.mm.log.length-1]:null,text:head+(/^[^.!?]*[.!?]/.exec(rest)||[rest])[0]};
}
sfx('ui_tap');
paintCtl();
paintLine();
}

function stepWords(kind,lv,name){
var F=Feel(),f=fm();
if(!F)return'';
try{return F.stepLine(kind,lv,{format:f?f.format:null,name:str(name).replace(/\u00a0/g,' ').trim()});}catch(e){return'';}
}
function setCam(n){
if(n>1&&S.v3d==='warming')return;
if(n>1&& !cam3d()){txt(S.el.note,'Switch to the 3D view for the TV, side-on and umpire cameras. The top-down view shows everything.');return;}
CE().cam=n;
var G=TC.Game,id=CAMS[n-1].id;
if(n>1){
if(!S.w3d&&typeof G.watchStart==='function'){
S.w3d='starting';
txt(S.el.note,'Warming up the cameras. The ground is being built behind this screen.');
var started=null;
try{started=G.watchStart({fm:S.mm.fm});}catch(e){report(e,'watchStart');started=false;}
Promise.resolve(started).then(function(ok){
if(S.w3d!=='starting')return;
S.w3d=ok?true:false;
if(!ok)CE().cam=1;
if(S.open){paintBar();S.lastNote=null;paintCtl();}
});
}

if(!lensOn()){try{G.setWatchCamera(id);}catch(e2){report(e2,'setWatchCamera');}}
}else if(S.v3d!=='on'&&S.v3d!=='warming')endWatch3d();
paintBar();
}
function sfx(name){try{if(TC.Audio&&typeof TC.Audio.play==='function')TC.Audio.play(name,{volume:0.5});}catch(e){}}


function saveNow(){
S.saveAt=now();
clearTimeout(S.saveT);S.saveT=0;
var o=S.o||{};
try{
if(typeof o.onSave==='function')o.onSave(S.mm);
else if(S.mgr&&TC.Manager&&typeof TC.Manager.saveLive==='function')TC.Manager.saveLive(S.mgr,S.mm);
}catch(e){report(e,'save');}
}
function saveSoon(){
if(!S.o||(!S.o.onSave&& !S.mgr))return;
var wait=SAVE_MS-(now()-S.saveAt);
if(wait<=0){saveNow();return;}
if(!S.saveT)S.saveT=root.setTimeout(saveNow,wait);
}
function flushSave(){if(S.saveT)saveNow();}


function openSheet(name,data){
var E=S.el;
if(!E|| !S.open)return false;
if(S.run&&name!=='watch')return false;
if(S.sheet&&S.sheet.modal&& !(data&&data.force))return false;
hideCard();
S.sheet={name:name,modal: !!(data&&data.modal),data:data||null,tab:data&&data.tab?data.tab:null};
clearTimeout(S.sheetT);
E.sheet.hidden=false;
E.sheet.classList.remove('is-leaving');
E.panel.className='pui-modal-card mmc-panel mmc-panel--'+name+(S.sheet.modal?' is-modal':'');
show(E.pX,name!=='result');
S.sheetKey='';
renderSheet();
raf(function(){if(S.sheet&&S.el)S.el.sheet.classList.add('is-in');});
try{(E.pX.hidden?(E.panel.querySelector('button')||E.panel):E.pX).focus({preventScroll:true});}catch(e){}
return true;
}
function renderSheet(){
var E=S.el,sh=S.sheet,tS=now();
if(!sh)return;
S.hold.forEach(function(H){try{H.cancel();}catch(e){}});
S.hold=[];

var key=sh.name+'|'+(sh.tab||'')+'|'+(sh.data&&sh.data.id?sh.data.id:''),keep=key===S.sheetKey?E.panel.scrollTop:0;
S.sheetKey=key;
clear(E.pBody);clear(E.pTabs);
E.pTabs.hidden=true;
var B=SHEETS[sh.name];
if(B){try{B(sh,E.pBody);}catch(e){report(e,'sheet '+sh.name);}}
if(E.panel.scrollTop!==keep)E.panel.scrollTop=keep;
pm('sheet',tS);
}
function closeSheet(user){
var E=S.el,sh=S.sheet;
if(!E|| !sh)return;
if(sh.modal&&user&&sh.name!=='leave'&&sh.name!=='innings'&&sh.name!=='call'&&sh.name!=='over')return;
if(sh.name==='call'&&user){callPick(null);return;}
S.sheet=null;
E.sheet.classList.remove('is-in');
E.sheet.hidden=true;
S.hold.forEach(function(H){try{H.cancel();}catch(e){}});
S.hold=[];
paint();
S.needSync=true;
sync3d(true);
if(sh.data&&typeof sh.data.back==='function'){try{sh.data.back();}catch(e2){report(e2,'sheet.back');}}
showModalNext();
}
function sheetScrim(){if(S.sheet&& !S.sheet.modal)closeSheet(true);}

function tabs(list,cur,fn){
var E=S.el,K=TC.ProUI&&TC.ProUI.kit&&typeof TC.ProUI.kit.segmented==='function'?TC.ProUI.kit:null,seg=null;
E.pTabs.hidden=false;
if(K){try{seg=K.segmented(list,cur,fn,'mmc-'+(S.sheet?S.sheet.name:'tabs'),'pui-tabs mmc-seg'+(list.length>3?' pui-tabs--4':''));}catch(e){seg=null;}}
if(!seg){
seg=h('div','seg pui-tabs mmc-seg',{role:'tablist'});
list.forEach(function(t){
seg.appendChild(h('button','seg-btn'+(t.id===cur?' is-on':''),{type:'button',role:'tab','aria-selected':t.id===cur?'true':'false',text:t.label,
on:{click:function(){if(t.id!==cur)fn(t.id);}}}));
});
}
E.pTabs.appendChild(seg);
}
function holdBtn(cls,label,fn){


var lbl=h('span','mmc-hold-l',{text:label}),b=h('button','btn '+cls,{type:'button'},[lbl]);
b.__lbl=lbl;
var U=TC.UI&&TC.UI.fx&&typeof TC.UI.fx.hold==='function'?TC.UI.fx:null;
if(U)S.hold.push(U.hold(b,{onDone:function(){fn();},hint:'HOLD TO SIM',busy:'SIMMING\u2026'}));
else b.addEventListener('click',fn);
return b;
}
function sec(parent,title,note){
var s=h('section','mmc-sec');
s.appendChild(h('h3','sec-label mmc-sl-h',{text:title}));
if(note)s.appendChild(h('p','mmc-sec-note',{text:note}));
parent.appendChild(s);
return s;
}
var SHEETS={

watch:function(sh,body){
txt(S.el.pTitle,'WATCH');
var sc=sec(body,'CAMERA',lensOn()?'1: the game from above, every ball. 2-4: the highlights full screen.':cam3d()?'1: the diagram. 2-4: the highlights in 3D, full screen.':'The top-down view shows everything.');
sc.appendChild(S.el.cams);
var list=h('div','mmc-opts',{role:'radiogroup','aria-label':'Highlights'});
levels().forEach(function(w){
var on=watch().id===w.id;
list.appendChild(h('button','mmc-opt'+(on?' is-on':''),{type:'button',role:'radio','aria-checked':on?'true':'false',
on:{click:function(){CE().watch=w.id;CE().wPick=1;keepWatch(w.id);paintBar();renderSheet();saveSoon();}}},
[h('span','mmc-opt-t',{text:w.label}),h('span','mmc-opt-s',{text:w.line}),h('span','mmc-opt-s mmc-opt-time num',{text:watchTime(w.id,pace())+' AT '+pace()+'×'})]));
});
body.appendChild(list);
var s2=sec(body,'PACE','How quickly the ordinary balls go by in the top-down view. The highlights take their time.');
var seg=h('div','seg mmc-seg',{role:'radiogroup','aria-label':'Pace'});
PACES.forEach(function(p){
var on=pace()===p;
seg.appendChild(h('button','seg-btn'+(on?' is-on':''),{type:'button',role:'radio','aria-checked':on?'true':'false',text:p+'×',
on:{click:function(){CE().pace=p;renderSheet();saveSoon();}}}));
});
s2.appendChild(seg);
if(!cam3d())s2.appendChild(h('p','mmc-sec-note',{text:'The highlights play in the top-down view for now. On cameras 2-4 they will play in 3D.'}));
},

approach:function(sh,body){
var bat=oursBat();
txt(S.el.pTitle,bat?'THE BATTERS':'THE BOWLING');
var wrap=h('div','mmc-ap-sheet');
wrap.appendChild(S.el.ctlSc);
body.appendChild(wrap);
S.nameW=0;S.figBase=0;
S.el.sl.forEach(function(sl){sl.fitDue=true;});
root.setTimeout(function(){if(S.sheet&&S.sheet.name==='approach'){S.nameW=0;S.el.sl.forEach(function(sl){sl.fitDue=true;});paintCtl();}},0);
},

simto:function(sh,body){
txt(S.el.pTitle,'SIM TO');
var i=inn(),f=fm(),left=i&&isFinite(i.oversLimit)?Math.max(1,Math.ceil((i.oversLimit*6-i.balls)/6)):200;
var n=clamp(CE().n||5,1,left);
var s1=sec(body,'OVERS',null);
var row=h('div','mmc-step-row');
var val=h('span','mmc-stepv num',{text:n+(n===1?' OVER':' OVERS'),'aria-live':'polite'});
var set=function(v){n=clamp(v,1,left);CE().n=n;txt(val,n+(n===1?' OVER':' OVERS'));txt(go.__lbl,'SIM '+n+(n===1?' OVER':' OVERS'));};
row.appendChild(h('button','btn btn-ghost mmc-stepb',{type:'button','aria-label':'One over fewer',text:'\u2212',on:{click:function(){set(n-1);}}}));
row.appendChild(val);
row.appendChild(h('button','btn btn-ghost mmc-stepb',{type:'button','aria-label':'One over more',text:'+',on:{click:function(){set(n+1);}}}));
s1.appendChild(row);
var quick=h('div','mmc-quick');
[5,10,20].forEach(function(q){if(q<left)quick.appendChild(h('button','btn btn-ghost btn-sm',{type:'button',text:q+' OV',on:{click:function(){set(q);}}}));});
if(quick.childNodes.length)s1.appendChild(quick);
var go=holdBtn('btn-primary btn-block mmc-go','SIM '+n+(n===1?' OVER':' OVERS'),function(){closeSheet();press('overs',n);});
s1.appendChild(go);

var s1b=sec(body,'THE NEXT MOMENT',null);
var gb=h('div','mmc-tos');
gb.appendChild(holdBtn('btn-secondary mmc-to','UNTIL SOMETHING HAPPENS',function(){closeSheet();press('event');}));
s1b.appendChild(gb);
var s2=sec(body,'TO THE END OF',null);
var grid=h('div','mmc-tos');
grid.appendChild(holdBtn('btn-secondary mmc-to','THE INNINGS',function(){closeSheet();press('innings');}));
if(f&&f.test)grid.appendChild(holdBtn('btn-secondary mmc-to','THE SESSION',function(){closeSheet();press('session');}));
grid.appendChild(holdBtn('btn-secondary mmc-to','THE MATCH',function(){closeSheet();press('match');}));
s2.appendChild(grid);
},

more:function(sh,body){
txt(S.el.pTitle,'MORE');
var tab=sh.tab||'tactics';
tabs([{id:'tactics',label:'TACTICS'},{id:'comm',label:'COMMENTARY'},{id:'settings',label:'SETTINGS'}],tab,function(t){sh.tab=t;renderSheet();});
if(tab==='tactics')moreTactics(body);
else if(tab==='comm')commentary(body,60);
else moreSettings(body);
},

match:function(sh,body){
var f=fm();
txt(S.el.pTitle,upper(f.teams.A.short||f.teams.A.name)+' v '+upper(f.teams.B.short||f.teams.B.name));
var tab=sh.tab||'card';
tabs([{id:'card',label:'SCORECARD'},{id:'summary',label:'SUMMARY'},{id:'worm',label:'WORM'},{id:'comm',label:'COMMENTARY'}],tab,function(t){sh.tab=t;renderSheet();});
if(tab==='summary')summary(body);
else if(tab==='worm')wormView(body,sh);
else if(tab==='comm')commentary(body,90);
else scorecard(body,sh);
},

impact:function(sh,body){impactSheet(sh,body);},

innings:function(sh,body){modalInnings(body);},
over:function(sh,body){overCardSheet(sh,body);},
plan:function(sh,body){planSheet(sh,body);},
scout:function(sh,body){scoutSheet(sh,body);},
result:function(sh,body){modalResult(body);},
call:function(sh,body){modalCall(body);},
leave:function(sh,body){
txt(S.el.pTitle,'LEAVE THE MATCH?');
body.appendChild(h('p','mmc-big-note',{text:'It is saved, ball for ball. RESUME it from Match Day.'}));
var g=h('div','mmc-tos');
g.appendChild(h('button','btn btn-secondary mmc-to',{type:'button',text:'STAY',on:{click:function(){closeSheet(true);}}}));
g.appendChild(h('button','btn btn-danger mmc-to',{type:'button',text:'LEAVE',on:{click:function(){leave();}}}));
body.appendChild(g);
}
};
function segOf(items,cur,label,fn){
var seg=h('div','seg mmc-seg mmc-segw',{role:'radiogroup','aria-label':label});
items.forEach(function(it){
var on=it.id===cur;
seg.appendChild(h('button','seg-btn'+(on?' is-on':''),{type:'button',role:'radio','aria-checked':on?'true':'false',text:it.label,on:{click:function(){if(!on)fn(it.id);}}}));
});
return seg;
}
function switchRow(label,on,fn){
var b=h('button','mmc-switch'+(on?' is-on':''),{type:'button',role:'switch','aria-checked':on?'true':'false'},
[h('span','mmc-switch-l',{text:label}),h('span','mmc-switch-v',{text:on?'ON':'OFF'})]);
b.addEventListener('click',function(){
on= !on;tog(b,'is-on',on);attr(b,'aria-checked',on?'true':'false');txt(b.lastChild,on?'ON':'OFF');fn(on);saveSoon();
});
return b;
}


function moreTactics(body){
var M=Mg(),f=fm(),i=inn(),bat=oursBat(),ctl=null,FM=FMx();
try{ctl=M.match.control(S.mm);}catch(e){ctl=null;}
var can=ctl?ctl.can:{};
if(!live()){body.appendChild(h('p','mmc-sec-note',{text:'The match is over.'}));return;}
impactRow(body);
if(!bat){

var s1=sec(body,'NEXT OVER',can.bowler?'Who bowls the next over. The captain has picked one already: the ticked name.':'You pick the bowler between overs. SIM OVER stops there.');
var call=can.bowler?(function(){try{return M.match.calls(S.mm,'bowler');}catch(e){return null;}})():null;
var bw=FM.currentBowler(f);
if(call&&call.options&&call.options.length){
var list=h('div','mmc-opts');
call.options.forEach(function(o){
var on=bw&&i.bowlers[i.bowlerIdx]&&String(o.id)===String(i.bowlerIdx);
list.appendChild(h('button','mmc-opt mmc-opt--row'+(on?' is-on':''),{type:'button',on:{click:function(){pickBowler(o.id);}}},
[nameEl('span','mmc-opt-t',upper(o.label||'')),h('span','mmc-opt-s',{text:str(o.sub)+(o.recommended?' · THE CAPTAIN\u2019S PICK':'')})]));
});
s1.appendChild(list);
}else if(bw){
s1.appendChild(h('div','mmc-kv',null,[nameEl('span','mmc-kv-k',upper(bw.short||bw.name)),h('span','mmc-kv-v num',{text:oversOf(bw.balls)+'-'+(bw.maidens|0)+'-'+(bw.runs|0)+'-'+(bw.wickets|0)})]));
}
fieldSection(body,i);
}else{
var s2=sec(body,'NEXT IN','Who walks out at the next wicket. The rest keep their order.');
var olist=h('div','mmc-opts');
var nb=i.nextBatIdx,any=false;
(i.batters||[]).forEach(function(b,idx){
if(idx<nb||b.out||b.balls>0||idx===i.strikerIdx||idx===i.nonStrikerIdx|| !b.player)return;
any=true;
olist.appendChild(h('button','mmc-opt mmc-opt--row'+(idx===nb?' is-on':''),{type:'button',on:{click:function(){nextIn(idx);}}},
[nameEl('span','mmc-opt-t',upper(b.short||b.name)),h('span','mmc-opt-s',{text:roleWord(b.player)+(idx===nb?' · NEXT':'')})]));
});
if(any)s2.appendChild(olist);else s2.appendChild(h('p','mmc-sec-note',{text:'Nobody left to send in.'}));
if(can.declare){
var s3=sec(body,'DECLARE','Close the innings now.');
s3.appendChild(holdBtn('btn-danger btn-block','DECLARE',function(){declare();}));
}
}
var fo=null;
try{fo=FM&&typeof FM.followOnChoice==='function'?FM.followOnChoice(f):null;}catch(e3){fo=null;}
if(fo&&fo.side===S.mm.side){
var s4=sec(body,'THE FOLLOW-ON','A lead of '+fo.lead+'. '+(fo.line||''));
var g=h('div','mmc-tos');
g.appendChild(h('button','btn btn-secondary mmc-to'+(fo.enforce?' is-on':''),{type:'button',text:'ENFORCE',on:{click:function(){followOn(true);}}}));
g.appendChild(h('button','btn btn-secondary mmc-to'+(!fo.enforce?' is-on':''),{type:'button',text:'BAT AGAIN',on:{click:function(){followOn(false);}}}));
s4.appendChild(g);
}

var s5=sec(body,'THE SIDE\u2019S DEFAULT','For everyone without his own setting: the next batter in, the next bowler on.');
var A=S.mm.agg||{},L=aggLabels();
[['bat','BATTING',A.defBat|0],['bowl','BOWLING',A.defBowl|0]].forEach(function(d){
var row=h('div','mmc-def');
row.appendChild(h('span','mmc-def-k',{text:d[1]}));
var bar=h('div','mmc-sl-bar',{role:'radiogroup','aria-label':d[1]+' default'});
for(var l= -2;l<=2;l++){
(function(lv){
bar.appendChild(h('button','mmc-step mmc-step--'+(lv+2)+(lv===d[2]?' is-on':''),{type:'button',role:'radio','aria-checked':lv===d[2]?'true':'false',
'aria-label':L.long[lv+2],
on:{click:function(){try{M.match.setAggression(S.mm,d[0],'default',lv);}catch(e){}renderSheet();paintCtl();}}},
[h('span',null,{text:L.short[lv+2]})]));
})(l);
}
row.appendChild(bar);
s5.appendChild(row);
});
var s6=sec(body,'THE CAPTAIN\u2019S CALLS',null);
s6.appendChild(switchRow('Ask me who bowls at each over break',!!CE().prompts,function(v){CE().prompts=v;}));
}
function roleWord(p){
var r=p&&p.role,w={batter:'BATTER',pace:'QUICK',spin:'SPINNER',allrounder_pace:'ALL-ROUNDER',allrounder_spin:'ALL-ROUNDER'}[r]||upper(r||'');
return(p&&p.keeper?'KEEPER · ':'')+w;
}
function fieldSection(body,i){
var M=Mg(),f=fm(),FPR=TC.Fielding&&TC.Fielding.PRESETS?TC.Fielding.PRESETS:{},test=isTest();

var FL=fieldsNow(),mine=FL&&FL.inForce?FL.inForce:null,vw=null;
try{vw=M.match.view(S.mm);}catch(e0){vw=null;}
var cur=mine&&mine.src==='sheet'?'mine':f.capField&&f.capField.inn===i.inningsNo?f.capField.preset:'auto';
var s=sec(body,'THE FIELD',mine?'Your own: '+mine.name+(mine.src==='plan'?', the plan\u2019s.':mine.src==='book'?', your plan\u2019s for this phase.':', for the rest of the innings.')+' AUTO goes back to your plan.'
:'For the rest of the innings. AUTO goes back to your plan, phase by phase.');
var opts=test?['auto','test','test_old','attacking','standard','defensive']:['auto','attacking','standard','defensive'];
var g=h('div','mmc-fields');
opts.forEach(function(p){
if(p!=='auto'&& !FPR[p])return;
g.appendChild(h('button','btn btn-ghost btn-sm mmc-fp'+(cur===p?' is-on':''),{type:'button',text:p==='auto'?'AUTO':fieldWord(p),
on:{click:function(){try{M.match.call(S.mm,'field',p);}catch(e){}fieldChanged();}}}));
});
s.appendChild(g);
if(FL&&FL.list.length){
s.appendChild(h('h4','mmc-adv-k mmc-myf-k',{text:'YOUR OWN'}));
var mg=h('div','mmc-tweaks mmc-myf',{role:'radiogroup','aria-label':'Your fields'});
FL.list.forEach(function(x){
var on=FL.now===x.id;
mg.appendChild(h('button','mmc-tw'+(on?' is-on':''),{type:'button',role:'radio','aria-checked':on?'true':'false',disabled: !x.ok,text:x.name,
'aria-label':x.name+': '+x.brief+(x.ok?'':'. '+(x.errors[0]?x.errors[0].text:'')),
on:{click:function(){useField(x.id);}}}));
});
s.appendChild(mg);
if(FL.list.some(function(x){return!x.ok;})&&FL.rule&&FL.rule.maxOut!==null)s.appendChild(h('p','mmc-sec-note',{text:'Greyed: more men out than the laws allow now ('+men(FL.rule.maxOut)+(FL.rule.label?', '+lc(FL.rule.label):'')+').'}));
}
if(vw&&vw.custom&&vw.custom.up)s.appendChild(h('p','mmc-sec-note mmc-fnote',{text:'The powerplay: '+men(vw.custom.up)+' of your men up in the ring. Back out when it ends.'}));
if(TC.ManagerFieldUI&&typeof M.match.fieldEditor==='function'){
s.appendChild(h('button','btn btn-secondary btn-block mmc-edf',{type:'button',text:'SET FIELD',on:{click:function(){openFieldEditor();}}}));
}

if(mine){s.appendChild(h('p','mmc-sec-note',{text:'The tweaks move a preset\u2019s men. Your own field stands as you set it.'}));return;}
var plan=f.captain&&f.captain.plan?f.captain.plan:null,tw=plan&&plan.field&&Array.isArray(plan.field.tweak)?plan.field.tweak:[];
var PC=TC.ProCaptain,list=PC&&PC.OPTIONS&&PC.OPTIONS.tweaks?PC.OPTIONS.tweaks:['slip2','gully','shortLeg','thirdMan','fineLeg','deepSquareLeg','deepMidwicket','longOn','longOff','deepCover','deepPoint'];
var TW={slip2:'SECOND SLIP',gully:'GULLY',shortLeg:'SHORT LEG',thirdMan:'THIRD MAN',fineLeg:'FINE LEG',deepSquareLeg:'DEEP SQUARE',deepMidwicket:'DEEP MID',longOn:'LONG ON',longOff:'LONG OFF',deepCover:'DEEP COVER',deepPoint:'DEEP POINT'};
if(plan){
var s2=sec(body,'TWEAKS · '+tw.length+' OF 2','A man where you want him. Each moves the fielder nearest to the spot.');
var tg=h('div','mmc-tweaks');
list.forEach(function(id){
var on=tw.indexOf(id)>=0;
tg.appendChild(h('button','mmc-tw'+(on?' is-on':''),{type:'button','aria-pressed':on?'true':'false',text:TW[id]||upper(id),
on:{click:function(){toggleTweak(id);}}}));
});
s2.appendChild(tg);
}
}
function men(n){return['none','one','two','three','four','five','six','seven','eight','nine'][n]||String(n);}
function lc(s){return str(s).toLowerCase().replace(/odi/,'ODI');}

function fieldsNow(){var M=Mg();if(!M||typeof M.match.fields!=='function'|| !S.mm)return null;try{return M.match.fields(S.mm);}catch(e){return null;}}

function fieldChanged(){fieldBuild(true);kick();S.needSync=true;sync3d(true);if(S.sheet)renderSheet();paintCtl();saveSoon();}
function useField(id){
var M=Mg(),r=null;
try{r=M.match.call(S.mm,'field',{custom:id});}catch(e){r=null;}
if(r&&r.error&&r.text)txt(S.el.note,r.text);
sfx('ui_tap');
fieldChanged();
}


function openFieldEditor(qa){
var FE=TC.ManagerFieldUI,M=Mg(),m=null;
if(!FE|| !M||typeof M.match.fieldEditor!=='function')return false;
try{m=M.match.fieldEditor(S.mm);}catch(e){report(e,'fieldEditor');m=null;}
if(!m|| !m.ours)return false;
if(qa&&qa.mirror!==undefined)m.mirror= !!qa.mirror;
var R=m.rule||{},fmtW={T20:'T20',T10:'T10',ODI:'ONE-DAY',TEST:'TEST'}[String(m.format)]||upper(m.format);
var sub=fmtW+(R.label?' · '+R.label:'')+(R.overs&& !(R.label&&R.label.indexOf('OVERS')>=0)?' · OVERS '+R.overs:'');
var kit=null,ci=inn();
try{kit=ci?kitOf(ci.bowlingSide):null;}catch(e1){kit=null;}
var mgr=S.mgr||null,presetLabel=null;
if(m.preset&&m.preset!=='custom')presetLabel=fieldWord(m.preset,m.type);



var FCx=TC.FieldControl,my=FCx&&typeof FCx.my==='function'?FCx.my():null;
var withMine=function(saved){
var out=(saved||[]).slice(),M0=TC.ManagerFields;
if(!my|| !M0)return out;
my.sheet({type:m.type==='spin'?'spin':'medium',rule:R,close:false}).forEach(function(x){
if(out.some(function(c){return c.name===x.name||FCx.same({p:c.p},{p:x.raw});}))return;
out.push({id:'dev:'+x.id,name:x.name,p:x.p,line:x.line,dev:true});
});
return out;
};
m.saved=withMine(m.saved);
return FE.open({
title:'SET FIELD',sub:sub,rule:R,type:m.type==='spin'?'spin':'pace',mirror:m.mirror,field:m.field,players:m.players,test:m.test,
name:m.inForce?m.inForce.name:null,savedId:m.inForce?m.inForce.id:null,presetId: !m.inForce?m.preset:null,presetLabel:presetLabel,
presets:m.presets,saved:m.saved,kit:kit,useLabel:'SAVE AND USE',
onSave:function(o){
var r=M.match.saveField(S.mm,{name:o.name,p:o.p},mgr);
if(r&&r.ok&&my){try{my.keep({name:o.name,p:o.p});}catch(eK){}}
if(r&&r.ok&&mgr){try{if(TC.ManagerFlow&&typeof TC.ManagerFlow.dirty==='function')TC.ManagerFlow.dirty();else TC.Manager.save(mgr);}catch(e2){report(e2,'field.save');}}
saveSoon();
return r;
},
reload:function(){var n=null;try{n=M.match.fieldEditor(S.mm);}catch(e3){n=null;}return{saved:withMine(n?n.saved:[])};},
onUse:function(id){var r=M.match.call(S.mm,'field',{custom:id});if(r&&r.error&&r.text)txt(S.el.note,r.text);},
onDelete:function(id){
if(String(id).indexOf('dev:')===0)return my?my.remove(String(id).slice(4)):{error:'x'};
var gone=(m.saved||[]).filter(function(c){return c.id===id;})[0];
var r=M.match.deleteField(S.mm,id,mgr);
if(r&&r.ok&&my&&gone){try{my.drop({name:gone.name,p:gone.p});}catch(eD){}}
if(r&&r.ok&&mgr){try{if(TC.ManagerFlow&&typeof TC.ManagerFlow.dirty==='function')TC.ManagerFlow.dirty();else TC.Manager.save(mgr);}catch(e4){report(e4,'field.delete');}}
return r;
},
onClose:function(){fieldChanged();}
});
}
function toggleTweak(id){
var f=fm(),plan=f.captain&&f.captain.plan;
if(!plan)return;
plan.field=plan.field||{};
var tw=Array.isArray(plan.field.tweak)?plan.field.tweak.slice():[],at=tw.indexOf(id);
if(at>=0)tw.splice(at,1);else{tw.push(id);if(tw.length>2)tw.shift();}
plan.field.tweak=tw;
fieldBuild(true);kick();
renderSheet();
}
function pickBowler(idx){
var M=Mg(),r=null;
try{r=M.match.call(S.mm,'bowler',typeof idx==='number'?idx:Number(idx));}catch(e){r=null;}
var bwWho=null;
try{var bi=inn();bwWho=bi&&bi.bowlers?bi.bowlers[Number(idx)]||null:null;}catch(e2){bwWho=null;}
if(r&&r.error)txt(S.el.note,pronM(r.error==='twice'?'{He} bowled the last over. The laws are firm on this.':r.error==='quota'?'{He} has bowled {his} overs.':'Not now.',bwWho));
fieldBuild(true);kick();
if(S.sheet&&S.sheet.name==='call'){
closeSheet();
if(!S.sheet&&S.lastRun&&S.lastRun.stop==='call')resume(S.lastRun);
}else renderSheet();
paint();
}
function nextIn(idx){var M=Mg();try{M.match.call(S.mm,'next',idx);}catch(e){}renderSheet();}
function declare(){
var M=Mg(),r=null;
try{r=M.match.call(S.mm,'declare','yes');}catch(e){r=null;}
closeSheet();
S.wagInn= -2;wagonRedraw();fieldBuild(false);paint();frame();
if(fm().result)queueModal('result');else if(r&&r.ok)queueModal('innings');
showModalNext();
saveNow();
}
function followOn(enforce){
var M=Mg();
try{M.match.call(S.mm,'followon',enforce?'enforce':'bat');}catch(e){}
fieldBuild(false);paint();frame();renderSheet();saveSoon();
}


function moreSettings(body){

var c3=can3d(),vp=c3?viewPref():'2d',sV=lensApi()?sec(body,'THE VIEW',!c3?'This phone shows the diagram. The 3D view needs a faster phone.':vp==='3d'?'The real game from above, every ball. BATTERY SAVER shows the diagram instead: easier on the battery.':'The diagram: easier on the battery. 3D shows the real game from above, every ball.'):null;
if(sV)sV.appendChild(segOf([{id:'3d',label:'3D'},{id:'2d',label:'BATTERY SAVER'}],vp,'The view',function(v){
if(v==='3d'&& !c3)return;
setViewPref(v);
if(v==='2d'){stop3d();if(S.view==='wagon')S.view='field';S.mir=mirNow();fieldBuild(false);paintBar();paintTickerView();frame();}
else if(S.v3d!=='on'&&S.v3d!=='warming'){S.v3d='off';start3d();}
renderSheet();
}));
var sI=sec(body,'INTERRUPTIONS','When the sim stops to let the assistant say something. THE INNINGS and THE MATCH only stop for the crucial ones.');
sI.appendChild(segOf(INTR.map(function(k){return{id:k,label:INTR_LBL[k]};}),CE().intr,'Interruptions',function(v){CE().intr=v;renderSheet();saveSoon();}));
var sW=sec(body,'STOP ON WICKETS','A sim stops at a wicket, after its highlights, so you can change the plan. With INTERRUPTIONS on CRUCIAL, only in a close finish.');
sW.appendChild(switchRow('Stop on wickets',!!CE().stopW,function(v){CE().stopW=v;saveSoon();}));
var s1=sec(body,'PACE','The quick balls in the top-down view.');
var seg=h('div','seg mmc-seg',{role:'radiogroup','aria-label':'Pace'});
PACES.forEach(function(p){
var on=pace()===p;
seg.appendChild(h('button','seg-btn'+(on?' is-on':''),{type:'button',role:'radio','aria-checked':on?'true':'false',text:p+'×',
on:{click:function(){CE().pace=p;renderSheet();}}}));
});
s1.appendChild(seg);
var s2=sec(body,'WATCH',watch().label+'. '+watch().line+' '+watchTime(watch().id,pace())+' AT '+pace()+'×.');
s2.appendChild(h('button','btn btn-ghost btn-block',{type:'button',text:'CHANGE',on:{click:function(){openSheet('watch',{force:true});}}}));
var s3=sec(body,'LEAVE','Back to the hub. The match is saved and waits on Match Day.');
s3.appendChild(h('button','btn btn-danger btn-block',{type:'button',text:'QUIT TO CAREER',on:{click:function(){closeSheet();openSheet('leave',{modal:true});}}}));
}


function summary(body){
var M=Mg(),info=null;
try{info=M.match.info(S.mm);}catch(e){info=null;}
if(!info)return;
var rows=[];
rows.push(['SCORE',upper(info.batting.short)+' '+info.runs+'/'+info.wickets+' ('+info.overs+(info.oversLimit?' of '+info.oversLimit:'')+' OV)']);
rows.push(['RUN RATE',Number(info.crr||0).toFixed(2)+(info.rrr!==null&&info.rrr!==undefined?' · NEEDED '+Number(info.rrr).toFixed(2):'')]);
if(info.chase)rows.push(['THE CHASE',upper(info.chase)]);
if(info.target)rows.push(['TARGET',String(info.target)]);
if(info.test&&info.test.label)rows.push(['THE DAY',upper(info.test.label)]);
if(info.projected)rows.push(['PROJECTED',info.projected.now+' at this rate · '+info.projected.at.map(function(a){return a.runs+' at '+a.rpo;}).join(' · ')]);
var P=info.partnership;
rows.push(['PARTNERSHIP',P.runs+' ('+P.balls+')'+(P.a?' · '+P.a.name+' '+P.a.runs+' ('+P.a.balls+')':'')+(P.b?' · '+P.b.name+' '+P.b.runs+' ('+P.b.balls+')':'')]);
if(info.lastWicket)rows.push(['LAST WICKET',info.lastWicket.batter+(info.lastWicket.how?' '+info.lastWicket.how:'')+(info.lastWicket.runs!==null?' '+info.lastWicket.runs+' ('+info.lastWicket.balls+')':'')+' · '+info.lastWicket.score+' ('+info.lastWicket.over+')']);
if(info.bowler)rows.push(['BOWLING',info.bowler.name+' '+info.bowler.figures+' · ECON '+info.bowler.econ]);
rows.push(['EXTRAS',String(info.extras|0)]);
(info.innings||[]).forEach(function(x){rows.push([ordinal(x.inningsNo)+' INNINGS',x.team+' '+x.runs+'/'+x.wickets+(x.declared?' DEC':'')+' ('+x.overs+' OV)']);});
if(info.toss)rows.push(['THE TOSS',info.toss]);

var oc=oppCap();
if(oc){
rows.push([oc.name?'THEIR CAPTAIN':'THEIR SIDE',(oc.name?upper(oc.name)+' · ':'')+oc.teamShort]);
rows.push(['THEIR STYLE',oc.style+(oc.coach?' ('+upper(oc.coach)+')':'')+'. '+oc.line]);
}
var dl=h('dl','mmc-sum');
rows.forEach(function(r){dl.appendChild(h('dt',null,{text:r[0]}));dl.appendChild(h('dd','num',{text:r[1]}));});
body.appendChild(dl);
}
function wormView(body,sh){
var f=fm(),m=S.mm,mode=sh.wmode||'worm';
var seg=h('div','seg mmc-seg',{role:'radiogroup','aria-label':'Chart'});

var WP=TC.WinPredictor,wl=null;
try{wl=WP&&typeof WP.series==='function'?WP.series(f):null;}catch(eW){wl=null;}
var modes=[['worm','WORM'],['bars','MANHATTAN']];
if(wl&&wl.pts.length)modes.push(['win','WIN']);
else if(mode==='win')mode='worm';
modes.forEach(function(x){
seg.appendChild(h('button','seg-btn'+(mode===x[0]?' is-on':''),{type:'button',role:'radio','aria-checked':mode===x[0]?'true':'false','data-tl':'chart',text:x[1],
on:{click:function(){sh.wmode=x[0];renderSheet();}}}));
});
body.appendChild(seg);
var wrap=h('div','mmc-chart'),cv=h('canvas','mmc-chart-cv',{role:'img','aria-label':mode==='worm'?'The worm: runs over by over':mode==='win'?'The chance of winning, over by over':'The Manhattan: runs in each over'});
wrap.appendChild(cv);
var legend=h('div','mmc-legend');
body.appendChild(wrap);
body.appendChild(legend);
var series=[];
f.innings.forEach(function(I,ix){
if(!I)return;
var w=(m.centre.worm[String(ix)]||[]).slice();

var ovNow=Math.ceil(I.balls/6);
if(ovNow>0&&(!w[ovNow-1]||w.length<ovNow))w[ovNow-1]=[I.runs,I.wickets];
series.push({ix:ix,team:upper(f.teams[I.battingSide].short||''),w:w,side:I.battingSide});
});
series.forEach(function(s,k){
var col=k%2===0?COL.cyan:COL.lime;
legend.appendChild(h('span','mmc-leg',null,[h('i',null,{style:'background:'+col}),h('span',null,{text:s.team+(f.innings.length>2?' '+ordinal(s.ix+1):'')})]));
});
if(mode==='win'){
while(legend.firstChild)legend.removeChild(legend.firstChild);
wl.teams.forEach(function(t,k){legend.appendChild(h('span','mmc-leg',null,[h('i',null,{style:'background:'+(k?COL.lime:COL.cyan)}),h('span',null,{text:t})]));});
series=[{win:wl,w:[]}];
body.appendChild(h('p','mmc-win-why',{text:WP.WHY||''}));
}
root.requestAnimationFrame(function(){drawChart(cv,series,mode);});
}

function rgba(hex,a){
var x=String(hex).replace('#','');
if(x.length===3)x=x.charAt(0)+x.charAt(0)+x.charAt(1)+x.charAt(1)+x.charAt(2)+x.charAt(2);
var n=parseInt(x,16);
return'rgba('+((n>>16)&255)+', '+((n>>8)&255)+', '+(n&255)+', '+a+')';
}



function drawWin(c,w,hh,S2){
if(!S2|| !S2.pts|| !S2.pts.length)return;
var L=30,B=32,Tt=10,Rr=10,pw=w-L-Rr,ph=hh-B-Tt,span=Math.max(2,S2.overs*2);
var X=function(x){return L+pw*x/span;},Y=function(p){return Tt+ph-ph*p;},mid=Y(0.5);
c.lineWidth=1;
c.fillStyle='rgba(244, 236, 216, 0.6)';c.font='700 10px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';c.textAlign='right';c.textBaseline='middle';
[0,0.25,0.5,0.75,1].forEach(function(p){
var y=Math.round(Y(p))+0.5;
c.strokeStyle=p===0.5?'rgba(244, 236, 216, 0.34)':'rgba(244, 236, 216, 0.08)';
c.beginPath();c.moveTo(L,y);c.lineTo(L+pw,y);c.stroke();
if(p===0||p===0.5||p===1)c.fillText(String(Math.round(p*100)),L-5,y);
});

c.textAlign='center';c.textBaseline='top';
var ov=S2.overs,ostep=ov>40?10:ov>12?5:2;
for(var k=0;k<2;k++)for(var o=ostep;o<ov;o+=ostep){
var ox=Math.round(X(k*ov+o))+0.5;
c.strokeStyle='rgba(244, 236, 216, 0.05)';c.beginPath();c.moveTo(ox,Tt);c.lineTo(ox,Tt+ph);c.stroke();
c.fillText(String(o),ox,Tt+ph+5);
}
var bx=Math.round(X(ov))+0.5;
c.strokeStyle='rgba(244, 236, 216, 0.4)';
if(c.setLineDash)c.setLineDash([3,3]);
c.beginPath();c.moveTo(bx,Tt);c.lineTo(bx,Tt+ph);c.stroke();
if(c.setLineDash)c.setLineDash([]);


c.font='800 10.5px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';c.fillStyle='rgba(244, 236, 216, 0.82)';
c.fillText('1ST INNINGS',X(ov/2),Tt+ph+18);
c.fillText('THE CHASE',X(ov*1.5),Tt+ph+18);
c.font='700 10px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';c.fillStyle='rgba(244, 236, 216, 0.6)';

if(S2.turn&&isFinite(S2.turn.x0)&&isFinite(S2.turn.x1)){
c.fillStyle='rgba(242, 194, 48, 0.16)';c.fillRect(X(S2.turn.x0),Tt,Math.max(2,X(S2.turn.x1)-X(S2.turn.x0)),ph);
}
var pts=S2.pts.map(function(q){return[X(q.x),Y(clamp(q.p,0,1)),!!q.w];});

[[COL.cyan,Tt,mid-Tt],[COL.lime,mid,Tt+ph-mid]].forEach(function(z){
c.save();c.beginPath();c.rect(L,z[1],pw,z[2]);c.clip();
c.fillStyle=rgba(z[0],0.3);c.beginPath();c.moveTo(pts[0][0],mid);
pts.forEach(function(q){c.lineTo(q[0],q[1]);});
c.lineTo(pts[pts.length-1][0],mid);c.closePath();c.fill();
c.restore();
});
c.lineJoin='round';c.lineCap='round';
var path=function(){c.beginPath();pts.forEach(function(q,i){if(i)c.lineTo(q[0],q[1]);else c.moveTo(q[0],q[1]);});c.stroke();};
c.strokeStyle='rgba(14, 18, 16, 0.55)';c.lineWidth=5;path();
c.strokeStyle=COL.cream;c.lineWidth=2.2;path();
var wkDots=pts.filter(function(q){return q[2];});
var e=pts[pts.length-1],ec=e[1]<=mid?COL.cyan:COL.lime;
wkDots.forEach(function(q){wkMark(c,q[0],q[1],3.4);});
c.fillStyle=COL.ink;c.beginPath();c.arc(e[0],e[1],5,0,Math.PI*2);c.fill();
c.fillStyle=ec;c.beginPath();c.arc(e[0],e[1],3.4,0,Math.PI*2);c.fill();

c.font='800 11px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';c.textAlign='left';
c.textBaseline='top';c.fillStyle=COL.cyan;c.fillText(String(S2.teams[0]||''),L+5,Tt+3);
c.textBaseline='bottom';c.fillStyle=COL.lime;c.fillText(String(S2.teams[1]||''),L+5,Tt+ph-3);
}


function wkMark(c,x,y,rad){
var cb=false;
try{cb= !!(root.document&&root.document.documentElement.classList.contains('tc-cb'));}catch(e){cb=false;}
var dia=function(r){c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath();c.fill();};
c.fillStyle=COL.ink;dia(rad+2.2);
c.fillStyle=cb?'#D55E00':COL.red;dia(rad+0.4);
}



function drawChart(cv,series,mode){
var w=cv.clientWidth||280,hh=cv.clientHeight||180,d=clamp(root.devicePixelRatio||1,1,2);
cv.width=Math.round(w*d);cv.height=Math.round(hh*d);
var c=cv.getContext('2d');
c.setTransform(d,0,0,d,0,0);
var bg=c.createLinearGradient(0,0,0,hh);
bg.addColorStop(0,'#12244A');bg.addColorStop(1,COL.deep);
c.fillStyle=bg;c.fillRect(0,0,w,hh);
if(mode==='win'){drawWin(c,w,hh,series[0]&&series[0].win);return;}
var maxO=1,maxR=10;
series.forEach(function(s){
maxO=Math.max(maxO,s.w.length);
s.w.forEach(function(p,i){if(!p)return;var r=mode==='worm'?p[0]:p[0]-(i>0&&s.w[i-1]?s.w[i-1][0]:0);maxR=Math.max(maxR,r);});
});
var L=30,B=20,Tt=10,Rr=10,pw=w-L-Rr,ph=hh-B-Tt;
c.lineWidth=1;
c.fillStyle='rgba(244, 236, 216, 0.6)';c.font='700 10px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';c.textAlign='right';c.textBaseline='middle';
var step=maxR>300?100:maxR>120?50:maxR>40?20:maxR>16?5:2;
for(var r=0;r<=maxR;r+=step){
var y=Math.round(Tt+ph-ph*r/maxR)+0.5;
c.strokeStyle=r?'rgba(244, 236, 216, 0.08)':'rgba(244, 236, 216, 0.3)';
c.beginPath();c.moveTo(L,y);c.lineTo(L+pw,y);c.stroke();c.fillText(String(r),L-5,y);
}
c.textAlign='center';c.textBaseline='top';
var ostep=maxO>100?20:maxO>40?10:maxO>12?5:1;
for(var o=ostep;o<=maxO;o+=ostep){
var ox=Math.round(L+pw*o/maxO)+0.5;
c.strokeStyle='rgba(244, 236, 216, 0.05)';c.beginPath();c.moveTo(ox,Tt);c.lineTo(ox,Tt+ph);c.stroke();
c.fillText(String(o),ox,Tt+ph+5);
}
var ball=function(x,y,rad){wkMark(c,x,y,rad);};
series.forEach(function(s,k){
var col=k%2===0?COL.cyan:COL.lime;
if(mode==='worm'){
var pts=[[L,Tt+ph]],lastW=0,wk=[];
s.w.forEach(function(p,i){
if(!p)return;
var x=L+pw*(i+1)/maxO,y=Tt+ph-ph*p[0]/maxR;
pts.push([x,y]);
if(p[1]>lastW)wk.push([x,y]);
lastW=p[1];
});
if(pts.length<2)return;

if(k===0){
var g=c.createLinearGradient(0,Tt,0,Tt+ph);
g.addColorStop(0,rgba(col,0.26));g.addColorStop(1,rgba(col,0));
c.fillStyle=g;c.beginPath();c.moveTo(pts[0][0],Tt+ph);
pts.forEach(function(q){c.lineTo(q[0],q[1]);});
c.lineTo(pts[pts.length-1][0],Tt+ph);c.closePath();c.fill();
}
c.lineJoin='round';c.lineCap='round';
c.strokeStyle=rgba(col,0.2);c.lineWidth=6;c.beginPath();
pts.forEach(function(q,i){if(i)c.lineTo(q[0],q[1]);else c.moveTo(q[0],q[1]);});
c.stroke();
c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();
pts.forEach(function(q,i){if(i)c.lineTo(q[0],q[1]);else c.moveTo(q[0],q[1]);});
c.stroke();
wk.forEach(function(q){ball(q[0],q[1],3.2);});
var e=pts[pts.length-1];
c.fillStyle=COL.ink;c.beginPath();c.arc(e[0],e[1],5,0,Math.PI*2);c.fill();
c.fillStyle=col;c.beginPath();c.arc(e[0],e[1],3.4,0,Math.PI*2);c.fill();
}else{
var bw=pw/maxO/Math.max(1,series.length),prev=0,prevW=0;
s.w.forEach(function(p,i){
if(!p)return;
var runs=p[0]-prev;prev=p[0];
var x=L+pw*i/maxO+bw*k,hgt=ph*runs/maxR,top=Tt+ph-hgt,bwi=Math.max(1,bw-(bw>6?2:1));
if(hgt>0){
var g2=c.createLinearGradient(0,top,0,Tt+ph);
g2.addColorStop(0,col);g2.addColorStop(1,rgba(col,0.45));
c.fillStyle=g2;c.fillRect(x+0.5,top,bwi,hgt);
c.fillStyle='rgba(255, 255, 255, 0.5)';c.fillRect(x+0.5,top,bwi,Math.min(2,hgt));
}
if(p[1]>prevW)ball(x+0.5+bwi/2,top-6,2.8);
prevW=p[1];
});
}
});
}

function impTag(r){var t=r&&r.sub?'IMPACT':r&&r.desig==='bat'?'DESIGNATED':'';return t?h('small','mmc-imp-tag',{text:t}):null;}
function scorecard(body,sh){
var M=Mg(),sc=null;
try{sc=M.match.scorecard(S.mm);}catch(e){sc=null;}
if(!sc|| !sc.innings|| !sc.innings.length){body.appendChild(h('p','mmc-sec-note',{text:'Nothing on the card yet. The first ball is on its way.'}));return;}
var n=sc.innings.length,cur=clamp(sh.inn===undefined?n-1:sh.inn,0,n-1);
if(n>1){
var seg=h('div','seg mmc-seg mmc-innseg',{role:'tablist','aria-label':'Innings'});
sc.innings.forEach(function(I,k){
seg.appendChild(h('button','seg-btn'+(k===cur?' is-on':''),{type:'button',role:'tab','aria-selected':k===cur?'true':'false',
text:upper(I.team&&(I.team.short||I.team.name)||'')+(n>2?' '+(k<2?'1':'2'):''),
on:{click:function(){sh.inn=k;renderSheet();}}}));
});
body.appendChild(seg);
}
var I=sc.innings[cur];
body.appendChild(h('div','mmc-sc-tot num',{text:upper(I.team?I.team.name:'')+' '+(I.total?I.total.text:'')+(I.declared?' DEC':'')}));
var t=h('div','mmc-sct mmc-sct--bat',{role:'table','aria-label':'Batting'});
t.appendChild(h('div','mmc-sr mmc-sr--h',{role:'row'},['BATTER','R','B','4s','6s','SR'].map(function(x,k){return h('span',k?'num':null,{role:'columnheader',text:x});})));
(I.batting||[]).forEach(function(b){
var nm=h('span','mmc-sb',{role:'cell'},[nameBtn(b.short||b.name,b.id,(b.atCrease?'*':'')),impTag(b),h('span','mmc-how',{text:b.notOut?(b.atCrease?'not out':'not out'):str(b.how)})]);
t.appendChild(h('div','mmc-sr'+(b.atCrease?' is-in':''),{role:'row'},[nm,h('span','num mmc-r',{role:'cell',text:String(b.runs)}),h('span','num',{role:'cell',text:String(b.balls)}),
h('span','num',{role:'cell',text:String(b.fours|0)}),h('span','num',{role:'cell',text:String(b.sixes|0)}),
h('span','num',{role:'cell',text:b.balls?String(Math.round(b.sr)):'-'})]));
});
body.appendChild(t);
var ex=I.extras||{};
body.appendChild(h('p','mmc-sc-x num',{text:'EXTRAS '+(ex.total|0)+'  (b '+(ex.byes|0)+', lb '+(ex.legbyes|0)+', w '+(ex.wides|0)+', nb '+(ex.noballs|0)+(ex.pen?', pen '+(ex.pen|0):'')+')'}));
if(I.didNotBat&&I.didNotBat.length){
var dnb=h('p','mmc-sc-x');
dnb.appendChild(doc.createTextNode('YET TO BAT  '));
I.didNotBat.forEach(function(p,k){if(k)dnb.appendChild(doc.createTextNode(', '));dnb.appendChild(nameEl('span',null,upper(p.short||p.name)));});
body.appendChild(dnb);
}
if(I.fow&&I.fow.length)body.appendChild(h('p','mmc-sc-x num',{text:'FALL  '+I.fow.map(function(w){return w.runs+'-'+w.wicket+' ('+w.batter+', '+w.over+')';}).join(' · ')}));

(sc.impact||[]).concat(sc.desig||[]).forEach(function(e){if(e.side===I.battingSide)body.appendChild(h('p','mmc-sc-x mmc-sc-imp',{text:e.text}));});
var tb=h('div','mmc-sct mmc-sct--bowl',{role:'table','aria-label':'Bowling'});
tb.appendChild(h('div','mmc-sr mmc-sr--h',{role:'row'},['BOWLER','O','M','R','W','ECON'].map(function(x,k){return h('span',k?'num':null,{role:'columnheader',text:x});})));
(I.bowling||[]).forEach(function(w){
tb.appendChild(h('div','mmc-sr',{role:'row'},[h('span','mmc-sb',{role:'cell'},[nameBtn(w.short||w.name,w.id,''),impTag(w)]),h('span','num',{role:'cell',text:str(w.overs)}),
h('span','num',{role:'cell',text:String(w.maidens|0)}),h('span','num',{role:'cell',text:String(w.runs|0)}),
h('span','num mmc-r',{role:'cell',text:String(w.wickets|0)}),h('span','num',{role:'cell',text:Number(w.econ||0).toFixed(1)})]));
});
body.appendChild(tb);
}
function nameBtn(name,id,mark){
var o=S.o||{},label=upper(name)+(mark||'');
if(typeof o.onPlayerCard==='function'&&id){
return h('button','tc-name mmc-nb',{type:'button',text:nbsp(label),on:{click:function(){try{o.onPlayerCard(id);}catch(e){report(e,'onPlayerCard');}}}});
}

if(TC.NameCard&&name)return TC.NameCard.btn({id:id,name:name},nameEl('span','mmc-nb',label),'mmc-nbw');
return nameEl('span','mmc-nb',label);
}
function commentary(body,n){
var log=(S.mm.log||[]).slice(-n).reverse(),wm={},F=Feel();
(S.mm.centre.whys||[]).forEach(function(w){if(Array.isArray(w))wm[w[0]+':'+w[1]]=w[2];});
if(!log.length){body.appendChild(h('p','mmc-sec-note',{text:'No commentary yet.'}));return;}
var ul=h('ol','mmc-comm');
log.forEach(function(e){
var cls=e.wicket?' is-w':e.boundary===6?' is-6':e.boundary===4?' is-4':'';
var li=h('li','mmc-ci'+cls);
li.appendChild(h('span','mmc-ci-b num',{text:e.ball}));
var t=h('span','mmc-ci-t');
t.appendChild(doc.createTextNode(upper(e.bowler)+' to '+upper(e.batter)+': '));
t.appendChild(h('b',null,{text:e.wicket?'OUT'+(e.wicket.text?', '+e.wicket.text:''):e.text}));

var km=F?F.kmh(e):null,cl=e.commentary||(F?F.commentLine(e,{format:fm()?fm().format:null}):'');
if(km)t.appendChild(h('span','mmc-ci-k num',{text:' · '+km+'\u00a0KM/H'}));
if(cl)t.appendChild(h('span','mmc-ci-c',{text:' '+cl}));
var wl=wm[(e.inn|0)+':'+e.ball];
if(wl)t.appendChild(h('span','mmc-ci-why',{text:wl}));
li.appendChild(t);
ul.appendChild(li);
});
body.appendChild(ul);
}


function queueModal(kind){if(S.modalQ.indexOf(kind)<0)S.modalQ.push(kind);}
function showModalNext(){
if(S.sheet||S.run|| !S.modalQ.length|| !S.open)return;
var k=S.modalQ.shift();
if(k==='call'&&(!live()||oursBat())){showModalNext();return;}
openSheet(k,{modal:true});
}
function modalInnings(body){
var f=fm(),I=null,k;
txt(S.el.pTitle,'INNINGS BREAK');
for(k=f.innings.length-1;k>=0;k--)if(f.innings[k]&&(f.innings[k].status!=='in_progress'||k<f.current)){I=f.innings[k];break;}
var M=Mg(),sc=null;
try{sc=M.match.scorecard(S.mm);}catch(e){sc=null;}
var sci=sc&&I?sc.innings[I.inningsNo]:null;
if(I)body.appendChild(h('p','mmc-big num',{text:upper(teamOf(I.battingSide).name||'')+' '+I.runs+(I.wickets>=10?'':'/'+I.wickets)+(I.wickets>=10?' ALL OUT':I.declared?' DEC':'')+' · '+oversOf(I.balls)+' OV'}));
if(sci){
var bats=(sci.batting||[]).slice().sort(function(a,b){return b.runs-a.runs;}).slice(0,3);
var bowls=(sci.bowling||[]).slice().sort(function(a,b){return b.wickets-a.wickets||a.runs-b.runs;}).slice(0,2);
var s1=sec(body,'TOP SCORERS',null);
bats.forEach(function(b){s1.appendChild(h('div','mmc-kv',null,[nameEl('span','mmc-kv-k',upper(b.short||b.name)),h('span','mmc-kv-v num',{text:b.runs+(b.notOut?'*':'')+' ('+b.balls+')'})]));});
var s2=sec(body,'BEST BOWLING',null);
bowls.forEach(function(w){s2.appendChild(h('div','mmc-kv',null,[nameEl('span','mmc-kv-k',upper(w.short||w.name)),h('span','mmc-kv-v num',{text:w.wickets+'/'+w.runs+' ('+w.overs+')'})]));});
}
var cur=inn(),words=cur?chaseWords(cur):null,who=cur?upper(teamOf(cur.battingSide).name||''):'';
if(cur&& !f.result){
var line=cur.target?who+' NEED '+Math.max(0,cur.target-cur.runs)+' TO WIN'+(isFinite(cur.oversLimit)?' · '+(cur.oversLimit*6-cur.balls)+(cur.oversLimit*6-cur.balls===1?' BALL':' BALLS'):''):
who+' BAT NEXT'+(words&& !/NEED/.test(words)?' · '+upper(words):'');
body.appendChild(h('p','mmc-big-note',{text:line+'.'}));
}
impactBreakAsk(body);
var g=h('div','mmc-tos');
g.appendChild(h('button','btn btn-primary mmc-to',{type:'button',text:'CONTINUE',on:{click:function(){closeSheet(true);}}}));
body.appendChild(g);
saveNow();
}




var IMP_ROLE={batter:'BATTER',keeper:'KEEPER',pace:'PACE',spin:'SPIN',allrounder_pace:'ALL-ROUNDER',allrounder_spin:'ALL-ROUNDER'};
function impW(){var f=fm(),F=FMx();try{return f&&f.impact&&F.impactWindow?F.impactWindow(f,S.mm.side):null;}catch(e){return null;}}
function impUsedLine(){
var f=fm(),e=f&&f.impact?f.impact.used[S.mm.side]:null;
return e?upper((e.inShort||e.inName)+' IN FOR '+(e.outShort||e.outName)):'';
}
function impactRow(body){
var f=fm();
if(!f|| !f.impact)return;
var w=impW()||{ok:false,reason:''},used=impUsedLine();
var s1=sec(body,'IMPACT PLAYER',used?'USED · '+used+'.':w.ok?'One a side. The player who goes takes no further part.':str(w.reason)+'.');
var b=h('button','btn '+(w.ok?'btn-secondary':'btn-ghost')+' btn-block mmc-imp-btn',{type:'button','data-fid':'mmc-impact',text:used?'USED':w.ok?'IMPACT PLAYER':upper(w.reason||'NOT NOW'),
on:{click:function(){if(w.ok&& !used)openSheet('impact',{back:function(){raf(function(){openSheet('more');});}});}}});
if(!w.ok||used){b.disabled=true;attr(b,'aria-disabled','true');}
s1.appendChild(b);
}

function impDone(f,id){
var bat=null,ov=0;
(f.innings||[]).forEach(function(I){
if(!I)return;
(I.batters||[]).forEach(function(b){if(b.player&&String(b.player.id)===String(id)&&(b.balls||b.out))bat=(bat||0)+(b.runs|0);});
(I.bowlers||[]).forEach(function(w){if(w.player&&String(w.player.id)===String(id))ov+=w.balls|0;});
});
var bits=[];
if(bat!==null)bits.push('BATTED '+bat);
if(ov)bits.push('BOWLED '+oversOf(ov)+(ov===6?' OVER':' OVERS'));
return bits.length?bits.join(' · '):'NOT YET IN';
}


function impBowlDone(f,I,pl){
var IR=TC.ImpactRule,r=IR?IR.rowOf(pl,{host:f.impact&&f.impact.host}):null;
if(!r|| !r.bowls)return'DOES NOT BOWL';
var b=0,max=f.overs?Math.max(1,Math.round(f.overs/5)):0;
((I&&I.bowlers)||[]).forEach(function(w){if(w.player&&String(w.player.id)===String(pl.id))b+=w.balls|0;});
var left=max?Math.max(0,max-Math.ceil(b/6)):0;
return'BOWL '+Math.round(r.bowl)+(max?' · '+left+(left===1?' OVER LEFT':' OVERS LEFT'):'');
}
function impactSheet(sh,body){
var f=fm(),F=FMx(),side=S.mm.side,d=sh.data||(sh.data={});
txt(S.el.pTitle,'IMPACT PLAYER');
if(!f|| !f.impact)return;
var w=impW()||{ok:false};
if(!w.ok){body.appendChild(h('p','mmc-sec-note',{text:str(w.reason)+'.'}));return;}
if(!d.picked){
d.picked=true;
var sg=null;
try{sg=F.impactSuggest(f,side);}catch(e){sg=null;}
d.inId=sg?sg.inId:null;d.outId=sg?sg.outId:null;
}
var i=inn(),bowlNext= !i||i.status!=='in_progress'?false:i.bowlingSide===side&& !i.balls;
var row=function(pl,on,sub,ok,why,fn){
var b=h('button','mmc-opt mmc-opt--row'+(on?' is-on':'')+(ok?'':' is-off'),{type:'button',role:'radio','aria-checked':on?'true':'false',on:{click:function(){if(ok)fn();}}},
[nameEl('span','mmc-opt-t',upper(pl.short||pl.name)),h('span','mmc-opt-s',{text:ok?sub:sub+' · '+why})]);
if(!ok)attr(b,'aria-disabled','true');
return b;
};

var inRow=null;
(f.impact.bench[side]||[]).forEach(function(pl){if(String(pl.id)===String(d.inId))inRow=TC.ImpactRule.rowOf(pl,{host:f.impact.host});});
var sIn=sec(body,'IN',bowlNext&&(!inRow||inRow.bowls)?'He bowls a full four overs.':'He bats in the place his batting earns.');
var lIn=h('div','mmc-opts',{role:'radiogroup','aria-label':'In'});
var IR=TC.ImpactRule;
(f.impact.bench[side]||[]).forEach(function(pl){
var r=IR.rowOf(pl,{host:f.impact.host}),lg=d.outId?F.impactLegal(f,side,pl.id,d.outId):{ok:true};
var sub=(IMP_ROLE[pl.role]||'BATTER')+(r.keeper?' · KEEPER':'')+(r.os?' · OVERSEAS':'')+' · BAT '+Math.round(r.bat)+(r.bowls?' · BOWL '+Math.round(r.bowl):'');
lIn.appendChild(row(pl,String(d.inId)===String(pl.id),sub,lg.ok|| !d.outId,lg.reason,function(){d.inId=pl.id;renderSheet();}));
});
sIn.appendChild(lIn);
var sOut=sec(body,'OUT','He takes no further part.');
var lOut=h('div','mmc-opts',{role:'radiogroup','aria-label':'Out'});
(f.teams[side].players||[]).forEach(function(pl){
var lg=d.inId?F.impactLegal(f,side,d.inId,pl.id):{ok:true};
lOut.appendChild(row(pl,String(d.outId)===String(pl.id),bowlNext?impBowlDone(f,i,pl):impDone(f,pl.id),lg.ok,lg.reason,function(){d.outId=pl.id;renderSheet();}));
});
sOut.appendChild(lOut);
var lg2=d.inId&&d.outId?F.impactLegal(f,side,d.inId,d.outId):{ok:false,reason:'PICK ONE IN AND ONE OUT'};
var nm=function(id,list){var o=null;list.forEach(function(pl){if(String(pl.id)===String(id))o=pl;});return o?upper(o.short||o.name):'';};
var g=h('div','mmc-tos');
var go=h('button','btn btn-primary mmc-to',{type:'button','data-fid':'mmc-impact-go',text:lg2.ok?nm(d.inId,f.impact.bench[side]||[])+' IN FOR '+nm(d.outId,f.teams[side].players):upper(lg2.reason||''),
on:{click:function(){
if(!lg2.ok)return;
var e=null;
try{e=F.impactApply(f,side,d.inId,d.outId,'manager');}catch(e2){report(e2,'impact.apply');}
if(!e)return;
S.needSync=true;
saveNow();
closeSheet(true);
}}});
if(!lg2.ok){go.disabled=true;attr(go,'aria-disabled','true');}
g.appendChild(go);
body.appendChild(g);
}

function impactBreakAsk(body){
var f=fm(),w=impW(),used=f&&f.impact?impUsedLine():'';

if(used){sec(body,'IMPACT PLAYER',used+'.');return;}
if(!f|| !f.impact|| !w|| !w.ok)return;
var F=FMx(),sg=null,side=S.mm.side,i=inn();
try{sg=F.impactSuggest(f,side);}catch(e){sg=null;}
var nameOfId=function(id,list){var o=null;(list||[]).forEach(function(pl){if(String(pl.id)===String(id))o=pl;});return o?upper(o.short||o.name):'';};

var sgIn=null;
if(sg)(f.impact.bench[side]||[]).forEach(function(pl){if(String(pl.id)===String(sg.inId))sgIn=TC.ImpactRule.rowOf(pl,{host:f.impact.host});});
var s1=sec(body,'THE BENCH · USE THE IMPACT PLAYER?',sg?'ASSISTANT: '+nameOfId(sg.inId,f.impact.bench[side])+' FOR '+nameOfId(sg.outId,f.teams[side].players)+(i&&i.bowlingSide===side&&sgIn&&sgIn.bowls?' GIVES YOU A FRESH FOUR OVERS.':' GIVES YOU ONE MORE BATTER.'):'One a side, before the 14th over. The player who goes takes no further part.');
s1.appendChild(h('button','btn btn-secondary btn-block mmc-imp-btn',{type:'button','data-fid':'mmc-impact-ask',text:'CHOOSE THE IMPACT PLAYER',
on:{click:function(){openSheet('impact',{force:true,back:function(){raf(function(){if(!S.sheet)openSheet('innings',{modal:true});});}});}}}));
}
function modalResult(body){
var f=fm(),r=f.result||{},P=f.potm;
txt(S.el.pTitle,'THE RESULT');
body.appendChild(h('p','mmc-big',{text:upper(r.text||'MATCH OVER')}));
var dl=derbyResultLine();
if(dl)body.appendChild(h('p','mmc-big-note mmc-dby',{text:dl}));
(f.innings||[]).forEach(function(I){
if(!I)return;
body.appendChild(h('div','mmc-kv',null,[h('span','mmc-kv-k',{text:upper(teamOf(I.battingSide).name||'')}),h('span','mmc-kv-v num',{text:I.runs+'/'+I.wickets+(I.declared?' DEC':'')+' ('+oversOf(I.balls)+')'})]));
});
if(P){
var s=sec(body,'PLAYER OF THE MATCH',null);
s.appendChild(h('div','mmc-kv',null,[nameEl('span','mmc-kv-k',upper(P.short||P.name)),h('span','mmc-kv-v num',{text:str(P.line)})]));
}
var g=h('div','mmc-tos');
g.appendChild(h('button','btn btn-primary mmc-to',{type:'button',text:S.o&&typeof S.o.onEnd==='function'?'TO THE REPORT':'DONE',on:{click:function(){end();}}}));
body.appendChild(g);

if(S.o&&typeof S.o.onResult==='function'){try{S.o.onResult(S.mm);}catch(eR){report(eR,'onResult');}}
saveNow();
}
function modalCall(body){
var M=Mg(),call=null,f=fm(),i=inn();
txt(S.el.pTitle,'THE CAPTAIN\u2019S CALL');
try{call=M.match.calls(S.mm,'bowler');}catch(e){call=null;}
var ovN=i?Math.floor(i.balls/6)+1:0;
body.appendChild(h('p','mmc-big-note',{text:'Who bowls the '+ordinal(ovN).toLowerCase()+' over?'}));
var list=h('div','mmc-opts');
if(call&&call.options){
call.options.forEach(function(o){
var on=String(o.id)===String(i.bowlerIdx);
list.appendChild(h('button','mmc-opt mmc-opt--row'+(on?' is-on':''),{type:'button',on:{click:function(){callPick(o.id);}}},
[nameEl('span','mmc-opt-t',upper(o.label||'')),h('span','mmc-opt-s',{text:str(o.sub)+(on?' · THE CAPTAIN\u2019S PICK':'')})]));
});
}
body.appendChild(list);
var g=h('div','mmc-tos');
g.appendChild(h('button','btn btn-secondary mmc-to',{type:'button',text:'KEEP THE CAPTAIN\u2019S PICK',on:{click:function(){callPick(null);}}}));
body.appendChild(g);
void f;
}
function callPick(id){
if(id!==null&&id!==undefined){pickBowler(id);return;}
if(S.sheet&&S.sheet.name==='call'){S.sheet=null;S.el.sheet.classList.remove('is-in');S.el.sheet.hidden=true;paint();showModalNext();}

if(!S.sheet&&S.lastRun&&S.lastRun.stop==='call')resume(S.lastRun);
}











function playTheMatch(){
if(!playVsTeam('both')&&S.open&&S.el)noteCard('NOT NOW','The 3D match would not start. The centre has it, every ball still played.');
}

function noteCard(stamp,line){
var E=S.el;
if(!E||S.reel)return;
hideBanner();
clear(E.card);
E.card.className='mmc-card mmc-card--intr mmc-card--note';
E.card.appendChild(h('span','mmc-cs',{text:stamp}));
E.card.appendChild(h('span','mmc-cl mmc-cl--assist',{text:line}));
E.cardGo=null;
E.card.hidden=false;
S.card={kind:'note'};
S.cardT=0;
placeCard();
kick();
}


function derbyNote(){
var d=S.mm&&S.mm.derby;
if(!d|| !d.name)return false;
noteCard(upper(d.name),str(d.line||'A derby. Nobody here has come for the cricket.'));
return true;
}

function derbyResultLine(){
var d=S.mm&&S.mm.derby,f=fm(),r=f&&f.result;
if(!d|| !d.name|| !r)return null;
var won=r.winner===S.mm.side,lost= !!r.winner&& !won;
return upper(d.name)+(won?' IS OURS.':lost?' GOES TO '+upper(d.oppS||d.opp||'THEM')+'.':': HONOURS EVEN.');
}
function playVsTeam(mode){
var M=Mg(),G=TC.Game;
if(!M|| !canPlay()|| !live()||S.run)return false;
stopReplay(false);
hideBanner();
var ho=null;
try{ho=M.match.handOver(S.mm,mode);}catch(e){ho=null;}
if(!ho||ho.error)return false;
saveNow();
stop3d();
var mm=S.mm,layer=S.el.layer,done=false;



S.hid=true;
if(S.raf){caf(S.raf);S.raf=0;}
layer.hidden=true;
S.el.scr.classList.remove('is-in');
if(typeof S.h5Un==='function'){try{S.h5Un();}catch(e0){}}
var unBall=S.h5Un=typeof M.match.on==='function'?M.match.on(mm,'ball',function(ev,ball){
if(ev&&ball&&S.mm===mm){try{bookBall(ball,ev,{mir:mirOfId(ev.batterId),inn:ev.inn});}catch(e){report(e,'book');}}
}):null;
var back=function(f,o){
if(done)return;
done=true;
if(typeof unBall==='function'){try{unBall();}catch(e){}}
if(S.h5Un===unBall)S.h5Un=null;
settlePending(mm);
try{M.match.handBack(mm);}catch(e){report(e,'handBack');}
if(S.mm!==mm|| !S.open)return;
S.aInts=[];
S.hid=false;
layer.hidden=false;
snapIn();
S.el.scr.classList.add('is-in');
if(S.relayDue){S.relayDue=false;relayout(false);}
S.wagInn= -2;wagonRedraw();S.mir=mirNow();fieldBuild(false);paint();frame();
saveNow();
if(want3d()&& !fm().result)start3d();
if(fm().result){queueModal('result');showModalNext();}
else if(o&&o.simToEnd)press('match');
else noteCard('MANAGING','The sim has it again. PLAY THE MATCH takes it back.');
};
var ok=false;
try{
ok= !!G.playManagerMatch({fm:ho.fm,mm:mm,side:ho.side,human:ho.human,labels:ho.labels,
plan:function(){return M.match.plan(mm);},
apply:function(f,b){return M.match.apply(mm,b);},
writeAhead:function(f,pend){mm.centre.hpend=pend;saveNow();},
onBall:function(e){
var k=e&&e.kind;
if(k==='pending'){mm.centre.hpend=e.pending;saveNow();return;}
if(k==='planned'){mm.centre.pend=e.pend;saveNow();return;}
delete mm.centre.hpend;delete mm.centre.pend;
if(k==='ball'&&e.human&&e.ev){try{bookBall(e.ball||{},e.ev,{mir:mirOfId(e.ev.batterId),inn:e.ev.inn});}catch(x){report(x,'book');}}
saveSoon();
},
onHandBack:back,onEnd:back});
}catch(e2){report(e2,'playManagerMatch');ok=false;}
if(!ok)back();
return ok;
}














var INTR=['all','key','crucial','off'];
var INTR_LBL={all:'ALL',key:'KEY',crucial:'CRUCIAL',off:'OFF'};
var PMF=[{id:'bowler',label:'BOWLER'},{id:'over',label:'OVER'},{id:'batter',label:'BATTER'},{id:'all',label:'ALL'}];
var LEN_Z=[['YORKER',8.26,9.56],['FULL',6.06,8.26],['GOOD',3.06,6.06],['SHORT',0.56,3.06]];


function slotOf(innK,id){
var ids=S.mm.centre.ids[innK]||(S.mm.centre.ids[innK]=[]);
var k=ids.indexOf(id);
if(k<0){ids.push(id);k=ids.length-1;}
return k;
}
function codeOf(br,ev){
return(ev&&ev.wicket?64:0)+(br.boundary===6?32:br.boundary===4?16:0)+(br.extrasType||br.byes?128:0)+clamp(br.runs|0,0,15);
}

function pitchAdd(planned,ev,pre){
var tr=planned.traj,d=planned.delivery,b=tr&&tr.bounce?tr.bounce:d&&isFinite(d.lineX)&&isFinite(d.bounceZ)?{x:d.lineX,z:d.bounceZ}:null;
if(!b|| !isFinite(b.x)|| !isFinite(b.z))return;
var innK=String(ev.inn),list=S.mm.centre.pm[innK]||(S.mm.centre.pm[innK]=[]);
var x=pre.mir? -b.x:b.x;
list.push(Math.round(clamp(x,-9.99,9.99)*100),Math.round(clamp(b.z,-15,15)*100),codeOf(planned.ballResult||{},ev),
slotOf(innK,ev.bowlerId),slotOf(innK,ev.batterId),ev.over|0);
if(list.length>6*900)list.splice(0,list.length-6*900);
if(S.view==='pitch')S.pmDirty=true;
}


function pitchGeo(){
var g=S.g,L=g.side;
return{L:L,cx:L/2,top:L*0.075,kz:L*0.86/22.5,kx:L*0.4/3.05};
}
function pz(P,z){return P.top+(z+11)*P.kz;}
function drawPitchBg(){
var g=S.g,cv=S.cv;
if(!S.pbg||S.pbg.width!==cv.width||S.pbg.height!==cv.height)S.pbg=mkCanvas(cv.width,cv.height);
var c=S.pbg.getContext('2d'),d=g.dpr,P=pitchGeo(),L=P.L;
c.setTransform(1,0,0,1,0,0);
c.fillStyle=COL.deep;c.fillRect(0,0,S.pbg.width,S.pbg.height);
c.setTransform(d,0,0,d,0,0);

c.save();
c.beginPath();c.arc(g.cx,g.cy,g.R,0,Math.PI*2);c.clip();
var sw=L/14;
for(var x=0;x<L;x+=sw*2){c.fillStyle=COL.turfA;c.fillRect(x,0,sw,L);c.fillStyle=COL.turfB;c.fillRect(x+sw,0,sw,L);}
var vg=c.createRadialGradient(g.cx,g.cy,g.R*0.4,g.cx,g.cy,g.R);
vg.addColorStop(0,'rgba(11, 23, 51, 0)');vg.addColorStop(1,'rgba(11, 23, 51, 0.45)');
c.fillStyle=vg;c.fillRect(0,0,L,L);

var hw=1.525*P.kx,y0=pz(P,-11),y1=pz(P,11);
c.fillStyle=COL.pitch;c.fillRect(P.cx-hw,y0,hw*2,y1-y0);
LEN_Z.forEach(function(b,i){
c.fillStyle=i%2?'rgba(14, 18, 16, 0.07)':'rgba(255, 255, 255, 0.07)';
c.fillRect(P.cx-hw,pz(P,b[1]),hw*2,pz(P,b[2])-pz(P,b[1]));
});
c.strokeStyle='rgba(14, 18, 16, 0.5)';c.lineWidth=1;c.strokeRect(P.cx-hw+0.5,y0+0.5,hw*2-1,y1-y0-1);
c.strokeStyle='rgba(255, 255, 255, 0.92)';c.lineWidth=1.5;
[8.84,-8.84].forEach(function(z){c.beginPath();c.moveTo(P.cx-hw,pz(P,z));c.lineTo(P.cx+hw,pz(P,z));c.stroke();});
c.lineWidth=1;
[10.06,-10.06].forEach(function(z){c.beginPath();c.moveTo(P.cx-1.32*P.kx,pz(P,z));c.lineTo(P.cx+1.32*P.kx,pz(P,z));c.stroke();});
[-1.32,1.32].forEach(function(x){[[8.84,11],[-11,-8.84]].forEach(function(zz){c.beginPath();c.moveTo(P.cx+x*P.kx,pz(P,zz[0]));c.lineTo(P.cx+x*P.kx,pz(P,zz[1]));c.stroke();});});
c.fillStyle=COL.ink;
[10.06,-10.06].forEach(function(z){[-0.115,0,0.115].forEach(function(x){c.fillRect(P.cx+x*P.kx-1.2,pz(P,z)-2.2,2.4,4.4);});});
c.restore();

c.font='800 '+clamp(L*0.034,9,12)+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
c.fillStyle='rgba(244, 236, 216, 0.6)';c.textAlign='left';c.textBaseline='middle';
LEN_Z.forEach(function(b){c.fillText(b[0],P.cx+hw+7,(pz(P,b[1])+pz(P,b[2]))/2);});
c.textAlign='center';
c.fillText('THE BATTER',P.cx,pz(P,11)+L*0.03);
S.pbgKey=S.size;
}

function pmFilter(innK,list){
var f=S.mm.centre.pmf||'over',i=inn(),F=FMx(),ids=S.mm.centre.ids[innK]||[];
var bw=null,st=null;
try{bw=F.currentBowler(fm());st=F.striker(fm());}catch(e){bw=st=null;}
var lastOver=list.length?list[list.length-1]: -1;
if(f==='bowler'&&bw&&bw.player){var bs=ids.indexOf(bw.player.id);return{f:f,test:function(k){return list[k+3]===bs;},title:upper(bw.short||bw.name||'')+' · THIS INNINGS'};}
if(f==='batter'&&st&&st.player){var ts=ids.indexOf(st.player.id);return{f:f,test:function(k){return list[k+4]===ts;},title:'TO '+upper(st.short||st.name||'')};}
if(f==='all')return{f:f,test:function(){return true;},title:'THE INNINGS'};

var ov=i&&i.thisOver&&i.thisOver.length?Math.floor(i.balls/6):lastOver;
return{f:'over',test:function(k){return list[k+5]===ov;},title:'OVER '+(ov+1)};
}
function drawPitchView(c){
var g=S.g,P=pitchGeo();
if(!S.pbg||S.pbgKey!==S.size)drawPitchBg();
c.setTransform(1,0,0,1,0,0);
c.drawImage(S.pbg,0,0);
c.setTransform(g.dpr,0,0,g.dpr,0,0);
var f0=fm(),innK=String(f0?f0.current:0),list=S.mm.centre.pm[innK]||[],flt=pmFilter(innK,list),SU=S.setupFor;
if(SU){
innK=SU.inn;list=S.mm.centre.pm[innK]||[];
flt={f:'setup',test:function(k){return list[k+4]===SU.slot&&k>=SU.first&&k<=SU.last;},title:(SU.plan||'THE SETUP')+' · TO '+SU.name};
}
var n=0,newest= -1,A=S.an;

var hideLast= !SU&& !!(A&& !A.replay&&A.ev&&String(A.ev.inn)===innK&&A.t<A.d0+(A.d1-A.d0)*(A.pitchU||0.5));
var end=list.length-(hideLast?6:0),r=clamp(P.L*0.017,3.2,5.5);
for(var k=0;k+5<end+0.5&&k<end;k+=6){
if(!flt.test(k))continue;
n++;newest=k;
var x=P.cx+clamp(list[k]/100,-3.3,3.3)*P.kx,y=pz(P,clamp(list[k+1]/100,-11,11.4)),code=list[k+2];
if(code&64){
c.strokeStyle=COL.red;c.lineWidth=2.2;
c.beginPath();c.moveTo(x-r,y-r);c.lineTo(x+r,y+r);c.moveTo(x+r,y-r);c.lineTo(x-r,y+r);c.stroke();
continue;
}
c.fillStyle=code&32?COL.six:code&16?COL.lime:code&128?COL.amber:(code&15)?COL.cream:'rgba(110, 125, 150, 0.95)';
c.strokeStyle=COL.ink;c.lineWidth=1;
c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.stroke();
}
if(SU&&SU.last>=0){
var su=((now()-SU.t0)/700)%1;
c.globalAlpha=1-su;c.strokeStyle=COL.red;c.lineWidth=2;
c.beginPath();c.arc(P.cx+clamp(list[SU.last]/100,-3.3,3.3)*P.kx,pz(P,clamp(list[SU.last+1]/100,-11,11.4)),r+3+su*9,0,Math.PI*2);c.stroke();
c.globalAlpha=1;
}

if(newest>=0&&A&& !A.replay&& !hideLast&&A.t<A.d1+0.5){
var u=clamp((A.t-A.d0-(A.d1-A.d0)*(A.pitchU||0.5))/0.5,0,1);
c.globalAlpha=1-u;c.strokeStyle=COL.cream;c.lineWidth=2;
c.beginPath();c.arc(P.cx+clamp(list[newest]/100,-3.3,3.3)*P.kx,pz(P,clamp(list[newest+1]/100,-11,11.4)),r+3+u*8,0,Math.PI*2);c.stroke();
c.globalAlpha=1;
}


var cnt=n+(n===1?' BALL':' BALLS'),ck=flt.title+'|'+cnt+'|'+P.L,CP=S.cap;
if(!CP||CP.key!==ck)CP=S.cap=capLayout(c,P.L,flt.title,cnt,ck);
c.font='800 '+CP.fsz+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
c.fillStyle='rgba(11, 23, 51, 0.88)';c.strokeStyle=COL.ink;c.lineWidth=1.5;
roundRect(c,P.cx-CP.bw/2,CP.by,CP.bw,CP.bh,5);c.fill();c.stroke();
c.textAlign='center';c.textBaseline='middle';c.fillStyle=COL.cream;
for(var cl=0;cl<CP.lines.length;cl++)c.fillText(CP.lines[cl],P.cx,CP.by+3+(CP.fsz+2)*(cl+0.5)+0.5);
if(!n){
c.fillStyle='rgba(244, 236, 216, 0.7)';
c.font='700 '+clamp(P.L*0.04,11,13)+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
c.fillText('NOTHING HAS LANDED HERE YET',P.cx,g.cy);
}
}

function capLayout(c,L,title,cnt,key){
var r=L/2,fsz=clamp(L*0.042,11,14),lines=[title+' · '+cnt],cw;
var topFor=function(w){var hw=w/2+3;return hw>=r?r:r-Math.sqrt(r*r-hw*hw);};
var widest=function(){var m=0;lines.forEach(function(l){m=Math.max(m,c.measureText(l).width);});return m;};
c.font='800 '+fsz+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
cw=widest();
if(topFor(cw+16)>L*0.1){
lines=[title,cnt];cw=widest();
while(topFor(cw+16)>L*0.13&&fsz>9){fsz-=0.5;c.font='800 '+fsz+'px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';cw=widest();}
}
return{key:key,lines:lines,fsz:fsz,bw:cw+16,bh:lines.length*(fsz+2)+6,by:Math.max(3,topFor(cw+16))};
}


function nextView(){return S.view==='field'?'pitch':S.view==='pitch'&&lensOn()?'wagon':'field';}
function setView(v){
S.view=v==='pitch'?'pitch':v==='wagon'&&lensOn()?'wagon':'field';
if(S.view==='wagon'){S.mir=mirNow();fieldBuild(false);}
paintTickerView();
applyLens();
if(lensShows()&&S.needSync)sync3d(true);
frame();
}
function setPmf(id){S.mm.centre.pmf=id;paintTickerView();frame();saveSoon();}

function paintTickerView(){
var E=S.el,pitch=S.view==='pitch',f=S.mm?S.mm.centre.pmf||'over':'over',nv=nextView(),L3=lensOn();
txt(E.vSeg,nv==='field'?(L3?'3D':'FIELD'):nv==='wagon'?'WAGON':'PITCH');
attr(E.vSeg,'aria-label',nv==='field'?(L3?'Back to the 3D view':'Back to the field'):nv==='wagon'?'The wagon wheel':'Pitch map');
attr(E.vSeg,'aria-pressed',S.view!=='field'?'true':'false');tog(E.vSeg,'is-on',S.view!=='field');
show(E.tickBtn,!pitch);show(E.pmSeg,pitch);
E.pmBtns.forEach(function(b){var on=b.getAttribute('data-f')===f;tog(b,'is-on',on);attr(b,'aria-checked',on?'true':'false');});
}


var LEVEL_RANK={crucial:3,key:2,all:1};

function intrStops(level,R){
var set=CE().intr||'key';
if(set==='off'|| !R||R.kind==='ball')return false;
var need=set==='crucial'?3:set==='key'?2:1;
if(R.kind==='innings'||R.kind==='match')need=3;
return(LEVEL_RANK[level]||1)>=need;
}
function powerplayLabel(i){
var Fi=TC.Fielding,f=fm();
try{var pp=Fi&&typeof Fi.powerplay==='function'&&i&&isFinite(i.oversLimit)&& !isTest()?Fi.powerplay(f.format,i.balls,i.oversLimit):null;return pp&&pp.label?pp.label:'';}catch(e){return'';}
}

function intrFor(planned,ev,pre){
var M=Mg(),f=fm(),I=f.innings[ev.inn],evs=ev.events||[],out=[];
if(tacApi()&&S.mm.tac&&S.mm.tac.on)return tacInts(ev);

if(ev.assist!==undefined){
(Array.isArray(ev.assist)?ev.assist:[]).forEach(function(a){
if(!a|| !a.line)return;
var sg=null;
if(a.suggest){sg={};for(var k in a.suggest)if(has(a.suggest,k))sg[k]=a.suggest[k];sg.__a=true;}
out.push({kind:a.kind||'assist',level:a.level||'key',line:a.line,suggest:sg,a:true});
});
return out;
}
var ours=ev.ours==='bowl',bwId=ev.bowlerId;
var nameOf=function(id){var nm='';((I&&I.batters)||[]).forEach(function(b){if(b.player&&b.player.id===id)nm=b.short||b.name;});return upper(nm);};


var key=(S.mm.key||'')+':'+ev.inn+':'+ev.ball,say=function(kind,side,vars){
var pool=INTR_LINES[kind+(side?'_'+side:'')]||INTR_LINES[kind];
var l=poolLine('intr:'+kind+(side?':'+side:''),pool,key);
for(var v in vars)if(has(vars,v)&&v!=='pron')l=l.split('{'+v+'}').join(vars[v]);
return pronM(l,vars.pron);
};
var side=ours?'them':'us';
if(evs.indexOf('hundred')>=0)out.push({kind:'hundred',level:'crucial',line:say('hundred',side,{name:nameOf(ev.batterId),pron:mPlayer(ev.batterId)}),suggest:null});
else if(evs.indexOf('fifty')>=0)out.push({kind:'fifty',level:'key',line:say('fifty',side,{name:nameOf(ev.batterId),pron:mPlayer(ev.batterId)}),
suggest:ours?{kind:'field',args:'defensive',label:'FIELD: '+fieldWord('defensive')}:null});
if(evs.indexOf('new_batter')>=0&& !ev.wicket)out.push({kind:'new_batter',level:'key',line:say('new_batter',side,{}),suggest:ours?{kind:'field',args:'attacking',label:'FIELD: '+fieldWord('attacking')}:null});
if(I&&pre&&pre.pship<50&&I.partnership&&I.partnership.runs>=50&& !ev.wicket){
out.push({kind:'partnership',level:'key',line:say('partnership',side,{}),
suggest:ours?{kind:'agg',args:{kind:'bowl',id:bwId,level:1},label:'BOWLER: AGGRESSIVE'}:null});
}
if(evs.indexOf('new_ball')>=0)out.push({kind:'new_ball',level:'key',line:say('new_ball',ours?'us':'them',{}),
suggest:ours?{kind:'field',args:'test',label:'FIELD: NEW BALL'}:null});
if(evs.indexOf('rain')>=0)out.push({kind:'weather',level:'crucial',line:say('rain','',{}),suggest:null});
var ppNow=powerplayLabel(fm().innings[fm().current]);
if(pre&&pre.pp!==undefined&&ppNow!==pre.pp&&f.current===pre.inn)out.push({kind:'powerplay',level:'all',line:ppNow?say('pp_on','',{pp:ppNow}):say('pp_off','',{}),suggest:null});
return out;
}


var INTR_LINES={
hundred_us:['{name} has a hundred. Whatever you are doing, it is working. Or {he} is.','{name} has a hundred. A superb innings.',
'A hundred for {name}. The dressing room is on its feet, the analyst included.','{name}: a hundred. {He} raises the bat to the balcony.',
'A hundred for {name}. Leave {him} alone. {He} knows.','{name} has a hundred. The whole bench is up.',
'A hundred for {name}. Now the hard part: carrying on.','{name} reaches a hundred. The crowd claps. {He} takes a fresh guard.',
'{name} has three figures. A big moment for {him}.','A hundred for {name}. {He} has batted beautifully.',
'{name} has a hundred. The balcony is standing. {He} is not looking at it.'],
hundred_them:['{name} has a hundred. Whatever we are doing, it is not working.','A hundred for {name}. The bowlers have stopped looking at each other.',
'{name} has a hundred against us. A change might be worth a try.','{name}: a hundred. Our fielders clapped. Some of them meant it.',
'A hundred for {name}. We need a new plan for {him}.','{name} reaches a hundred. Our captain claps, but only just.',
'A hundred for {name}. Time to try something. Anything.','{name} has a hundred. Our analyst has gone very quiet.',
'{name} has three figures. The bowling has run out of new ideas.','A hundred for {name}. {He} has made our attack look ordinary.',
'{name} has a hundred. We have to find a way to get {him} out.'],
fifty_them:['{name} has fifty. {He} looks set. Worth another look at how {he} is being bowled at.','Fifty for {name}. The field has started to look at the captain.',
'{name} has fifty. {He} is reading our bowlers well.','Fifty for {name}. A new plan would not hurt.',
'{name} reaches fifty. Time to give {him} something new to think about.','Fifty for {name}. {He} is settled. That is the problem.',
'{name} has fifty. The pitch is doing nothing for our bowlers.','Fifty up for {name}. We need to make {him} think.',
'{name} has fifty. {He} has stopped playing and started batting.','Fifty for {name}. The gaps have found {him}, or {he} found them.',
'{name} has fifty against us. The next ten overs matter.'],
fifty_us:['{name} has fifty. {He} looks set. Worth another look at how {he} is being asked to bat.','Fifty for {name}. {He} has seen enough of this attack to start on it.',
'{name} has fifty. The dressing room claps. {He} does not look up.','Fifty for {name}. Let {him} carry on. Or let {him} loose.',
'{name} reaches fifty. The bowlers have run out of new things to show {him}.','Fifty for {name}. The hard part is done. The rest is a choice.',
'{name} has fifty. {He} raises the bat briefly and gets back to work.','Fifty up for {name}. The plan can be bolder now.',
'{name} has fifty. Their captain has started moving people about.','Fifty for {name}. {He} is in. Now {he} can choose.',
'{name} has fifty. A small nod from the coach.'],
new_batter_them:['A new batter. He has not faced a ball. The bowler has noticed.','New man in. Make him play early.',
'A new batter at the crease. Now is when the field should close in.','Fresh batter. Get at him before he gets comfortable.',
'In comes the new man. He took a long time over his guard.','A new batter. The slips have moved a step closer, on their own.',
'New man. The first ball he faces is the best chance we will get.','A new batter walks out. Our bowler will test him early.',
'A new batter. He is looking at the field for gaps. There are fewer than he hoped.','New man at the crease. The keeper has something to say to him.',
'A new batter. His first run will take a while, if we are any good.'],
new_batter_us:['A new batter for us. He has not faced a ball. Their bowler has noticed.','Our new man is in. Let him see a few first.',
'New batter for us. Their field has come in to say hello.','Our man walks out. The first few balls are the dangerous ones.',
'A new batter for us. He takes a good look at the field.','In he goes. A few dots will not hurt him.',
'Our new batter takes guard. Their slips lean in.','A new man for us. No need to hurry.',
'Our new batter is in. He has taken middle and a deep breath.','New man for us. He will want to get off the mark quietly.',
'A new batter for us. Their bowler is running in a little harder.'],
partnership_them:['The stand is past fifty. They look settled. Too settled.','Fifty for the partnership. The bowlers have started blaming the pitch.',
'A fifty stand. Something has to change, and it will not be them.','The partnership has fifty. They are running well between the wickets.',
'Fifty together. Time for an idea.','The stand is worth fifty. The field could use a rethink.',
'Fifty partnership. They look comfortable.','A fifty stand. Break it and the innings changes.',
'The stand has fifty. Our bowlers need ideas.','Fifty for this pair. They have started to enjoy it.',
'A fifty stand. Neither of them looks like getting out. That is the trouble.'],
partnership_us:['Our stand is past fifty. Keep it going. Nothing silly.','Fifty for our partnership. Their captain keeps moving fielders.',
'A fifty stand for us. Their bowlers are running out of looks.','Our partnership has fifty. They are batting well together.',
'Fifty together for us. Their field has gone back.','Our pair have fifty. No run-outs now, please.',
'A fifty stand for us. Their bowlers have started discussing the ball with the umpire.','Fifty for our stand. The dressing room has stopped watching through its fingers.',
'Our stand is worth fifty. Their captain has called a meeting at mid-off.','Fifty for our pair. Steady does it.',
'A fifty partnership for us. The innings has found its feet.'],
new_ball_us:['The new ball is here. The seamers are keen.','New ball due. It will swing, briefly, and then it will not.',
'The new ball is available. The quicks have already asked for it.','New ball time. The batters have noticed and so has the slip cordon.',
'The new ball. Shiny, hard, and our seamers\' favourite thing.','Time for the new ball. Two slips at least, the captain thinks.',
'The new ball has arrived. Time to attack.','New ball. The next few overs decide a lot.',
'The new ball is due. Our quicks are warming up.','New ball for us. Pitch it up and see.',
'The new ball is here. The batters will want to leave a lot of it.'],
new_ball_them:['Their new ball is here. See it off, then cash in.','New ball for them. Our batters will want to leave a lot.',
'They take the new ball. The next few overs need patience.','Their quicks have the new ball. Our openers would rather they did not.',
'New ball for them. Play late, leave well.','They have a new ball. Shiny, hard, and pointed at us.',
'Their new ball. The next half hour is theirs if we let it be.','New ball for them. No heroics just now.',
'They have taken the new ball. Our batters have taken a deep breath.','Their new ball is due. Keep the bat close to the pad.',
'New ball for them. The slips have come in.'],
rain:['Rain. The covers are on.','Rain stops play. The players walk off.',
'Rain. Everyone in the stand has an umbrella except the people who need one.','The rain has come. The covers are out quickly.',
'Rain. A break in play.','Rain stops play. The ground staff have their moment.',
'Rain. The umpires take the players off.','It is raining. The covers are on the pitch.',
'Rain. The covers are on. The crowd wishes it had some.','Rain stops play. The bowlers will not complain about the rest.',
'Rain. The crowd waits under umbrellas.'],
pp_on:['{pp} begins. The field restrictions are on.','{pp} begins. The field comes in and the batters look up.',
'{pp}. Bigger gaps, and more risk.','{pp} begins. The ring is full.',
'{pp} starts. The batters have permission to try things.','{pp} begins. Every gap is an invitation.',
'{pp}. The fielders are closer and so is the action.','{pp} begins. A test for the bowlers.',
'{pp} begins. Over the top is open for business.','{pp}. The captain has fewer fielders out deep.',
'{pp} begins. The batters have been waiting for this.'],
pp_off:['The powerplay is over. The fielders may go back to the rope, and they will.','The powerplay is done. The field spreads out.',
'The powerplay is over. The easy runs are about to get harder.','End of the powerplay. The boundary riders return to their posts.',
'The powerplay is finished. The middle overs begin, and so does the waiting.','Powerplay over. The fielders drop back to the deep.',
'The powerplay ends. The field goes back and the batters have to think again.','No more powerplay. The deep fielders have their jobs back.',
'The powerplay is over. The ones and twos start here.','End of the powerplay. Fielders back on the rope.',
'The powerplay is done. The bowlers can breathe out.']
};
function applySuggest(s){
var M=Mg();
if(!s|| !M)return;
if(s.a){applyTacSuggest(s);paint();kick();saveSoon();return;}
try{
if(s.__a&&typeof M.match.applySuggestion==='function')M.match.applySuggestion(S.mm,s);
else if(s.kind==='field'){M.match.call(S.mm,'field',s.args);fieldBuild(true);}
else if(s.kind==='agg'&&s.args)M.match.setAggression(S.mm,s.args.kind,s.args.id||(s.args.kind==='bowl'?'bowler':'striker'),s.args.level);
}catch(e){report(e,'suggestion');}
sfx('ui_tap');
paint();kick();saveSoon();
}


function regionName(x,z){

var a=Math.atan2(x,-(z-POS.BAT.z))*180/Math.PI;
var deep=Math.sqrt(x*x+(z-POS.BAT.z)*(z-POS.BAT.z))>34;
var A=Math.abs(a),off=a>=0;
if(A<12)return deep?'straight down the ground':'back past the bowler';
if(A<40)return off?(deep?'over long-off':'past mid-off'):(deep?'over long-on':'past mid-on');
if(A<75)return off?'through the covers':'through midwicket';
if(A<105)return off?'square on the off side':'square on the leg side';
if(A<145)return off?'behind point':'behind square';
return off?'down to third man':'down to fine leg';
}
function keyMoment(list){
var best=null,rank=function(x){var e=x.ev,ch=momentOf(x.ball,e);return e.wicket?6:e.boundary===6?5:e.boundary===4?4:ch==='drop'?3.5:ch?3:(e.runs|0)>=2?2:0;};
list.forEach(function(x){if(!best||rank(x)>rank(best))best=x;});
if(!best|| !rank(best))return null;
var e=best.ev,c=best.ball.contact||{},p=best.ball.play||{},txtK;
if(e.wicket)txtK=(e.wicket.text||'OUT')+(c.connected&&c.lofted?', going for it':c.connected?', driving':'');
else{
var end=null;
if(c.connected&&c.launch&&TC.Physics&&TC.Physics.hitProbe){try{var hp=TC.Physics.hitProbe(c.launch);end=e.boundary?(hp.boundary||hp.crowdLanding):(p.collectPos||hp.stop);}catch(x){end=null;}}
var where=end?' '+regionName(end.x,end.z):'';
var ch=momentOf(best.ball,e);
txtK=e.boundary===6?'SIX'+where:e.boundary===4?'FOUR'+where:ch==='drop'?'DROPPED'+(p.fielderLabel?' at '+p.fielderLabel.toLowerCase():''):
ch==='edge'?'EDGED'+(e.runs?', '+e.runs+' '+(e.runs===1?'run':'runs'):', no run'):ch==='beaten'?'BEATEN outside off':ch==='appeal'?'APPEAL, not out':e.text+where;
}
return{ball:e.ball,text:txtK,x:best};
}



var OVER_LINES={
wicket:['One wicket and {runs}. A good over for the bowler.','A wicket in the over. The breakthrough.',
'{Runs} and a wicket. A busy over.','One down in the over. A new batter walks out.',
'A wicket and {runs}. The over will be remembered for one ball.','One wicket. The batters met in the middle and agreed not to talk about it.',
'The over cost {runs} and a batter. A fair trade, from one end.','A wicket in it. The fielding side are lifted.',
'One out, {runs} off it. The bowler looked pleased and pretended not to be.',
'A wicket in the over. The batter took the long walk, slowly.','One wicket and {runs}. The next batter is on the way.'],
wickets:['{w} wickets in the over. The batting side is in trouble.','{w} down in one over. The dressing room has gone very quiet.',
'{w} wickets in the over. The next batter pads up in a hurry.','The over took {w} wickets. A huge over.',
'{w} in the over. A superb over from the bowler.','{w} wickets and {runs}. The batting side needs a rethink.',
'An over with {w} wickets in it. The innings has turned.','{w} gone in the over. The crowd has started counting.',
'{w} wickets in one over. The bowler has run out of ways to look modest.',
'{w} wickets in one over. The batting order has been rewritten in pencil.','{w} in the over. What an over.'],
maiden:['A maiden. Six balls, nothing doing.','Nothing off it. The batter couldn\'t find a gap.',
'A maiden. Blocked, left, blocked again. All of it on purpose.','Six balls, no runs. The bowler is on top.',
'A maiden over. The crowd has started checking their phones.','Not a run. The batters are stuck.',
'A maiden. Tight, accurate bowling.','No runs off the over. The bowler nods once.',
'A maiden. The batter is waiting for something. It did not come.',
'A maiden. Every ball played, none of them went anywhere.','No runs. Six balls and the batter has not moved off the spot.'],
big:['{Runs} off the over. Expensive.','{Runs} off it. One the bowler will want to forget.',
'An expensive one: {runs}. The captain needs a change.','{Runs} off the over. The batters are enjoying this more than anyone else.',
'{Runs} from the over. The run rate jumps.','{Runs} off it. The bowler\'s figures take a hit.',
'{Runs} off the over. Mid-off has stopped offering advice.','{Runs} conceded. The bowler walks back slowly.',
'{Runs} off it. Time to think about a bowling change.',
'{Runs} off the over. Too many bad balls.','An over of {runs}. The captain has asked for the ball back, gently.'],
bigBnd:['{Runs} off the over. The fielders spent most of it walking to the rope.','{Runs} off it. The ball has been to the boundary more than the bowler would like.'],
bigSix:['{Runs} off it. The crowd has a souvenir and is keeping it.','{Runs} off the over. One of them went into the stand and stayed there.'],
tidy:['Tidy. {runs} off it.','{Runs} off the over. Dull, on purpose.','Just {runs}. The batters are taking the long view.',
'{Runs} off it. The field barely moved.','A quiet over: {runs}. The bowler has earned another one.','{Runs} from the over. Good control.',
'Only {runs}. The pressure is the bowler\'s idea and it is working.','{Runs} off the over. Neat, short, nothing to report.',
'{Runs} from it. The batters looked, and mostly left it there.',
'{Runs} off it. The batters are being sensible, and it shows.','Just {runs} from the over. The bowler gave almost nothing away.'],
mid:['{Runs} off the over. Steady.','{Runs} off it. Nothing special.',
'{Runs} from the over. Both sides will call that fair.','{Runs} off it. The run rate holds steady.','{Runs} off the over. The kind the highlights skip.',
'{Runs} off the over. The batters kept the board ticking.','{Runs} off it. A working over, for both of them.',
'{Runs} from the over. The bowler will take it and so will the batters.','{Runs} off it. The match moved on, a little.',
'{Runs} off it. A steady sort of over.','{Runs} from the over. No harm done.']
};


function poolLine(kind,pool,key){
var L=S.lines||(S.lines={memo:{},recent:{}}),mk=kind+'|'+key;
if(has(L.memo,mk))return L.memo[mk];
var recent=L.recent[kind]||(L.recent[kind]=[]),n=pool.length,start=hashStr(key)%n,pick=start;
for(var k=0;k<n;k++){var i=(start+k)%n;if(recent.indexOf(pool[i])<0){pick=i;break;}}
recent.push(pool[pick]);
if(recent.length>Math.min(10,n-1))recent.shift();
return(L.memo[mk]=pool[pick]);
}

function fillRuns(line,runs,w){
var r=runs===0?'no runs':runs+(runs===1?' run':' runs');
return line.replace('{Runs}',r.charAt(0).toUpperCase()+r.slice(1)).replace('{runs}',r).replace('{w}',w===2?'Two':w===3?'Three':String(w));
}
function overLines(list,I){
var runs=0,w=0,lens={YORKER:0,FULL:0,GOOD:0,SHORT:0,BOUNCER:0},n=0,rk=0,fours=0,sixes=0;
list.forEach(function(x){
var e=x.ev;runs+=(e.runs|0)+(e.extras|0);if(e.wicket)w++;
if(e.boundary===6)sixes++;else if(e.boundary===4)fours++;
var tr=x.ball.traj,b=tr&&tr.bounce?tr.bounce:null;
if(b&&isFinite(b.z)){
var dist=10.06-b.z,L=dist<1.8?'YORKER':dist<4?'FULL':dist<7?'GOOD':dist<9.5?'SHORT':'BOUNCER';
lens[L]++;n++;
}
});
var kind=w>=2?'wickets':w?'wicket':runs===0&&list.length>=6?'maiden':runs>=13?'big':runs<=4?'tidy':'mid';
var pool=OVER_LINES[kind];
if(kind==='big')pool=pool.concat(fours||sixes?OVER_LINES.bigBnd:[],sixes?OVER_LINES.bigSix:[]);
var l1=fillRuns(poolLine('over:'+kind,pool,(S.mm.key||'')+':'+(I?I.inningsNo:0)+':'+(list.length?list[0].ev.ball:'')),runs,w);

var words={YORKER:'a yorker',FULL:'full',GOOD:'a good length',SHORT:'short',BOUNCER:'a bouncer'},parts=[];
var order=['GOOD','FULL','SHORT','YORKER','BOUNCER'].sort(function(a,b){return lens[b]-lens[a];});
order.forEach(function(k){if(lens[k])parts.push((lens[k]===n&&n>1?'all ':NUMW[lens[k]]+' ')+(k==='YORKER'?(lens[k]>1?'yorkers':'yorker'):k==='BOUNCER'?(lens[k]>1?'bouncers':'bouncer'):k==='GOOD'?'on a good length':words[k]));});
var l2=parts.length?parts.slice(0,3).join(', ')+'.':'';
l2=l2.charAt(0).toUpperCase()+l2.slice(1);
void rk;
return[l1,l2];
}
var NUMW=['none','one','two','three','four','five','six','seven','eight','nine','ten'];

function overCardSheet(sh,body){
var dd=sh.data||{},now= !!dd.now,list=dd.list||S.lastOverBalls||[],f=fm(),first=list[0],last=list[list.length-1];
if(!first){txt(S.el.pTitle,'THE OVER');body.appendChild(h('p','mmc-sec-note',{text:'No over to show yet.'}));return;}
var I=f.innings[first.ev.inn],ovNo=first.ev.over+1,M=Mg(),rep=null;
try{rep= !now&&M&&typeof M.match.overReport==='function'&&first.ev.inn===f.current?M.match.overReport(S.mm,first.ev.over):null;}catch(e){rep=null;}
if(rep&&rep.over!==first.ev.over+1)rep=null;
txt(S.el.pTitle,'OVER '+ovNo+(now?' · SO FAR':' · DONE'));
var bats=[];
list.forEach(function(x){if(x.ev.batter&&bats.indexOf(x.ev.batter)<0)bats.push(x.ev.batter);});
body.appendChild(h('p','mmc-oc-who',null,[nameEl('span',null,upper(first.ev.bowler)),doc.createTextNode(' to '),nameEl('span',null,upper(bats[0]||'')),
bats[1]?doc.createTextNode(' and '):null,bats[1]?nameEl('span',null,upper(bats[1])):null]));
var runs=0,w=0;
list.forEach(function(x){runs+=(x.ev.runs|0)+(x.ev.extras|0);if(x.ev.wicket)w++;});
var sc=last.ev.score;
body.appendChild(h('div','mmc-oc-score',null,[h('span','mmc-oc-tot num',{text:upper(teamOf(I.battingSide).short||'')+' '+sc}),
h('span','mmc-oc-plus num',{text:'+'+runs+(w?' · '+w+(w===1?' WICKET':' WICKETS'):'')})]));
var chips=h('div','mmc-oc-chips',{'aria-label':'The over'});
var oc= !now&&I.overs&&I.overs[first.ev.over]?I.overs[first.ev.over]:list.map(function(x){return x.ev.wicket?'W':x.ev.extrasType==='wide'?'wd':x.ev.extrasType==='noball'?'nb':x.ev.runs?String(x.ev.runs):
(x.ev.extrasType==='legbye'||x.ev.extrasType==='bye')&&x.ev.extras?x.ev.extras+(x.ev.extrasType==='bye'?'b':'lb'):'\u2022';});
oc.forEach(function(cc){chips.appendChild(h('span','chip mmc-chip '+chipCls(String(cc)),{text:String(cc)==='\u2022'?'':String(cc)==='wdW'?'wd W':String(cc)}));});
body.appendChild(chips);

var guns=list.map(function(x){return x.ev.kmh>0?x.ev.kmh:null;}).filter(Boolean);
if(guns.length){
var top=Math.max.apply(null,guns);
body.appendChild(h('p','mmc-oc-gun num',null,[h('small',null,{text:'SPEED GUN '}),doc.createTextNode(glue(guns.join(' · '))+'\u00a0KM/H'),
guns.length>1?h('b',null,{text:' · QUICKEST '+top}):null]));
}

if(!now){
var note=overNote(list),lines=rep&&Array.isArray(rep.lines)&&rep.lines.filter(Boolean).length?rep.lines.filter(Boolean).slice(0,2):overLines(list,I);
var s1=sec(body,'OVER ANALYSIS',null);
s1.appendChild(h('p','mmc-oc-key',{text:note}));
lines.forEach(function(l){if(l)s1.appendChild(h('p','mmc-oc-line',{text:l}));});
}
var km=keyMoment(list)||(rep&&rep.key?{ball:rep.key.ball,text:rep.key.text,x:null}:null);
var rp=replayPick(list),back=function(){openSheet('over',{list:list,now:now});};



var kx=km?km.x||keyFind(list,km.ball):null;
if(kx&& !keyReplayable(kx))kx=null;
if(km){
var s2=sec(body,'KEY MOMENT',null);
var kl=[h('b','num',{text:km.ball+' '}),doc.createTextNode(km.text)];
if(!kx)s2.appendChild(h('p','mmc-oc-key',null,kl));
else{
s2.appendChild(h('button','mmc-oc-key mmc-oc-keytap',{type:'button','aria-label':'Replay the key moment, '+km.ball+': '+km.text,on:{click:function(){
closeSheet();
keyReplay(kx,back);
}}},[h('span','mmc-oc-keyt',null,kl),h('span','mmc-oc-keygo',{'aria-hidden':'true'},[h('i','mmc-oc-keyplay'),doc.createTextNode('REPLAY')])]));
}
}
var g=h('div','mmc-tos');
if(rp&&rp===kx)rp=null;
if(rp)g.appendChild(h('button','btn btn-secondary mmc-to',{type:'button',text:rp.ev.wicket?'REPLAY WICKET':'REPLAY',on:{click:function(){
closeSheet();
replayBest([rp],back,!!rp.ev.wicket);
}}}));

if(list.length>1)g.appendChild(h('button','btn btn-secondary mmc-to',{type:'button',text:'REPLAY OVER',on:{click:function(){
closeSheet();
var km=keyMoment(list),key=km&&km.x?km.x:rp;
replayBest(list.map(function(x){return{ball:x.ball,ev:x.ev,pre:x.pre,hl:x===key};}),back,false);
}}}));
g.appendChild(h('button','btn btn-primary mmc-to',{type:'button',text:'CARRY ON',on:{click:function(){closeSheet(true);}}}));

if(g.children.length===3)g.classList.add('mmc-tos--3');
body.appendChild(g);
}

function keyFind(list,b){
var out=null;
(list||[]).forEach(function(x){if(!out&&x&&x.ev&&String(x.ev.ball)===String(b))out=x;});
return out;
}

function keyReplayable(x){
var G=TC.Game;
if(!x|| !x.ev|| !x.ball)return false;
if(G&&typeof G.watchReplay==='function'&&S.w3d===true&&viewPref()==='3d'&&can3d()&&rpFind(x.ev))return true;
return!!(x.ball.traj&&diagramOk());
}


function keyReplay(x,back){
var G=TC.Game,r=x&&x.ev?rpFind(x.ev):null;
if(r&&lensOn()&&G&&typeof G.watchReplay==='function'&&S.w3d===true&&viewPref()==='3d'&&can3d()){
S.keyLast={ball:x.ev.ball,cam:'top'};
reelStart([{ball:x.ball,ball3:r.ball,ev:x.ev,pre:x.pre,snap:r.pre,why:whyOf(r.ball,x.ev),quick:false}],{head:'REPLAY',cam:1},back);
return;
}
S.keyLast={ball:x.ev.ball,cam:r?'best':'2d'};
replayBest([x],back,!!x.ev.wicket);
}
function replayPick(list){
var best=null;
list.forEach(function(x){if(x.ev.wicket&&x.ball.traj)best=x;});
if(best)return best;
list.forEach(function(x){if(x.ev.boundary&&(!best||x.ev.boundary>best.ev.boundary))best=x;});
return best;
}






function setupBegin(x){
var innK=String(x.ev.inn),list=S.mm.centre.pm[innK]||[],ids=S.mm.centre.ids[innK]||[],slot=ids.indexOf(x.ev.wicket.batterId),idx=[],plan='';
if(slot<0)return false;
for(var k=0;k+5<list.length;k+=6)if(list[k+4]===slot&&list[k+5]<=x.ev.over)idx.push(k);
var M=tacApi(),bt=null;
try{bt=M&&typeof M.match.battle==='function'?M.match.battle(S.mm,x.ev.wicket.batterId):null;}catch(e){bt=null;}
var out=bt&&bt.out&&String(bt.out.b)===String(x.ev.ball)?bt.out:null;
if(out&&Array.isArray(out.setup)&&out.setup.length){
idx=idx.slice(-out.setup.length);
if(out.plan&&out.plan!=='stock')plan=planWords(out.plan).name;
}
if(idx.length<3)return false;
S.setupWas=S.view;
S.setupFor={inn:innK,slot:slot,first:idx[0],last:idx[idx.length-1],name:upper(x.ev.wicket.batter||''),plan:plan,n:idx.length,t0:now()};
S.view='pitch';paintTickerView();applyLens();frame();

S.setupT=root.setTimeout(setupEnd,clamp(1200+idx.length*120,1600,3000));
kick();
return true;
}
function setupEnd(){
if(S.setupT){clearTimeout(S.setupT);S.setupT=0;}
if(!S.setupFor)return;
S.setupFor=null;S.view=S.setupWas||'field';paintTickerView();frame();
replayNext();
applyLens();
}
function replay(items,after){
if(!items|| !items.length||S.run||S.an|| !S.g){if(after)after();return;}
stopReplay(false);
S.replayQ={items:items.slice(),after:after||null};
applyLens();
replayNext();
}

function replayWicket(x,after){
if(S.run||S.an|| !S.g){if(after)after();return;}
stopReplay(false);
S.replayQ={items:[x],after:after||null};
applyLens();
if(!(x.ev.wicket&&x.ev.wicket.batterId&&setupBegin(x)))replayNext();
}
function replayNext(){
var Q=S.replayQ;
S.replayT=0;
if(!Q)return;
var x=Q.items.shift();
if(!x){
S.replayQ=null;S.keep=null;
S.mir=mirNow();fieldBuild(true);kick();
applyLens();
if(Q.after)Q.after();
return;
}

Q.label=x.noTag?'':'REPLAY · '+x.ev.ball;
fieldFromBall(x.ball,x.pre.mir);
startAnim(x.ball,x.ev,x.hl!==false,x.pre);
if(S.an){S.an.replay=true;S.an.onRes=x.onRes||null;}
}

function stopReplay(back){
var Q=S.replayQ;
if(S.setupT){clearTimeout(S.setupT);S.setupT=0;}
if(S.setupFor){S.setupFor=null;S.view=S.setupWas||'field';if(S.el)paintTickerView();}
if(S.replayT){clearTimeout(S.replayT);S.replayT=0;}
if(!Q)return false;
S.replayQ=null;
if(S.an&&S.an.replay)S.an=null;
S.keep=null;
if(S.g){S.mir=mirNow();fieldBuild(true);frame();}
applyLens();
if(back&&Q.after)Q.after();
return true;
}





function r1(v){return Math.round(num(v,0)*10)/10;}
function r2(v){return Math.round(num(v,0)*100)/100;}
function xzOf(p){return p&&isFinite(p.x)&&isFinite(p.z)?[r1(p.x),r1(p.z)]:0;}

function rbKeep(list,rec){
var fs=JSON.stringify(rec.f);
if(list.length&&fs===S.rbField)rec.f=0;
S.rbField=fs;
list.push(rec);
if(list.length>14){var gone=list.shift();if(list[0]&& !list[0].f)list[0].f=gone.f;}
}

function rbItems(list){
var ctx={f:null},out=[];
(list||[]).forEach(function(r){var it=rbItem(r,ctx);if(it)out.push(it);});
return out;
}
function rbRec(planned,ev,pre){
var tr=planned.traj||null,c=planned.contact||{},p=planned.play||null,br=planned.ballResult||{},w=ev.wicket||null,i;

var tArr=tr&&tr.arrival?tr.arrival.t:0.6;
if(!c.connected){
if(w&&w.how==='bowled')tArr=tr&&tr.atStumps?tr.atStumps.t:tArr;
else if(!(w&&w.how==='lbw'))tArr=tr&&tr.keeper?tr.keeper.t:tArr;
}
var d=[];
for(i=0;i<5;i++){
if(tr&&typeof tr.sample==='function')tr.sample(tArr*i/4,SMP);else{SMP.x=0;SMP.y=1;SMP.z=lerp(-9,9,i/4);}
d.push(r1(SMP.x),r1(SMP.y),r1(SMP.z));
}
var la=c.connected&&c.launch&&c.launch.pos&&c.launch.vel?c.launch:null;
var pp=0;
if(p){
pp={r:p.result||0};
if(p.catchT)pp.ct=r2(p.catchT);
if(p.collectT)pp.kt=r2(p.collectT);
if(p.collectPos)pp.kp=xzOf(p.collectPos);
if(p.chaser&&p.chaser.to)pp.ch=[p.chaser.index,r1(p.chaser.to.x),r1(p.chaser.to.z),r2(p.chaser.startT),r2(p.chaser.arriveT)];
if(p.catchBy)pp.cb=p.catchBy.index;
if(p.fielderMoves&&p.fielderMoves.length){
pp.fm=[];
p.fielderMoves.forEach(function(mv){if(mv&&mv.to&&mv.index!==undefined)pp.fm.push([mv.index,r1(mv.to.x),r1(mv.to.z)]);});
}
if(p.throw&&p.throw.to)pp.th=[xzOf(p.throw.from),xzOf(p.throw.to),p.throw.toEnd||0];
if(p.dropped)pp.dr=1;
if(p.fellShort)pp.fs=1;
if(p.save)pp.sv=1;
if(p.misfield)pp.mf=1;
if(p.fielderLabel)pp.fl=p.fielderLabel;
}
var fl=[];
(planned.fielders||[]).slice(0,9).forEach(function(q){fl.push([r1(q.x),r1(q.z)]);});
var evs=[];
(ev.events||[]).forEach(function(x){if(x==='fifty'||x==='hundred'||x==='over_complete')evs.push(x);});
return{
b:ev.ball,i:ev.inn|0,o:ev.over|0,m:pre.mir?1:0,ta:r2(tArr),d:d,
pb:tr&&tr.bounce&&isFinite(tr.bounce.x)&&isFinite(tr.bounce.z)?[r1(tr.bounce.x),r1(tr.bounce.z),r2(tr.bounce.t)]:0,
k:[c.connected?1:0,c.lofted?1:0,c.edge&&c.edge!=='none'?c.edge:0,c.missOutcome||0],
L:la?[r2(la.pos.x),r2(la.pos.y),r2(la.pos.z),r2(la.vel.x),r2(la.vel.y),r2(la.vel.z),r2(la.outfield||0)]:0,
p:pp,r:[br.boundary||0,br.runs|0,br.byes|0,br.byesType||0,br.extrasType||0,br.dismissal?1:0],f:fl,
e:{w:w?[w.how||'',w.batterId||null,w.batter||'',w.text||'']:0,bd:ev.boundary||0,rn:ev.runs|0,xr:ev.extras|0,xt:ev.extrasType||0,
ev:evs,bt:ev.batter||'',bw:ev.bowler||'',sc:ev.score||'',tx:(ev.runs|0)>=2&& !w&& !ev.boundary?ev.text||'':0,
km:ev.kmh>0?ev.kmh|0:0}
};
}

function rbSample(t,out){
var P=this.pts,n=P.length/4,k=0;
while(k<n-2&&P[(k+1)*4]<t)k++;
var t0=P[k*4],t1=P[k*4+4],u=t1>t0?clamp((t-t0)/(t1-t0),0,1):0;
out.x=lerp(P[k*4+1],P[k*4+5],u);out.y=lerp(P[k*4+2],P[k*4+6],u);out.z=lerp(P[k*4+3],P[k*4+7],u);
return out;
}

function rbItem(r,ctx){
if(!r||typeof r!=='object'|| !Array.isArray(r.d)||r.d.length<15|| !Array.isArray(r.r)|| !r.e||typeof r.e!=='object')return null;
var ta=Math.max(0.05,num(r.ta,0.6)),pts=[],i;
for(i=0;i<5;i++)pts.push(ta*i/4,num(r.d[i*3],0),num(r.d[i*3+1],0),num(r.d[i*3+2],0));
var bounce=Array.isArray(r.pb)?{x:num(r.pb[0],0),y:0,z:num(r.pb[1],0),t:num(r.pb[2],0)}:null;
if(bounce&&bounce.t>0&&bounce.t<ta){
for(i=0;i<5&&pts[i*4]<bounce.t;i++){}
pts.splice(i*4,0,bounce.t,bounce.x,0,bounce.z);
}
var at={t:ta},K=Array.isArray(r.k)?r.k:[0,0,0,0],L=Array.isArray(r.L)&&r.L.length>=6?r.L:null;
var ball={
traj:{pts:pts,sample:rbSample,arrival:at,atStumps:at,keeper:at,bounce:bounce},
contact:{connected: !!K[0],lofted: !!K[1],edge:K[2]||'none',missOutcome:K[3]||null,
launch:L?{pos:{x:L[0],y:L[1],z:L[2]},vel:{x:L[3],y:L[4],z:L[5]},outfield:L[6]>0?L[6]:undefined}:null},
play:null,
ballResult:{boundary:r.r[0]||0,runs:r.r[1]|0,byes:r.r[2]|0,byesType:r.r[3]||null,extrasType:r.r[4]||null,dismissal:r.r[5]?true:null},
fielders:[]
};
var F=Array.isArray(r.f)?r.f:ctx?ctx.f:null;
if(ctx)ctx.f=F;
(F||[]).forEach(function(q){ball.fielders.push({x:num(q&&q[0],0),z:num(q&&q[1],0)});});
var pp=r.p&&typeof r.p==='object'?r.p:null;
if(pp){
var th=Array.isArray(pp.th)&&Array.isArray(pp.th[1])?pp.th:null;
ball.play={
result:pp.r||null,catchT:num(pp.ct,0),collectT:num(pp.kt,0),collectPos:Array.isArray(pp.kp)?{x:pp.kp[0],z:pp.kp[1]}:null,
chaser:Array.isArray(pp.ch)?{index:pp.ch[0],to:{x:pp.ch[1],z:pp.ch[2]},startT:pp.ch[3],arriveT:pp.ch[4]}:null,
catchBy:pp.cb!==undefined&&pp.cb!==null?{index:pp.cb}:null,
fielderMoves:Array.isArray(pp.fm)?pp.fm.map(function(q){return{index:q[0],to:{x:q[1],z:q[2]}};}):[],
throw:th?{from:Array.isArray(th[0])?{x:th[0][0],z:th[0][1]}:null,to:{x:th[1][0],z:th[1][1]},toEnd:th[2]||null}:null,
dropped: !!pp.dr,fellShort: !!pp.fs,save: !!pp.sv,misfield: !!pp.mf,fielderLabel:pp.fl||null
};
}
var E=r.e,W=Array.isArray(E.w)?E.w:null;
var ev={ball:r.b,inn:r.i|0,over:r.o|0,wicket:W?{how:W[0],batterId:W[1],batter:W[2],text:W[3]}:null,boundary:E.bd||0,
runs:E.rn|0,extras:E.xr|0,extrasType:E.xt||null,events:Array.isArray(E.ev)?E.ev:[],batter:E.bt||'',bowler:E.bw||'',
score:E.sc||'',text:E.tx||'',kmh:E.km>0?E.km:null};
return{ball:ball,ev:ev,pre:{mir: !!r.m,inn:r.i|0}};
}
function fieldFromBall(ball,mir){
var mk=S.mk,g=S.g,tmp={x:0,y:0};
if(!ball.fielders|| !g)return;
ball.fielders.forEach(function(fl,j){
if(j>8|| !mk[j])return;
toS(fl.x,fl.z,mir,tmp);
mk[j].fx=mk[j].x;mk[j].fy=mk[j].y;mk[j].hx=tmp.x;mk[j].hy=tmp.y;
});
S.mir=mir;
relax(mk);
for(var i=0;i<9;i++){mk[i].x=mk[i].hx;mk[i].y=mk[i].hy;}
S.glide=null;
}










var PLAN_IDS_C=['new_ball_swing','short_ball_trap','spin_squeeze','containment','death_yorkers','tail_attack'];
var TRAITS=[['short','SHORT BALL'],['front','FRONT FOOT'],['swing','MOVEMENT'],['spin','SPIN'],['off','OUTSIDE OFF']];
var TRAIT_PLAN={short:'short_ball_trap',front:'death_yorkers',swing:'new_ball_swing',spin:'spin_squeeze',off:'containment'};
var INT_LEVEL={hundred:'crucial',close_call:'crucial',weather:'crucial',new_batter:'key',fifty:'key',tiring:'key',new_ball:'key',partnership:'key',phase:'all'};
var SRC_WORD={assist:'AUTO',his:'YOURS',batter:'v BATTER',ai:'THEIRS'};
function tacApi(){var M=Mg();return M&&typeof M.match.tactical==='function'?M:null;}

function tacNow(){
var M=tacApi();
if(!M|| !S.mm)return{on:false};
try{return M.match.tactical(S.mm)||{on:false};}catch(e){return{on:false};}
}
function planWords(id){var T=TC.ManagerData&&TC.ManagerData.TAC?TC.ManagerData.TAC.plans:null;return T&&T[id]?T[id]:{name:upper(String(id||'').replace(/_/g,' ')),line:''};}




function tacInts(ev){
var out=[],f=fm(),I=f&&ev?f.innings[ev.inn]:null,batting=I?I.battingSide===S.mm.side:oursBat();
(S.aInts||[]).forEach(function(it){
if(!it|| !it.text)return;
var lv=it.level==='crucial'||it.level==='key'||it.level==='all'?it.level:INT_LEVEL[it.kind]||'key';
var sa=it.suggest||null,said=sa&&sa.text?String(sa.text):'';
var act= !!sa&&sa.action!=='none'&& !(batting&&sa.action!=='agg');
var sg=act?{a:sa,label:sugLabel(sa),text:said}:null;
out.push({kind:it.kind,level:lv,line:it.text,sub:said,suggest:sg,a:true,data:it.data||null});
});
S.aInts=[];
return out;
}


function sugLabel(s){
if(s.action==='plan'&&s.plan)return'PLAN: '+planWords(s.plan).name;
if(s.action==='field'&&s.preset)return'FIELD: '+fieldWord(s.preset);
if(s.action==='bowler'&&s.id){
var nm='';
['A','B'].forEach(function(sd){((teamOf(sd)||{}).players||[]).forEach(function(pl){if(String(pl.id)===String(s.id))nm=pl.short||pl.name;});});
return nm?'BOWL '+upper(nm):'CHANGE THE BOWLER';
}
if(s.action==='agg'&&isFinite(s.level))return(s.kind==='bowl'?'BOWLER: ':'BAT: ')+aggLabels().long[clamp(s.level,-2,2)+2];
return s.action==='bowler'?'CHANGE THE BOWLER':s.action==='field'?'THE FIELD':'THE PLAN';
}

function applyTacSuggest(s){
var M=Mg(),a=s&&s.a?s.a:{};
try{
if(typeof M.match.applySuggestion==='function'){
var r=M.match.applySuggestion(S.mm,a);
if(!(r&&r.error)){fieldBuild(true);return true;}

if(a.action==='plan'&& !oursBat())openSheet('plan');else openSheet('more');
return false;
}
if(a.plan&&typeof M.match.setPlan==='function'){M.match.setPlan(S.mm,a.batter?{batter:a.batter}:'bowler',a.plan);return true;}
if(a.preset){M.match.call(S.mm,'field',a.preset);fieldBuild(true);return true;}
if(a.action==='agg'&&a.kind){M.match.setAggression(S.mm,a.kind,a.who||(a.kind==='bowl'?'bowler':'striker'),a.level);return true;}
}catch(e){report(e,'suggest');}

if(a.action==='plan'&& !oursBat())openSheet('plan');
else openSheet('more');
return false;
}


function mkTacRow(){
var r={};
r.plan=h('button','mmc-plan',{type:'button',on:{click:function(){openSheet('plan');}}},
[(r.dot=h('span','mmc-plan-dot',{'aria-hidden':'true'})),h('span','mmc-plan-t',null,[(r.k=h('span','mmc-plan-k',{text:'THE PLAN'})),(r.name=h('span','mmc-plan-n'))]),
(r.src=h('span','mmc-plan-src'))]);
r.scout=h('button','mmc-scoutb',{type:'button',on:{click:function(){if(r.sid)openSheet('scout',{id:r.sid});}}},
[h('span','mmc-plan-k',{text:'SCOUT'}),(r.who=h('span','tc-name mmc-scout-n'))]);
r.el=h('div','mmc-tq',{hidden:true},[r.plan,r.scout]);
return r;
}
function paintTac(bowling,running){
var E=S.el,T=tacNow(),on= !!T.on,show2=on&&bowling;
show(E.tq.el,show2);
if(on&&bowling)show(E.fq.el,false);
if(!show2)return T;
var P=T.plan,src=P?P.src:null;
txt(E.tq.name,P?upper(P.name):'AS HE LIKES');
txt(E.tq.src,SRC_WORD[src]||'');
attr(E.tq.plan,'data-src',src||'stock');
attr(E.tq.plan,'aria-label','The plan: '+(P?P.name:'as he likes')+(src==='assist'?', the assistant\u2019s':'')+'. Change.');
var st=null;
try{st=FMx().striker(fm());}catch(e){st=null;}
E.tq.sid=st&&st.player?st.player.id:null;
txt(E.tq.who,nbsp(st?upper(st.short||st.name):''));
E.tq.plan.disabled=running|| !live();
E.tq.scout.disabled= !E.tq.sid;
return T;
}


function planSheet(sh,body){
var M=tacApi(),T=tacNow(),F=FMx(),f=fm(),bw=null,st=null;
try{bw=F.currentBowler(f);st=F.striker(f);}catch(e){bw=st=null;}
txt(S.el.pTitle,'THE PLAN'+(bw?' · '+upper(bw.short||bw.name):''));
if(!M|| !T.on|| !bw){body.appendChild(h('p','mmc-sec-note',{text:'The tactics are off for this match. The bowlers bowl their own game.'}));return;}
var type=bw.type==='spin'?'spin':'pace',cur=T.plan,vsBat= !!sh.vsBat&&st&&st.player;
var presets=[];
try{presets=M.match.presets(S.mm)||[];}catch(e2){presets=[];}
presets=presets.filter(function(p){return p.types==='any'||p.types===type;});

if(st&&st.player){
var seg=segOf([{id:'bowler',label:'FOR '+upper(bw.short||'')},{id:'batter',label:'v '+upper(st.short||'')+' ONLY'},{id:'all',label:'EVERY BOWLER'}],
sh.forAll?'all':vsBat?'batter':'bowler','Who it is for',
function(v){sh.vsBat=v==='batter';sh.forAll=v==='all';renderSheet();});
body.appendChild(seg);
}
var who=sh.forAll&&st&&st.player?'default':vsBat?{batter:st.player.id}:'bowler';
var list=h('div','mmc-opts',{role:'radiogroup','aria-label':'The plan'});
var auto=cur&&cur.src==='assist';
list.appendChild(h('button','mmc-opt'+(auto?' is-on':''),{type:'button',role:'radio','aria-checked':auto?'true':'false',
on:{click:function(){setPlanUi(who,null);}}},
[h('span','mmc-opt-t',{text:'THE ASSISTANT\u2019S CALL'}),h('span','mmc-opt-s',{text:auto&&cur?'They have picked '+cur.name.toLowerCase()+'. They change it as the game goes.':'They pick for the phase, the batter and the score, and change it as the game goes.'})]));
presets.forEach(function(p){
var on= !!cur&&cur.id===p.id&&cur.src!=='assist';
list.appendChild(h('button','mmc-opt'+(on?' is-on':''),{type:'button',role:'radio','aria-checked':on?'true':'false',
on:{click:function(){setPlanUi(who,p.id);}}},
[h('span','mmc-opt-t',{text:upper(p.name)}),h('span','mmc-opt-s',{text:p.line})]));
});
body.appendChild(list);

var FLp=fieldsNow(),okF=FLp?FLp.list.filter(function(x){return x.ok;}):[];
if(cur&&okF.length&&planWords(cur.id)&&PLAN_IDS_C.indexOf(cur.id)>=0){
var cf=cur.field&&cur.field.custom?cur.field.custom:null;
var sP=sec(body,'THE PLAN\u2019S FIELD',cf?'Your own for this plan: '+(cur.field.name||'')+'.':'Its own. Or one of yours, with the plan\u2019s lengths and lines.');
var pg=h('div','mmc-tweaks',{role:'radiogroup','aria-label':'The plan\u2019s field'});
pg.appendChild(h('button','mmc-tw'+(!cf?' is-on':''),{type:'button',role:'radio','aria-checked': !cf?'true':'false',text:'ITS OWN',
on:{click:function(){setPlanUi(who,cur.id);}}}));
okF.forEach(function(x){
var on=cf===x.id;
pg.appendChild(h('button','mmc-tw'+(on?' is-on':''),{type:'button',role:'radio','aria-checked':on?'true':'false',text:x.name,
on:{click:function(){setPlanUi(who,{preset:cur.id,field:{custom:x.id}});}}}));
});
sP.appendChild(pg);
}

if(cur){
var s1=sec(body,'TACTICAL OUTLOOK',null);
s1.appendChild(h('p','mmc-oc-line',{text:cur.line||planWords(cur.id).line}));
if(planWords(cur.id).when)s1.appendChild(h('p','mmc-sec-note',{text:planWords(cur.id).when}));
(cur.notes||[]).slice(0,1).forEach(function(n){s1.appendChild(h('p','mmc-clash',{text:n}));});
var inF=FLp&&FLp.inForce;
if(inF&&inF.src!=='plan'&&cur.field&&cur.field.tweak&&cur.field.tweak.length)s1.appendChild(h('p','mmc-sec-note',{text:'Your own field stands: the plan\u2019s two moves wait for a preset.'}));
var fat=T.bowler&&T.bowler.fatigue?T.bowler.fatigue:null;
if(fat)s1.appendChild(h('p','mmc-sec-note',{text:upper(bw.short||'')+': '+fat.word.toLowerCase()+(fat.tired?pronM('. {He} will miss {his} lengths.',bw):'.')}));
}

var s2=sec(body,'ADVANCED',null);
if(!sh.adv){
s2.appendChild(h('button','btn btn-ghost btn-block',{type:'button',text:'BUILD YOUR OWN',on:{click:function(){sh.adv={objective:'pressure',length:'good',line:'off',variation:'none',execution:'consistent',field:'auto'};renderSheet();}}}));
}else{

var A=sh.adv,row=function(title,items,key){
s2.appendChild(h('div','mmc-adv-k',{text:title}));
var grp=h('div','mmc-tweaks',{role:'radiogroup','aria-label':title});
items.forEach(function(it){
var on=A[key]===it.id;
grp.appendChild(h('button','mmc-tw'+(on?' is-on':''),{type:'button',role:'radio','aria-checked':on?'true':'false',text:it.label,
on:{click:function(){A[key]=it.id;renderSheet();}}}));
});
s2.appendChild(grp);
};
row('OBJECTIVE',[{id:'wickets',label:'WICKETS'},{id:'pressure',label:'PRESSURE'},{id:'contain',label:'CONTAIN'},{id:'force',label:'FORCE A SHOT'}],'objective');
row('LENGTH',(type==='spin'?[]:[{id:'yorker',label:'YORKER'}]).concat([{id:'full',label:'FULL'},{id:'good',label:'GOOD'},{id:'short',label:'SHORT'}]).concat(type==='spin'?[]:[{id:'bouncer',label:'BOUNCER'}]),'length');
row('LINE',[{id:'stumps',label:'STUMPS'},{id:'off',label:'OFF'},{id:'wide',label:'WIDE'},{id:'leg',label:'LEG'}],'line');
row('VARIATION',type==='spin'?[{id:'none',label:'STOCK'},{id:'flight',label:'FLIGHT'}]:[{id:'none',label:'STOCK'},{id:'swing',label:'SWING'},{id:'slower',label:'SLOWER'}],'variation');
var FLa=fieldsNow(),myF=FLa?FLa.list.filter(function(x){return x.ok;}).map(function(x){return{id:'c:'+x.id,label:x.name};}):[];
row('FIELD',[{id:'auto',label:'BOOK'},{id:'attacking',label:fieldWord('attacking',type)},{id:'standard',label:fieldWord('standard',type)},{id:'defensive',label:fieldWord('defensive',type)}].concat(myF),'field');
row('EXECUTION',[{id:'consistent',label:'STICK TO IT'},{id:'adaptive',label:'ADAPT'},{id:'surprise',label:'SURPRISE'}],'execution');
s2.appendChild(h('button','btn btn-primary btn-block mmc-go',{type:'button',text:'SET THIS PLAN',on:{click:function(){
setPlanUi(who,{objective:A.objective,length:A.length,line:A.line,variation:A.variation,execution:A.execution,
field:A.field==='auto'?null: /^c:/.test(A.field)?{custom:A.field.slice(2)}:{preset:A.field,tweak:[]}});
}}}));
}

var s3=sec(body,'THE NEXT BALL',pronM('One ball, your way. {He} will try. {His} skill and {his} legs decide where it lands.',bw));
var nb=sh.nb||(sh.nb={});
var vars=type==='spin'?[['stock','STOCK'],['flight','FLIGHT'],['arm','ARM BALL'],['wrong','WRONG \u2019UN']]:[['yorker','YORKER'],['bouncer','BOUNCER'],['slower','SLOWER'],['outswing','AWAY SWING'],['inswing','INSWING']];
var tw=h('div','mmc-tweaks');
vars.forEach(function(v){
var on=nb.variation===v[0];
tw.appendChild(h('button','mmc-tw'+(on?' is-on':''),{type:'button','aria-pressed':on?'true':'false',text:v[1],on:{click:function(){nb.variation=on?null:v[0];renderSheet();}}}));
});
s3.appendChild(tw);
var nxt=T.next;
s3.appendChild(h('button','btn btn-secondary btn-block',{type:'button',text:nxt?'BOWL IT · '+upper(String(nxt.variation||nxt.length||nxt.line))+' IS ON':'BOWL IT NEXT BALL',
disabled: !nb.variation,on:{click:function(){
var r=null;
try{r=Mg().match.nextBall(S.mm,{variation:nb.variation});}catch(e3){r=null;}
if(r&&r.ok){sfx('ui_tap');closeSheet();txt(S.el.note,'Next ball: '+upper(nb.variation)+pronM('. {He} knows. The batter does not. Yet.',bw));}else renderSheet();
}}}));
}
function setPlanUi(who,plan){
var M=Mg(),r=null;
try{r=M.match.setPlan(S.mm,who,plan);}catch(e){r=null;}
sfx('ui_tap');
fieldBuild(true);kick();
renderSheet();
paintCtl();
saveSoon();
return r;
}


function scoutSheet(sh,body){
var M=tacApi(),id=sh.data&&sh.data.id,sc=null,bt=null;
try{sc=M?M.match.scout(S.mm,id):null;}catch(e){sc=null;}
txt(S.el.pTitle,'SCOUTING'+(sc?' · '+upper(sc.name):''));
if(!sc){body.appendChild(h('p','mmc-sec-note',{text:pronM('The analyst has nothing on {him} yet.',mPlayer(id))}));return;}
var conf=String(sc.confidence||'GUESSWORK').toUpperCase();
body.appendChild(h('div','mmc-sc-head',null,[h('span','mmc-badge mmc-badge--'+conf.toLowerCase(),{text:conf}),h('span','mmc-sec-note',{text:'Estimates. '+(conf==='HIGH'?pronM('The analysts have watched {him} a lot.',mPlayer(id)):conf==='FAIR'?'The analysts have seen enough to guess well.':'The analysts are guessing, with confidence.')})]));
var tl=h('div','mmc-traits');
var weak=null;
TRAITS.forEach(function(t){
var x=null;
(sc.traits||[]).forEach(function(y){if(y.trait===t[0])x=y;});
if(!x)return;
if(!weak||x.step<weak.step)weak=x;
var bar=h('span','mmc-tbar',{'aria-hidden':'true'});
for(var k= -2;k<=2;k++)bar.appendChild(h('i',k<=x.step?'is-on mmc-tb--'+(x.step+2):null));
tl.appendChild(h('div','mmc-trait',{role:'img','aria-label':t[1]+': '+x.word},[h('span','mmc-trait-k',{text:t[1]}),bar,h('span','mmc-trait-w',{text:x.word})]));
});
if(sc.now)tl.appendChild(h('div','mmc-trait',null,[h('span','mmc-trait-k',{text:'RIGHT NOW'}),h('span','mmc-tbar mmc-tbar--now',{'aria-hidden':'true'}),h('span','mmc-trait-w',{text:sc.now.word})]));
body.appendChild(tl);

var s1=sec(body,'THE ANALYST',null);
var bwType=null;
try{var bwE=FMx().currentBowler(fm());bwType=bwE?bwE.type:null;}catch(e2){bwType=null;}
if(weak&&weak.step<0){
var pid=TRAIT_PLAN[weak.trait],pw=planWords(pid);
if(pid==='spin_squeeze'&&bwType!=='spin')pid=null;
if((pid==='short_ball_trap'||pid==='death_yorkers'||pid==='new_ball_swing')&&bwType==='spin')pid='spin_squeeze';
s1.appendChild(h('p','mmc-oc-line',{text:heWord(weak.word,mPlayer(id))+'. That is the door.'}));
s1.appendChild(h('p','mmc-oc-line',{text:pid?'Try '+pw.name.toLowerCase().replace(/^the /,'the ')+pronM(' against {him}',mPlayer(id))+(pid!==TRAIT_PLAN[weak.trait]?': this bowler cannot do the other thing.':'.'):pronM('Bring on a spinner for {him}. This bowler is not one.',mPlayer(id))}));
if(pid&& !oursBat())s1.appendChild(h('button','btn btn-primary btn-block',{type:'button',text:'USE IT v '+upper(sc.name),on:{click:function(){setPlanUi({batter:id},pid);closeSheet();}}}));
}else s1.appendChild(h('p','mmc-oc-line',{text:'No obvious weakness. Patience is the plan.'}));

try{bt=M.match.battle(S.mm,id);}catch(e3){bt=null;}
if(bt&&bt.plans&&bt.plans.length){
var s2=sec(body,'THE BATTLE',null);
bt.plans.slice(0,3).forEach(function(p){
s2.appendChild(h('div','mmc-kv',null,[h('span','mmc-kv-k',{text:planWords(p.plan).name}),h('span','mmc-kv-v num',{text:p.balls+(p.balls===1?' BALL':' BALLS')})]));
s2.appendChild(h('p','mmc-sec-note',{text:battleLine(p,id)}));
});
}
}

function battleNote(TV){
var M=tacApi(),st=null,bt=null;
if(!M|| !TV.plan||typeof M.match.battle!=='function')return null;
try{st=FMx().striker(fm());bt=st&&st.player?M.match.battle(S.mm,st.player.id):null;}catch(e){bt=null;}
if(!bt|| !bt.plans)return null;
var p=null;
bt.plans.forEach(function(x){if(x.plan===TV.plan.id)p=x;});
if(!p||p.balls<6)return null;

var shots=p.shots||{},drives=(shots.drive|0)+(shots.cover|0)+(shots.straight|0),bits=[];
if(p.edges)bits.push(p.edges+(p.edges===1?' edge':' edges'));
if(p.beaten)bits.push(p.beaten+' beaten');
if(drives&&bits.length<2)bits.push(drives+(drives===1?' drive':' drives'));
if(p.runs&&bits.length<2)bits.push(p.runs+(p.runs===1?' run':' runs'));
var mood=moodOf(p,st.player.id);
return'v '+upper(st.short||st.name)+': '+p.balls+' balls'+(bits.length?', '+bits.slice(0,2).join(', '):'')+'. '+mood;
}
function battleLine(p,who){
var bits=[],shots=p.shots||{},drives=(shots.drive|0)+(shots.cover|0)+(shots.straight|0);
if(p.runs)bits.push(p.runs+(p.runs===1?' run':' runs'));
if(drives)bits.push(drives+(drives===1?' drive':' drives'));
if(p.edges)bits.push(p.edges+(p.edges===1?' edge':' edges'));
if(p.beaten)bits.push(p.beaten+' beaten');
if(p.leaves)bits.push(p.leaves+(p.leaves===1?' leave':' leaves'));
if(p.outs)bits.push(p.outs===1?'one wicket':p.outs+' wickets');
return(bits.length?bits.join(', ')+'. ':'')+moodOf(p,who);
}


var MOODS={
worked:['It worked.','It got {him}.','That plan has {his} wicket on it.','It did the job.','{He} fell for it.','The plan has a wicket to its name.',
'It worked, and {he} knows it.','That one paid off.'],
itchy:['{He} is getting itchy.','{He} is starting to fidget.','{He} is playing at things {he} should leave.','{He} looks uncomfortable.',
'{He} has been beaten enough to think about it.','{His} feet have stopped moving.','{He} is fishing.','{He} is not enjoying this.'],
waiting:['{He} is waiting for something to hit.','{He} is being patient. Or stuck.','{He} has not found a way through yet.','{He} is running out of patience, slowly.',
'{He} is blocking and waiting.','{He} cannot get it away.','{He} is waiting for a bad ball.','The dots are piling up on {him}.'],
on:['{He} has worked it out.','{He} has it figured out.','{He} is on top of it.','{He} is scoring off it freely.','{He} likes this plan.','{He} is making it look easy.',
'{He} has the measure of it.','{He} is reading it early.'],
even:['Nothing decided yet.','Too early to say.','No verdict yet.','Even so far.','Neither side ahead yet.','It could go either way.','Still level.','Nothing in it yet.']
};
function moodOf(p,who){
var k=p.outs?'worked':(p.edges|0)+(p.beaten|0)>=3?'itchy':p.balls>=12&&p.runs<p.balls*0.6?'waiting':p.runs>p.balls*1.3?'on':'even';
return pronM(MOODS[k][hashStr((S.mm?S.mm.key:'')+':'+(who||'')+':'+(p.plan||'')+':'+k)%MOODS[k].length],mPlayer(who));
}











var VIEW_KEY='tonk.mmc.view';
function viewPref(){try{return root.localStorage&&root.localStorage.getItem(VIEW_KEY)==='2d'?'2d':'3d';}catch(e){return'3d';}}
function setViewPref(v){try{if(root.localStorage)root.localStorage.setItem(VIEW_KEY,v==='2d'?'2d':'3d');}catch(e){}}
function potato(){return doc.documentElement.classList.contains('tier-potato');}
function lensApi(){
var G=TC.Game;
return G&&typeof G.watchStart==='function'&&typeof G.watchBall==='function'&&typeof G.setWatchLens==='function'?G:null;
}
function can3d(){return!potato()&& !!lensApi();}
var WARM_MS=30000;
function want3d(){return viewPref()==='3d'&&can3d();}
function lensOn(){return S.v3d==='on';}

function lensShows(){return S.v3d==='on'&&S.view==='field'&& !S.replayQ&& !S.setupFor&& !S.clipFull;}

function start3d(){
var G=lensApi(),mm=S.mm;
if(!G|| !mm||S.v3d==='warming'||S.v3d==='on')return;
S.v3d='warming';S.lensFails=0;S.warmLate=false;
applyLens();

var warmT=root.setTimeout(function(){
if(S.mm!==mm|| !S.open||S.v3d!=='warming')return;
S.v3d='failed';S.warmLate=true;
applyLens();
if(S.el){fieldBuild(false);paintBar();txt(S.el.note,'The 3D view couldn\'t start. The diagram shows everything.');frame();}
},WARM_MS);
var p=null;
if(!S.w3d){
S.w3d='starting';
try{p=G.watchStart({fm:mm.fm,hud:false,onLost:function(){if(S.mm===mm)lost3d();}});}catch(e){report(e,'watchStart');p=false;}
}else p=true;
if(S.el){paintBar();txt(S.el.note,'Warming up the 3D view. The ground is being built behind this screen.');}
Promise.resolve(p).then(function(ok){
root.clearTimeout(warmT);
if(S.warmLate){S.warmLate=false;if(ok&&S.mm===mm&&S.v3d==='failed')endWatch3d();return;}
if(S.mm!==mm|| !S.open||S.v3d!=='warming')return;
if(!ok){S.v3d='failed';S.w3d=false;applyLens();if(S.el){S.mir=mirNow();fieldBuild(false);paintBar();frame();txt(S.el.note,'The 3D view couldn\'t start. The diagram shows everything.');}return;}
S.v3d='on';S.w3d=true;
try{if(typeof G.setWatchCamera==='function')G.setWatchCamera('top');}catch(e2){report(e2,'setWatchCamera');}
lensCheck(mm,0);
if(S.view==='wagon')S.view='field';
S.lensKey='';
applyLens();
S.needSync=true;sync3d(true);
if(S.el){paintBar();paintTickerView();S.lastNote=null;paintCtl();}
},function(e3){report(e3,'watchStart');if(S.mm===mm&&S.v3d==='warming'){S.v3d='failed';S.w3d=false;applyLens();if(S.el){fieldBuild(false);paintBar();frame();}}});
}





var LENS_LOST={ms:3000,frames:60,fps:20,maxMs:8000};
function lensCheck(mm){
var t0=now(),ticks=0,done=false;
var tick=function(){if(!done){ticks++;raf(tick);}};
raf(tick);
var look=function(){
var G=lensApi(),w=null;
if(S.mm!==mm|| !S.open||S.v3d!=='on'|| !lensShows()||doc.visibilityState!=='visible'){done=true;return;}
try{w=G&&typeof G.watchState==='function'?G.watchState():null;}catch(e){w=null;}
if(!w||typeof w.lensFrames!=='number'||w.lensFrames>0){done=true;return;}
var t=now()-t0;
if((t>=LENS_LOST.ms&&ticks>=Math.max(LENS_LOST.frames,LENS_LOST.fps*t/1000))||t>=LENS_LOST.maxMs){done=true;lost3d();return;}
root.setTimeout(look,500);
};
root.setTimeout(look,1500);
}

function stop3d(){
var was=S.v3d;
S.v3d='off';
if(S.view==='wagon')S.view='field';
applyLens();
if(was==='on'||was==='warming')endWatch3d();
}

function lost3d(){
if(S.v3d==='off'||S.v3d==='failed')return;
stop3d();
S.v3d='failed';
if(CE().cam>1)CE().cam=1;
if(!S.el)return;
S.mir=mirNow();fieldBuild(false);paintBar();paintTickerView();frame();
txt(S.el.note,'The 3D view has stopped. The diagram shows everything.');
}



function diagramOk(){return S.v3d==='failed'|| !want3d();}
function show2d(){return diagramOk()||S.view!=='field'|| !!S.setupFor;}


function applyLens(){
var E=S.el,G=lensApi(),on= !!(E&&S.open&&lensShows());
if(!E)return;
tog(E.scr,'is-lens',on);
tog(E.scr,'no-2d',!on&& !show2d());
tog(E.scr,'is-warm',!on&&S.v3d==='warming'&& !show2d());
if(on&&S.cv){
var r=E.fbox.getBoundingClientRect(),s=E.scr.getBoundingClientRect(),hs=E.hole.style;
hs.left=(r.left-s.left)+'px';hs.top=(r.top-s.top)+'px';hs.width=r.width+'px';hs.height=r.height+'px';
var key=[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)].join(',');
if(S.lensKey!==key){
S.lensKey=key;
try{G.setWatchLens({left:r.left,top:r.top,width:r.width,height:r.height,round:false});}catch(e){report(e,'setWatchLens');}
}
frame();
}else if(S.lensKey){
S.lensKey='';
try{if(G)G.setWatchLens(null);}catch(e2){report(e2,'setWatchLens');}
frame();
}
if(on&& !S.lensWas)coverOn();
else if(!on)coverOff();
S.lensWas=on;
}





var COVER_MS=9000;
function gameScreenUp(){return!!doc.querySelector('.tc-screens > .tc-screen');}
function coverOn(){
var E=S.el;
if(!E)return;
tog(E.scr,'is-cover',true);
S.coverT0=now();
if(S.coverRaf)return;
var step=function(){
S.coverRaf=0;
if(!S.open|| !S.el|| !S.el.scr.classList.contains('is-cover'))return;
var w=null,G=lensApi();
try{w=G&&typeof G.watchState==='function'?G.watchState():null;}catch(e){w=null;}
var drawn= !w||typeof w.lensFrames!=='number'||w.lensFrames>=2;
if((drawn&& !gameScreenUp())||now()-S.coverT0>COVER_MS){coverOff();return;}
S.coverRaf=raf(step);
};
S.coverRaf=raf(step);
}
function coverOff(){
var E=S.el;
if(S.coverRaf){caf(S.coverRaf);S.coverRaf=0;}
if(E)tog(E.scr,'is-cover',false);
}

function cueTick(){
var E=S.el;
S.cueT=0;
if(!E|| !S.open)return;
var w=null,G=lensApi(),dark=false;
if(lensShows()&&(S.reel||S.run||S.clip)){try{w=G&&typeof G.watchState==='function'?G.watchState():null;}catch(e){w=null;}}
dark= !!(w&&(w.dip==='dark'||(w.mode==='loading'&& !w.playing)));
if(dark&& !S.darkAt)S.darkAt=now();
if(!dark)S.darkAt=0;
var cue=dark&&now()-S.darkAt>=400?(S.reel?'CUEING THE REPLAY':'SWAPPING ENDS'):'';
if(E.fbox.getAttribute('data-cue')!==cue){attr(E.fbox,'data-cue',cue);tog(E.fbox,'is-cue',!!cue);}
if(lensShows()&&(S.reel||S.run||S.clip||cue))S.cueT=root.setTimeout(cueTick,200);
}
function cueArm(){if(!S.cueT&&S.open)S.cueT=root.setTimeout(cueTick,200);}


function sync3d(force){
var G=lensApi();
if(!G|| !lensShows()||typeof G.watchSync!=='function'|| !S.needSync)return;
var t=now();
if(!force&&t-S.syncAt<250)return;
S.syncAt=t;S.needSync=false;
try{G.watchSync();}catch(e){report(e,'watchSync');}
}

function skip3d(){var G=TC.Game;try{return!!(G&&typeof G.watchSkip==='function'&&G.watchSkip());}catch(e){report(e,'watchSkip');return false;}}





function settlePending(m){
var M=Mg(),c=m&&m.centre;
if(!c)return;
var hp=c.hpend,pd=c.pend;
if(hp){try{if(TC.Game&&typeof TC.Game.applyPending==='function')TC.Game.applyPending(m.fm,hp);}catch(e){report(e,'hpend');}}
if(pd&&pd.br&&M){try{M.match.apply(m,{ballResult:pd.br,at:pd.at,agg:pd.agg});}catch(e2){report(e2,'pend');}}
delete c.hpend;delete c.pend;
}
function open(o){
o=o||{};
var M=Mg();
if(!M|| !o.mm|| !o.mm.fm)return false;
if(S.open)close();
S.o=o;S.mm=o.mm;S.mgr=o.mgr||null;
ensureCentre(S.mm);


settlePending(S.mm);
if(S.mm.human){try{M.match.handBack(S.mm);}catch(e){}}
else if(S.mm.fm.human)delete S.mm.fm.human;
S.clip=null;S.w3d=false;S.aInts=[];S.instPlan=null;S.simTxt='';S.lineMsg=null;S.tlKey='';S.capFor=null;S.dbKey='';

if(!S.lines||Object.keys(S.lines.memo).length>3000)S.lines={memo:{},recent:S.lines?S.lines.recent:{}};

var RB=S.mm.centre.rb;
S.overBalls=rbItems(RB.cur);
S.lastOverBalls=rbItems(RB.last);
S.rbField='';
if(!S.lastOverBalls.length)S.lastOverBalls=null;
S.replayQ=null;S.replayT=0;S.setupFor=null;S.setupT=0;
if(S.unInt){try{S.unInt();}catch(e4){}}
S.unInt=typeof M.match.on==='function'?M.match.on(S.mm,'interrupt',function(it){(S.aInts||(S.aInts=[])).push(it);}):null;
build();
S.open=true;
S.hid=false;S.relayDue=false;
S.run=null;S.an=null;S.keep=null;S.glide=null;S.modalQ=[];S.sheet=null;S.card=null;S.pendCards=[];
S.saveAt=0;S.lay='';S.size='';S.wagInn= -2;S.anyFrame=false;
S.el.sheet.hidden=true;S.el.card.hidden=true;
attach();
S.mir=mirNow();
S.redBall=isTest();
relayout(true);
paint();
frame();
raf(function(){raf(remeasure);});
root.setTimeout(remeasure,700);

S.v3d='off';S.lensKey='';S.clipFull=false;
if(o.play&& !fm().result){

raf(function(){if(S.open&&S.mm===o.mm&& !S.run&& !humanOn()){if(canPlay()&&live())playTheMatch();else noteCard('NOT NOW','The 3D match is not available here. The centre has it, every ball still played.');}});
}else if(want3d())start3d();

if(!o.play&& !fm().result&& !(num(fm().balls,0)>0))derbyNote();
if(fm().result){queueModal('result');showModalNext();}
return true;
}
function close(){
if(!S.open)return;
if(TC.ManagerFieldUI&&TC.ManagerFieldUI.isOpen&&TC.ManagerFieldUI.isOpen())TC.ManagerFieldUI.close(true);
if(S.instPlan)instApply(S.run,Mg());
if(S.reel){S.reel.after=null;reelEnd();}
simBarOff();
skipHint(false);
hideBanner();
clearTimeout(S.skipT);S.skipT=0;
clearTimeout(S.cueT);S.cueT=0;S.darkAt=0;
stopReplay(false);
stop3d();

if(typeof S.h5Un==='function'){try{S.h5Un();}catch(e1){}S.h5Un=null;}
if(S.unInt){try{S.unInt();}catch(e0){}S.unInt=null;}
if(S.clip)clipDone();
endWatch3d();
showLayer(true);
if(S.an){S.an.t=S.an.dur;endAnim(true);}
S.run=null;
flushSave();
S.open=false;
S.hid=false;S.relayDue=false;
if(S.raf){caf(S.raf);S.raf=0;}
clearTimeout(S.press);
clearTimeout(S.netTo);S.netTo=0;S.netN=0;
S.hold.forEach(function(H){try{H.cancel();}catch(e){}});
S.hold=[];
S.sheet=null;S.card=null;S.bubble=null;
if(S.el){S.el.sheet.hidden=true;S.el.card.hidden=true;}
detach();
}
function leave(){
var o=S.o||{},m=S.mm;
saveNow();
close();
if(typeof o.onLeave==='function'){try{o.onLeave(m);}catch(e){report(e,'onLeave');}}
}
function end(){
var o=S.o||{},m=S.mm;
saveNow();
close();
if(typeof o.onEnd==='function'){try{o.onEnd(m);}catch(e){report(e,'onEnd');}}
}
function back(){
if(!S.open)return false;
if(TC.ManagerFieldUI&&TC.ManagerFieldUI.isOpen&&TC.ManagerFieldUI.isOpen()){TC.ManagerFieldUI.back();return true;}
if(S.sheet){
var nm=S.sheet.name;
if(nm==='result')end();
else if(nm==='call')callPick(null);
else closeSheet(true);
if(nm==='innings'&&S.sheet&&S.sheet.name==='innings')closeSheet(true);
return true;
}
if(S.bubble){S.bubble=null;frame();return true;}
if(S.reel){reelSkip();return true;}
if(S.replayQ){stopReplay(true);return true;}
if(S.run){stopRun('user');return true;}
if(S.card){cardOff();return true;}
openSheet('leave',{modal:true});
return true;
}
function action(a){
if(!S.open)return false;
if(a!=='confirm'&&a!=='skip')return false;
if(S.sheet)return false;
if(S.reel){reelTap();return true;}
if(S.clip&&S.clip.lens){skip3d();return true;}

if(S.replayQ){if(S.an)S.an.t=S.an.dur;else if(S.setupT)setupEnd();return true;}
if(S.card&& !S.run){cardOff();return true;}
if(S.an){S.an.t=S.an.dur;return true;}
if(!S.run)return press('ball');
return false;
}


function debugOpen(o){
o=o||{};
var M=Mg(),Sim=TC.Sim;
if(!M|| !Sim)return false;
var fmt=o.format==='TEST'||o.format==='ODI'?o.format:'T20';
var A=null,B=null,RD=TC.RealData,PD=TC.ProData;
try{
if(o.real!==false&&RD&&PD&&typeof RD.xiFor==='function'){A=null;}
}catch(e){A=null;}
var lvl=fmt==='T20'?'domestic':'international';

var nA=o.names&&o.names[0]?String(o.names[0]):'',nB=o.names&&o.names[1]?String(o.names[1]):'';
A=A||Sim.makeTeam({id:'EAS',name:nA||'Eastern Cape',short:nA||'EAS',level:lvl,strength:0.62,seed:11,kit:{shirt:'#1F4E9C',accent:'#F2C230'}});
B=B||Sim.makeTeam({id:'BOL',name:nB||'Boland',short:nB||'BOL',level:lvl,strength:0.6,seed:22,kit:{shirt:'#B81E2A',accent:'#F4ECD8'}});
if(!A.kit|| !A.kit.shirt)A.kit={shirt:'#1F4E9C',accent:'#F2C230'};
if(!B.kit|| !B.kit.shirt)B.kit={shirt:'#B81E2A',accent:'#F4ECD8'};
var mmx=null;
try{mmx=M.match.create({teamA:A,teamB:B,format:fmt,seed:num(o.seed,7),battingFirst:o.battingFirst||'A',tac:o.tac?{}:null});}catch(e2){report(e2,'debugOpen');return false;}

if(o.impact&&fmt==='T20'&&FMx().qaImpact){try{FMx().qaImpact(mmx.fm,{human:'A'});}catch(e4){report(e4,'debugOpen.impact');}}
if(o.watch){ensureCentre(mmx);mmx.centre.watch=o.watch;}
if(o.balls>0){
ensureCentre(mmx);
for(var i=0;i<o.balls&& !mmx.fm.result;i++){
var pre={mir:false,inn:mmx.fm.current},F=FMx(),st=F.striker(mmx.fm);
pre.mir= !!(st&&st.player&&st.player.bat==='L');
var pl=M.match.plan(mmx);if(!pl)break;
var ev=M.match.apply(mmx,pl);if(!ev)break;
S.mm=mmx;afterBall(pl,ev,pre);S.pendCards=[];
}
}

try{if(TC.UI&&typeof TC.UI.showScreen==='function')TC.UI.showScreen('none');}catch(e3){}
return open({mm:mmx,onEnd:function(){},onLeave:function(){},qa:true});
}
function state(){
var A=S.an;
return{open:S.open,lay:S.lay,size:S.size,watch:watch().id,pace:pace(),cam:CE().cam,run:S.run?{kind:S.run.kind,count:S.run.count,stop:S.run.stop}:null,
anim:A?{hl:A.hl,t:Math.round(A.t*100)/100,dur:Math.round(A.dur*100)/100}:null,glide: !!S.glide,card:S.card?S.card.kind:null,
sheet:S.sheet?S.sheet.name:null,modalQ:S.modalQ.slice(),raf: !!S.raf,score:fm()?(inn()?inn().runs+'/'+inn().wickets+' '+oversOf(inn().balls):''):null,
result:fm()&&fm().result?fm().result.text:null,wagon:S.wagN/3,h3d:cam3d(),h5:canPlay(),v3d:S.v3d,lens:lensShows(),view:S.view,
inn:fm()?fm().current:null,cardInn:S.card&&S.card.inn!==undefined?S.card.inn:null,recap:S.recapI>=0?S.recapI:null,
taps:{skipped:S.tapN|0,guarded:S.tapIgn|0},
reel:S.reel?{i:S.reel.i,n:S.reel.items.length,mode:S.reel.mode,label:S.el?S.el.reelL.textContent:''}:null};
}

function perf(){
var P=S.perf,out={frames:P.frames,drawAvgMs:P.frames?Math.round(P.drawMs/P.frames*1000)/1000:0,drawMaxMs:Math.round(P.maxMs*1000)/1000,maxMs:{}};
for(var k in P.job)if(has(P.job,k))out.maxMs[k]=Math.round(P.job[k]*100)/100;
return out;
}
function perfReset(){S.perf={frames:0,drawMs:0,maxMs:0,job:{}};}
function pm(key,t0){var P=S.perf,d=now()-t0;if(!P.job)P.job={};if(!(P.job[key]>=d))P.job[key]=d;}





function reelOf(mmx,list,o){
o=o||{};
var keep=S.mm;
S.mm=mmx;
try{
ensureCentre(mmx);
var w0=mmx.centre.watch;
if(o.watch)mmx.centre.watch=o.watch;
var R=runOf({kind:o.kind||'over',n:o.n||1});
if(R.picks)(list||[]).forEach(function(x){var pre={mir:false,inn:x.ev.inn,sm:x.sm||null};pre.why=whyOf(x.planned,x.ev);pickInto(R,x.planned,x.ev,pre);});
mmx.centre.watch=w0;
return(R.picks||[]).map(function(x){return{ev:x.ev,why:x.why};});
}finally{S.mm=keep;}
}
var api={
open:open,close:close,isOpen:function(){return S.open;},back:back,action:action,_reel:reelOf,_shown:shown,


_story:{of:function(f){var F=FMx();return storyNow(f,F&&f?F.currentInnings(f):null);},set:function(on){NUMBERS.story= !!on;return NUMBERS.story;},on:function(){return NUMBERS.story;}},
_finish:{close:function(f){var F=FMx();return closeOf(f,F&&f?F.currentInnings(f):null);},words:function(f){var F=FMx();return finishWords(f,F&&f?F.currentInnings(f):null);}},
refresh:function(){if(!S.open)return;S.mir=mirNow();fieldBuild(true);paint();kick();},
state:state,perf:perf,perfReset:perfReset,debugOpen:debugOpen,WATCH:WATCH,PACES:PACES,

drawChart:drawChart,
debug:{
ball:function(){return press('ball');},over:function(){return press('over');},run:function(kind,n){return press(kind,n);},
stop:function(){stopRun('user');},watch:function(id){CE().watch=id;paintBar();return watch().id;},

agg:function(kind,lv){
var M=Mg(),f=fm(),n=0;
if(!M|| !f)return 0;
((f.teams[S.mm.side]||{}).players||[]).forEach(function(p){try{if(M.match.setAggression(S.mm,kind,p.id,lv).ok)n++;}catch(e){}});
S.lastNote=null;paintCtl();paintLine();
return n;
},

line:function(){var E=S.el;return E?{line:E.tline.textContent,ball:E.dRows.ball.row.hidden?null:E.dRows.ball.v.textContent,cap:E.dRows.cap.row.hidden?null:E.dRows.cap.v.textContent}:null;},
stopW:function(on){CE().stopW= !!on;return CE().stopW;},prompts:function(on){CE().prompts= !!on;return CE().prompts;},
pace:function(p){CE().pace=p;return pace();},sheet:function(name,tab){return openSheet(name,tab?{tab:tab}:null);},

fieldEditor:function(o){return openFieldEditor(o||null);},
modal:function(kind){queueModal(kind);showModalNext();return S.sheet?S.sheet.name:null;},

replayBest:function(){var list=S.lastOverBalls||S.overBalls||[],rp=replayPick(list);if(!rp)return false;replay([rp],null);return true;},

replayOver:function(){var list=S.lastOverBalls||[];if(list.length<2)return false;replay(list.map(function(x){return{ball:x.ball,ev:x.ev,pre:x.pre,hl:false};}),null);return true;},
replayWicket:function(){var rp=replayPick(S.lastOverBalls||[]);if(!rp|| !rp.ev.wicket)return false;replayWicket(rp,null);return{setup: !!S.setupFor,plan:S.setupFor?S.setupFor.plan:null,n:S.setupFor?S.setupFor.n:0};},

reopen:function(){var o=S.o;if(!o|| !S.mm)return false;S.mm.centre.rb=JSON.parse(JSON.stringify(S.mm.centre.rb));close();S.overBalls=[];S.lastOverBalls=null;return open(o);},
rbSize:function(){return S.mm?{bytes:JSON.stringify(S.mm.centre.rb).length,cur:S.mm.centre.rb.cur.length,last:S.mm.centre.rb.last.length}:null;},
overCard:function(){return openSheet('over');},
play:function(){playTheMatch();return humanOn();},
reelSkip:function(){reelSkip();return!S.reel;},reelTap:function(){reelTap();return true;},
cam:function(n){setCam(n);return CE().cam;},

reopenPlay:function(){var o=S.o;if(!o)return false;close();o.play=true;var ok=open(o);o.play=false;return ok;},
replayCard:function(){var list=S.lastOverBalls||[],rp=replayPick(list);if(!rp)return false;replayBest([rp],null,!!rp.ev.wicket);return S.reel?S.reel.mode:S.replayQ?'2d':null;},
lastOver:function(){return(S.lastOverBalls||[]).map(function(x){return x.ev.wicket?'W':x.ev.extrasType==='wide'?'wd':String(x.ev.runs|0);}).join(' ');},
card:function(kind){
var f=fm(),i=inn();
if(!f|| !i)return false;

if(kind==='wicket'){
var lw=null;
(S.mm.log||[]).forEach(function(e){if(e.wicket&&e.inn===f.current)lw=e;});
if(lw){showCard({kind:'wicket',ev:lw,inn:lw.inn});S.cardT=0;return true;}
}
var bat=i.batters[i.strikerIdx],ev={inn:f.current,batter:bat?bat.short:'BATTER',batterId:bat&&bat.player?bat.player.id:null,bowler:'BOWLER',bowlerId:null,events:[],
wicket:kind==='wicket'?{how:'caught',batterId:bat&&bat.player?bat.player.id:null,batter:bat?bat.short:'BATTER',text:'c Longname-Fieldsman b Somebody'}:null,
commentary:'He has hit that straight to the one man who was not asleep.'};

var qr={k:'hs',sc:'c',name:bat?bat.short:'BATTER',fig:'118*',stamp:'CLUB RECORD',what:'The highest T20 score for Eastern Cape in your time.',was:'THE OLD ONE: 104 · LONGNAME-FIELDSMAN · SEASON 12'};
if(kind==='record'){showCard({kind:'record',ev:ev,inn:f.current,rec:qr});S.cardT=0;return true;}
if(kind==='hundred-record'){qr.sc='p';qr.stamp='COMPETITION RECORD';qr.what='The highest score in the T20 Championship, Division 1 since season 1.';showCard({kind:'hundred',ev:ev,inn:f.current,rec:qr});S.cardT=0;return true;}
if(kind==='fivefor'){var b0=i.bowlers[i.bowlerIdx]||i.bowlers[0];showCard({kind:'fivefor',ev:ev,bowler:{short:b0?b0.short:'BOWLER',balls:24,maidens:1,runs:23,wickets:5},inn:f.current});}
else showCard({kind:kind,ev:ev,inn:f.current});
S.cardT=0;
return true;
},
hideCard:hideCard,lay:function(){return S.lay;},view:function(v,f){if(f)S.mm.centre.pmf=f;setView(v);return S.view;},
intr:function(lvl){CE().intr=lvl;return CE().intr;},

overBanner:function(){return overBanner();},

lastOverFacts:function(){var L=S.lastOverBalls||[];return L.length?{big:overBig(L),note:overNote(L),over:L[0].ev.over+1,banner: !!(S.el&& !S.el.oBan.hidden)}:null;},

centre:function(){return S.mm?S.mm.centre:null;},

innings:function(){var f=fm();return f?f.innings.filter(Boolean).map(function(I){return{runs:I.runs,wickets:I.wickets,balls:I.balls,side:I.battingSide};}):[];},

overDetails:function(){overDetails();return S.sheet?S.sheet.name:null;},

keyTap:function(){var b=S.el?S.el.layer.querySelector('.mmc-oc-keytap'):null;if(!b)return false;b.click();return S.keyLast||true;},
keyLast:function(){return S.keyLast||null;},

derby:function(d){if(!S.mm)return false;S.mm.derby=d||{name:'THE PEACH AND ORANGE DERBY',say:'the Peach and Orange Derby',team:'Florida Lunchboxes',opp:'Georgia Postmen',line:'Georgia Postmen have come here four times without a win. They have looked into it.'};return derbyNote();},

finCard:function(){return finishCard({kind:'over',finRest:false});},

finDone:function(){return!!(S.mm&&S.mm.centre&&S.mm.centre.fin);},

finTap:function(which){var b=S.el?S.el.card.querySelector(which==='play'?'.mmc-fin-go':'.mmc-fin-no'):null;if(!b)return false;b.click();return true;},
intrCard:function(){showCard({kind:'intr',intr:{kind:'partnership',level:'key',line:'The stand is past fifty. They look settled. Too settled.',suggest:{kind:'field',args:'attacking',label:'FIELD: '+fieldWord('attacking'),local:true}},inn:fm().current});S.cardT=0;showCardGo(true);return true;},closeSheet:function(){if(S.sheet){S.sheet.modal=false;closeSheet(true);}}
}
};
TC.ManagerCentre=api;



(function qa(){
var p=TC.Params||{};
if(!p.mgrCentre)return;
if(p.mgrView==='2d'||p.mgrView==='3d')setViewPref(p.mgrView);
var tries=0;
var go=function(){
tries++;
var UI=TC.UI,ready=UI&&typeof UI.currentScreen==='function'&&UI.currentScreen()==='title'&&Mg();
if(!ready){if(tries<120)root.setTimeout(go,250);return;}
debugOpen({format:upper(p.mgrCentre),seed:num(Number(p.mgrSeed),7),watch:p.mgrWatch?String(p.mgrWatch):null,balls:num(Number(p.mgrSim),0),tac:String(p.mgrTac)==='1',battingFirst:p.mgrBowl?'B':'A',impact:String(p.mgrImpact)==='1'});
};
root.setTimeout(go,400);
})();
})(typeof window!=='undefined'?window:globalThis);
