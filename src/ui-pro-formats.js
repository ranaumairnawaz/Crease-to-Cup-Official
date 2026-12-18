






















(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,tap=K.tap,label=K.label,upper=K.upper,str=K.str,arr=K.arr;
var FUI={};

function Pro(){return TC.Pro||null;}
function view(p){var P=Pro();try{return P&&typeof P.formats==='function'?P.formats(p):null;}catch(e){return null;}}
function batting(p){var P=Pro();try{return P&&typeof P.batting==='function'?P.batting(p):null;}catch(e){return null;}}
function paths(p){var P=Pro();try{return P&&typeof P.paths==='function'?P.paths(p):null;}catch(e){return null;}}
function ui(){var st=K.state();return st.ui.plans||(st.ui.plans={open:null,mode:null});}

function slot(n){return typeof K.batSlot==='function'?K.batSlot(n):(n<=2?'OPENING · NO. '+n:'AT NO. '+n);}
var CHIP={TEST:'TEST',ODI:'ODI',T20I:'T20I',INTL:'ALL',TPL:'TPL'};
var WHO={TEST:'Five days, red ball, whites.',ODI:'Fifty overs a side.',T20I:'Twenty overs, all of them in a hurry.',
INTL:'Tests, ODIs and T20Is at once.',TPL:'The franchise league: the floodlights and the novelty cheques.'};


function newThisSeason(p,why){
if(!p.flags||typeof p.flags!=='object')p.flags={};
var at=p.flags.plansNewAt;
if(!at||typeof at!=='object')at=p.flags.plansNewAt={};
var s=typeof p.season==='number'?p.season:1;
if(typeof at[why]!=='number')at[why]=s;
return s<=at[why];
}
FUI._newThisSeason=newThisSeason;

FUI.tile=function(p){
var v=view(p),b=batting(p);
if(!v|| !p||p.retired|| !b||b.why==='school')return{show:false,sub:''};


var pv=paths(p),fl=p.flags||{},isNew= !fl.plansBat||(!!v.open&& !fl.plansFmt)||(!!(pv&&pv.open)&& !fl.plansPath);


if(isNew)isNew=newThisSeason(p,!fl.plansBat?'bat':(!!v.open&& !fl.plansFmt)?'fmt':'path');

var xs=TC.ProXroadsUI&&typeof TC.ProXroadsUI.tileSub==='function'?TC.ProXroadsUI.tileSub(p):null;
if(xs)return{show:true,isNew:isNew,sub:xs};
var T=b.ask&&b.ask.trial&& !b.ask.trial.done?b.ask.trial:null;
if(T)return{show:true,isNew:isNew,sub:'BATTING TRIAL · '+T.n+' OF '+T.of};
var gone=arr(v.rows).filter(function(r){return r.retired&&r.id!=='INTL';}).map(function(r){return r.id==='TPL'?'TPL':upper(r.short);});
if(gone.length)return{show:true,isNew:isNew,sub:'RETIRED: '+gone.join(' · ')};

if(pv&&pv.next)return{show:true,isNew:isNew,sub:'FROM SEASON '+pv.nextSeason+': '+pv.nextName};
if(pv&&pv.id!=='all')return{show:true,isNew:isNew,sub:'YOUR PLAN: '+pv.name};


if(pv&&pv.open&& !fl.plansPath&&newThisSeason(p,'path'))return{show:true,isNew:isNew,sub:'CHOOSE YOUR CAREER PLAN'};
return{show:true,isNew:isNew,sub:v.open?'WHERE YOU BAT · THE FORMATS':b.open?'WHERE YOU BAT · YOUR SIDE':slot(b.now)};
};

FUI.seen=function(p){
if(!p)return;
var v=view(p);
if(!p.flags||typeof p.flags!=='object')p.flags={};
p.flags.plansBat=1;
if(v&&v.open)p.flags.plansFmt=1;
var pv=paths(p);
if(pv&&pv.open)p.flags.plansPath=1;
K.act('onUiSave',[],function(){});
};



FUI.sayNo=function(p,o){
var P=Pro(),I=P&&typeof P.declineInfo==='function'&&o&&o.id!==undefined?P.declineInfo(p,o.id):null,U=ui();
if(!I)return null;
var accept= /^GO INTO/.test(I.word)||String(o.slot).indexOf('lg:')===0||o.slot==='franchise'?'TAKE THE RETENTION':null;
if(accept&& !/retention/i.test(str(o.blurb)))accept=null;
if(!I.can)return{el:h('p','pfm-no-why',{'data-fid':'decline-why',text:I.why}),open:false,accept:accept};
if(U.no!==o.id)return{el:btn('btn-secondary btn-block pfm-no',[h('span',null,{text:I.word})],function(){U.no=o.id;K.refresh();},{fid:'decline-'+o.id,label:I.word+': '+str(o.teamName)}),open:false,accept:accept};
return{open:true,accept:accept,el:h('div','pfm-confirm',{role:'group','aria-label':I.q},[
h('p','pfm-confirm-q',{text:I.q}),whatList(I.lines),
h('div','pfm-confirm-btns',null,[
btn('btn-secondary pfm-keep',[h('span',null,{text:I.no})],function(){U.no=null;K.refresh();},{fid:'decline-keep'}),
btn('btn-primary pfm-go'+(I.yes.length>12?' pfm-go--long':''),[h('span',null,{text:I.yes})],function(){
U.no=null;
K.act('onDeclineOffer',[o.id],function(res){if(res)return;try{P.declineOffer(p,o.id);}catch(e){}K.refresh();});
},{fid:'decline-go',label:I.yes+': '+str(o.teamName)})
])])};
};



function fold(id,title,sub,build){
var U=ui(),open= !!U.all||U.fold===id;
var row=tap('pfm-fold'+(open?' is-open':''),{'data-fid':'plans-fold-'+id,'aria-expanded':open?'true':'false','aria-label':title+(sub?', '+sub:'')},[
h('span','pfm-fold-t',null,[h('b',null,{text:title}),sub?h('small','num',{text:sub}):null]),icon('next','pfm-fold-ic')],function(){
U.fold=open?null:id;U.all=false;U.open=U.mode=U.path=U.side=null;
K.refresh();
});
return open?[row,h('div','pfm-fold-body',{'data-fid':'plans-body-'+id},build())]:[row];
}

FUI._openAll=function(on){ui().all= !!on;};



function askMove(ref,p){
ui().side=null;
K.act('onAskMove',[ref],function(res){var P=Pro();if(res){K.refresh();return;}try{if(ref)P.askMove(p,ref);else P.cancelMove(p);}catch(e){}K.refresh();});
}
function movePlan(p){var P=Pro();return P&&typeof P.movePlan==='function'?P.movePlan(p):null;}
function sideSub(M){return M.here?upper(M.hereName)+(M.ask?' · MOVE ASKED FOR':''):'NO PROVINCE YET';}
function sideSection(p,M){
var U=ui(),out=[];
if(M.here)out.push(h('div','pfm-bat-now',null,[h('b',null,{text:upper(M.hereName)}),
h('span',null,{text:typeof M.until==='number'&&M.until>p.season?'Your contract runs to the end of season '+M.until+'.':'Your contract ends with this season. A new offer comes then.'}),
TC.ProStandingUI?TC.ProStandingUI.sideLine(p):null]));
if(!M.can)out.push(h('p','sec-note pfm-intro',{text:M.line}));
else if(M.ask){
out.push(h('p','pfm-bat-asked pfm-bat-asked--yes',{'data-fid':'move-asked'},[h('b',null,{text:'YOU ASKED FOR '+upper(M.ask.name)}),
h('span',null,{text:M.ended?'Their offer is on CONTRACTS. Sign it to go, or stay where you are.':'Their offer comes at the end of this season. You can sign it then, or stay where you are.'})]));
out.push(h('div','pfm-row-foot pfm-side-foot',null,[M.ended?btn('btn-secondary btn-sm pfm-act',[h('span',null,{text:'SEE CONTRACTS'})],function(){K.open('offers',{});},{fid:'move-contracts'}):null,
btn('btn-secondary btn-sm pfm-act',[h('span',null,{text:'TAKE IT BACK'})],function(){askMove(null,p);},{fid:'move-cancel'})]));
}else{
out.push(h('p','sec-note pfm-intro',{text:'Ask one province for a place. '+(M.ended?'It makes you an offer now':'It makes you an offer at the end of this season')+', and you sign it or stay.'}));
out.push(h('ul','pfm-sides',{'data-fid':'move-sides'},arr(M.sides).filter(function(s){return!s.here;}).map(function(s){
var can=s.will&& !s.refused;
var st=s.refused?'YOU SAID NO THIS SEASON':s.released?'LET YOU GO · NEEDS A GOOD SEASON FROM YOU':s.will?'HAS A PLACE FOR YOU':'WANTS OVR '+s.need+' · YOU ARE '+M.ovr;
var top=h('div','pfm-side-top',null,[K.crest({name:s.name,short:s.short,kit:s.kit,ref:s.ref},'pfm-side-crest','domestic'),
h('span','pfm-side-t',null,[h('b',null,{text:upper(s.name)}),h('small','num'+(can?' is-yes':''),{text:st})]),
can&&U.side!==s.ref?btn('btn-secondary btn-sm pfm-side-ask',[h('span',null,{text:'ASK'})],function(){U.side=s.ref;K.refresh();},{fid:'move-ask-'+s.ref.replace(':','-'),label:'Ask '+s.name+' for a place'}):null]);
return h('li','pfm-side'+(can?'':' is-off'),null,[top,can&&U.side===s.ref?h('div','pfm-confirm',{role:'group','aria-label':'Confirm: ask '+s.name},[
h('p','pfm-confirm-q',{text:'Ask '+s.name+' for a place?'}),
whatList(['Two seasons, at the pay of a plain renewal.',M.loses,'Nothing is signed until you sign it. If you leave the offer alone, you stay.']),
h('div','pfm-confirm-btns',null,[
btn('btn-secondary pfm-keep',[h('span',null,{text:'NOT NOW'})],function(){U.side=null;K.refresh();},{fid:'move-keep'}),
btn('btn-primary pfm-go',[h('span',null,{text:'ASK'})],function(){askMove(s.ref,p);},{fid:'move-go',label:'Ask '+s.name})])]):null]);
})));
}

var f=p.contracts&&p.contracts.franchise;
if(f&&f.from<=p.season&&f.until>=p.season)out.push(h('p','pfm-side-fr',{'data-fid':'side-franchise'},[h('b',null,{text:upper(f.teamName)}),
h('span',null,{text:'Your franchise, to the end of season '+f.until+'. When the deal ends you choose on CONTRACTS: take their new offer, or go into the auction.'})]));
return out;
}


function askBat(want,p){
var U=ui();
U.bat=null;U.batOpts=false;
K.act('onAskBatting',[want],function(res){
if(res&&res.ok)return;
var P=Pro(),r=null;
try{r=P?P.askBatting(p,want):null;}catch(e){r=null;}
if(r&&r.ok&&r.card)K.open('bat_answer',{player:p,card:r.card});
else K.refresh();
});
}
var BATQ={open:'Ask every side if you can open the batting?',top:'Ask every side for a place in the top order?',middle:'Ask every side for a place in the middle order?',
finisher:'Ask every side if you can bat as the finisher?',any:'Bat wherever the team needs you?'};
function sideRow(x,i){
return h('li','pfm-batside'+(x.ans?' is-'+x.ans:''),{'data-fid':'bat-side-'+i},[
h('span','pfm-batside-t',null,[h('b',null,{text:upper(x.name)}),x.state?h('small','num',{text:dotGlue(x.state)}):null]),
h('span','pfm-batside-n num',{text:x.slot})]);
}
function sideRow_(x,i){return sideRow({name:x.team,ans:x.ans,state:x.state,slot:x.slot},i);}
function dotGlue(t){return String(t).replace(/ · /g,'\u00a0· ');}

function saysLine(x,n){
if(x.id==='any')return'NO WISH';
var y=arr(x.yes).length,t=arr(x.trial).length,no=arr(x.no).length,w=arr(x.wait).length;
if(n===1)return(x.slots?x.slots+' · ':'')+(y?'YES':t?'A TRIAL':w?'AFTER THE TRIAL':'NO');
return[y?'YES AT '+y:'',t?'TRIAL AT '+t:'',no?'NO AT '+no:'',w?'LATER AT '+w:''].filter(Boolean).join(' · ');
}
function batSection(p,b){
var U=ui(),out=[],W=b.wish,sides=arr(b.sides);
out.push(label('WHERE YOU BAT',h('span','pui-label-note',{text:'CHANGE IT ANY TIME'})));
out.push(h('div','pfm-bat-now',{'data-fid':'bat-wish'},[h('b',null,{text:W?W.name:'WHEREVER THE TEAM NEEDS YOU'}),
h('span',null,{text:W?'Your wish since season '+W.s+'. Each coach answers for his own side.':'Say where you want to bat. Every side you play for hears it, and each coach answers.'})]));
if(sides.length)out.push(h('ul','pfm-batsides',{'data-fid':'bat-sides'},sides.map(sideRow)));
if(!b.open)return out;
if(U.bat){
var o=arr(b.options).filter(function(x){return x.id===U.bat;})[0]||{},lines=[];
if(o.id==='any')lines.push('Your coaches pick your place again. A trial under way is played to its end.');

if(o.id==='finisher')lines.push('You face fewer balls that low in the order: about a quarter fewer a match.');
if(arr(o.yes).length)lines.push('Yes: '+o.yes.join(', ')+'.');
if(arr(o.trial).length)lines.push('A trial of three matches: '+o.trial.join(', ')+'.');
if(arr(o.wait).length)lines.push(o.wait.join(', ')+': your trial there is played first, then they answer this.');
if(arr(o.no).length)lines.push('No for now: '+o.no.join(', ')+'. Each one is asked again by itself when your batting is good enough'+(arr(o.held).length?', or when the contract ends':'')+'.');
out.push(h('div','pfm-confirm',{role:'group','aria-label':'Confirm: '+(o.label||'')},[
h('p','pfm-confirm-q',{text:BATQ[o.id]||'Ask every side?'}),
whatList(lines),
h('div','pfm-confirm-btns',null,[
btn('btn-secondary pfm-keep',[h('span',null,{text:'NOT NOW'})],function(){U.bat=null;K.refresh();},{fid:'bat-keep'}),
btn('btn-primary pfm-go',[h('span',null,{text:o.id==='any'?'YES':'ASK'})],function(){askBat(U.bat,p);},{fid:'bat-ask-confirm',label:'Ask for '+(o.label||'')})
])
]));
return out;
}
if(W&& !U.batOpts){
out.push(btn('btn-secondary btn-block pfm-bat-change',[h('span',null,{text:'CHANGE YOUR WISH'})],function(){U.batOpts=true;K.refresh();},{fid:'bat-change'}));
return out;
}
out.push(h('div','pfm-bat-opts',null,arr(b.options).filter(function(x){return W||x.id!=='any';}).map(function(x){

if(x.on)return h('div','pfm-bat-opt is-here is-off',{'data-fid':'bat-'+x.id,'aria-disabled':'true','aria-label':x.label+': your wish now'},[
h('b',null,{text:x.name||x.label}),h('small','num',{text:'YOUR WISH NOW'})]);
return tap('pfm-bat-opt'+(x.id==='any'?' is-any':''),{'data-fid':'bat-'+x.id,'aria-label':'Ask for '+x.label+': '+saysLine(x,sides.length)},[
h('b',null,{text:x.name||x.label}),h('small','num',{text:dotGlue(saysLine(x,sides.length))})],function(){U.bat=x.id;K.refresh();});
})));
return out;
}



function choosePath(id,p){
var U=ui();
U.path=null;
K.act('onChoosePath',[id],function(){
var P=Pro(),r=null;
try{r=P?P.choosePath(p,id):null;}catch(e){r=null;}
if(r&&r.ok&&r.card&& !r.cancelled)K.open('fmt_press',{player:p,card:r.card});
else K.refresh();
});
}
function pathLines(list,cls,ic){
return h('ul','pfm-what pfm-path-list '+cls,null,arr(list).map(function(t){return h('li',null,[icon(ic,'pfm-what-ic'),h('span',null,{text:str(t)})]);}));
}
function pathSection(p,pv){
var U=ui(),out=[];
out.push(label('YOUR CAREER PLAN',h('span','pui-label-note',{text:'CHANGE IT AT A SEASON\u2019S TURN'})));
if(!pv.open){
out.push(h('p','sec-note pfm-intro',{text:'From '+pv.minAge+' you can steer your career: every format, white-ball only, red-ball only, or a push for the national side. You can come back later. You are '+pv.age+'.'}));
return out;
}
var owed=[];
if(pv.owed&&pv.owed.fc)owed.push('THE TEST SELECTORS WANT '+pv.owed.fc+' MORE FIRST-CLASS '+(pv.owed.fc===1?'MATCH':'MATCHES')+' FIRST');
if(pv.owed&&pv.owed.wb)owed.push('THE WHITE-BALL SELECTORS WANT '+pv.owed.wb+' MORE WHITE-BALL '+(pv.owed.wb===1?'MATCH':'MATCHES')+' FIRST');



var since=pv.id==='all'&& !pv.since?'':'SINCE SEASON '+pv.since;
if(pv.next||owed.length){
out.push(h('div','pfm-bat-now pfm-path-now',null,[h('b',null,{text:pv.name}),
h('span',null,{text:since?'Your plan since season '+pv.since+'.':'The career as it comes: every format the selectors pick you for.'}),
pv.next?h('small','pfm-path-next num',{text:'FROM SEASON '+pv.nextSeason+': '+pv.nextName}):null].concat(owed.map(function(t){return h('small','pfm-path-owed',{text:t});}))));
}
out.push(h('p','sec-note pfm-intro',{text:pv.fresh?'Your season has not started: a new plan starts now.':'A new plan starts at the end of this season.'}));
var opts=arr(pv.options).map(function(o,i){return{o:o,i:i};});
opts.sort(function(a,b){var ra=a.o.here?0:a.o.next?1:2,rb=b.o.here?0:b.o.next?1:2;return ra-rb||a.i-b.i;});
out.push(h('div','pfm-paths',null,opts.map(function(x){return x.o;}).map(function(o){
var open=U.path===o.id,kids=[h('div','pfm-path-top',null,[h('b',null,{text:o.name}),
o.here?h('span','pfm-path-tag',{text:'YOUR PLAN'}):o.next?h('span','pfm-path-tag is-next',{text:'NEXT SEASON'}):null])];
if(o.here&&since&& !pv.next)kids.push(h('small','pfm-path-since num',{text:since}));


var B=o.brief,more=U.more===o.id|| !B;
kids.push(pathLines(B?B.gains:o.gains,'is-gain','up'));
if(arr(B?B.costs:o.costs).length)kids.push(pathLines(B?B.costs:o.costs,'is-cost','down'));

if(B)kids.push(h('div','pfm-path-backrow',null,[h('p','pfm-path-back',{text:str(B.back||'')}),
btn('btn-ghost btn-sm pfm-more',[h('span',null,{text:more?'FEWER DETAILS':'THE DETAILS'})],
function(){U.more=more?null:o.id;K.refresh();},{fid:'path-details-'+o.id,label:(more?'Fewer details: ':'The details: ')+o.name})]));
if(B&&more){
kids.push(h('div','pfm-path-more',{'data-fid':'path-more-'+o.id},[pathLines(o.gains,'is-gain','up'),
arr(o.costs).length?pathLines(o.costs,'is-cost','down'):null,arr(o.back).length?h('p','pfm-path-back',{text:str(o.back[0])}):null]));
}else if(!B&&arr(o.back).length)kids.push(h('p','pfm-path-back',{text:str(o.back[0])}));
if(open){
kids.push(h('div','pfm-confirm',{role:'group','aria-label':'Confirm: '+o.name},[
h('p','pfm-confirm-q',{text:o.here?'Stay on '+o.name.toLowerCase()+' next season?':'Make it '+o.name.toLowerCase()+', '+(pv.fresh?'from now?':'from season '+pv.nextSeason+'?')}),
h('div','pfm-confirm-btns',null,[
btn('btn-secondary pfm-keep',[h('span',null,{text:'NOT NOW'})],function(){U.path=null;K.refresh();},{fid:'path-keep'}),
btn('btn-primary pfm-go',[h('span',null,{text:'CONFIRM'})],function(){choosePath(o.id,p);},{fid:'path-confirm-'+o.id,label:'Confirm: '+o.name})
])
]));
}else if(!o.here||pv.next){
kids.push(h('div','pfm-row-foot',null,[btn('btn-secondary btn-sm pfm-act',[h('span',null,{text:o.here?'KEEP THIS PLAN':'CHOOSE THIS PLAN'}),icon('next')],
function(){U.path=o.id;K.refresh();},{fid:'path-pick-'+o.id,label:(o.here?'Keep ':'Choose ')+o.name})]));
}
return h('section','pfm-row pfm-path tx-item'+(o.here?' is-here':'')+(o.next?' is-next':'')+(open?' is-open':''),{'data-fid':'path-'+o.id},kids);
})));
return out;
}


function statusText(r,v){
if(r.retired)return'RETIRED · AGED '+r.retired.age+' · SEASON '+r.retired.s;
if(r.id==='INTL'){
var left=arr(v.rows).filter(function(x){return x.id!=='INTL'&&x.id!=='TPL'&& !x.retired;}).length;
return left===3?'PLAYING ALL THREE':left+' OF 3 STILL PLAYED';
}
return r.stat?'PLAYING · '+r.stat:'PLAYING';
}
function whatList(lines){
return h('ul','pfm-what',null,arr(lines).map(function(t){return h('li',null,[icon('next','pfm-what-ic'),h('span',null,{text:str(t)})]);}));
}
function decide(kind,id,p){
var handler=kind==='back'?'onFormatComeback':'onFormatRetire';
var U=ui();
U.open=null;U.mode=null;
K.act(handler,[id],function(){

var P=Pro(),r=null;
try{r=P?(kind==='back'?P.formatComeback(p,id):P.retireFormat(p,id)):null;}catch(e){r=null;}
if(r&&r.ok&&r.card)K.open('fmt_press',{player:p,card:r.card});
else K.refresh();
});
}
function rowCard(r,v,p){
var U=ui(),open=U.open===r.id,mode=open?U.mode:null;
var canBack= !!(r.back&&r.back.can),kids=[];
kids.push(h('div','pfm-row-top',null,[
h('span','pfm-chip pfm-chip--'+r.id.toLowerCase(),{text:CHIP[r.id]||r.id}),
h('span','pfm-row-txt',null,[h('b',null,{text:r.name}),h('small','num',{text:statusText(r,v)}),h('span','pfm-row-who',{text:WHO[r.id]||''})])
]));
if(open&&mode==='retire'){
kids.push(h('div','pfm-confirm',{role:'group','aria-label':'Confirm: retire from '+r.long},[
h('p','pfm-confirm-q',{text:'Retire from '+r.long+'? This is what happens:'}),
whatList(r.what),
h('div','pfm-confirm-btns',null,[
btn('btn-secondary pfm-keep',[h('span',null,{text:'KEEP PLAYING'})],function(){U.open=null;U.mode=null;K.refresh();},{fid:'plans-keep-'+r.id}),
btn('btn-primary pfm-go',[h('span',null,{text:'CONFIRM'})],function(){decide('retire',r.id,p);},{fid:'plans-confirm-'+r.id,label:'Confirm: retire from '+r.long})
])
]));
}else if(open&&mode==='back'){
kids.push(h('div','pfm-confirm is-back',{role:'group','aria-label':'Confirm: come back to '+r.long},[
h('p','pfm-confirm-q',{text:'Come back to '+r.long+'? This is what happens:'}),
whatList(r.back.what),
h('div','pfm-confirm-btns',null,[
btn('btn-secondary pfm-keep',[h('span',null,{text:'NOT YET'})],function(){U.open=null;U.mode=null;K.refresh();},{fid:'plans-keep-'+r.id}),
btn('btn-primary pfm-go',[h('span',null,{text:'CONFIRM'})],function(){decide('back',r.id,p);},{fid:'plans-back-confirm-'+r.id,label:'Confirm: come back to '+r.long})
])
]));
}else if(r.can){
kids.push(h('div','pfm-row-foot',null,[btn('btn-secondary btn-sm pfm-act',[h('span',null,{text:'RETIRE FROM '+(r.id==='TPL'?'THE TPL':r.id==='INTL'?'ALL THREE':upper(r.short))}),icon('next')],
function(){U.open=r.id;U.mode='retire';K.refresh();},{fid:'plans-retire-'+r.id})]));
}else if(r.retired&&r.id!=='INTL'){
kids.push(h('div','pfm-row-foot',null,canBack
?[btn('btn-secondary btn-sm pfm-act pfm-act--back',[icon('up'),h('span',null,{text:'COME BACK'})],function(){U.open=r.id;U.mode='back';K.refresh();},{fid:'plans-back-'+r.id})]
:[h('p','pfm-row-why',{text:r.back&&r.back.text?r.back.text:''})]));
}
return h('section','pfm-row tx-item'+(r.retired?' is-ret':'')+(open?' is-open':''),{'data-fid':'plans-row-'+r.id},kids);
}
PUI.define('plans',function(d){
var p=K.player(d),v=view(p),b=batting(p),body=[];
if(!v)return K.panelScreen({title:'CAREER PLANS',body:[K.empty('No career plans to make yet. The diary is empty.','calendar')]});
var U=ui(),shown=K.state().shown|0;

if(U.shown!==shown){U.shown=shown;U.open=U.mode=U.path=U.side=U.bat=null;U.batOpts=false;}
if(U.open&& !arr(v.rows).some(function(r){return r.id===U.open&&(U.mode==='back'?r.back&&r.back.can:r.can);})){U.open=null;U.mode=null;}
if(U.bat&& !(b&&b.open))U.bat=null;
var pv=paths(p);
if(U.path&& !(pv&&pv.open))U.path=null;

var xr=function(part){
if(!TC.ProXroadsUI||typeof TC.ProXroadsUI.plansSection!=='function')return[];
try{return TC.ProXroadsUI.plansSection(p,part);}catch(eX){if(window.console)console.warn('[TC.ProFormatsUI] crossroads',eX);return[];}
};
var add=function(list){list.forEach(function(x){body.push(x);});};

add(xr('trail'));
if(b&&b.why!=='school')add(batSection(p,b));
var M=b&&b.why!=='school'?movePlan(p):null;
body.push(label('YOUR CAREER'));
if(M&&M.why!=='retired')add(fold('side','YOUR SIDE',sideSub(M),function(){return sideSection(p,M);}));
var SU=TC.ProStoriesUI,rc=SU&&SU.rivalPicker&&TC.ProStories&&TC.ProStories.rivalChoice?TC.ProStories.rivalChoice(p):null;
if(rc&&b&&b.why!=='retired')add(fold('rival','YOUR RIVAL',rc.now?upper(rc.now.name)+(rc.left?' · YOU NO LONGER MEET':''):'NONE YET',function(){
return SU.rivalPicker(p).concat([btn('btn-secondary btn-sm pfm-act',[h('span',null,{text:'SEE RIVALS'})],function(){K.open('rival',{});},{fid:'plans-rivals'})]);
}));
if(pv&&pv.why!=='school'&&pv.why!=='retired')add(fold('path','YOUR CAREER PLAN',!pv.open?'OPENS AT '+pv.minAge:pv.next?'FROM SEASON '+pv.nextSeason+': '+pv.nextName:pv.name,function(){return pathSection(p,pv);}));
add(fold('formats','THE FORMATS',v.retired?v.retired+' RETIRED':v.open?'STEP BACK FROM ONE':'OPENS AT '+v.minAge,function(){return formatSection(p,v);}));
if(xr('where').length)add(fold('where','WHERE YOU CAN PLAY',upper((K.nationOf(p.nation)||{}).name||''),function(){return xr('where');}));
add(xr('choices'));
return K.panelScreen({title:'CAREER PLANS',cls:'pui-panel--plans',scrollKey:'plans',body:body});
},'Career plans');
function formatSection(p,v){
var body=[];
body.push(label('THE FORMATS',v.retired?h('span','pui-label-note num',{text:v.retired+' RETIRED'}):null));
body.push(h('p','sec-note pfm-intro',{text:'From '+v.minAge+' you can step back from a format and keep playing the rest. '+
(v.open||v.retired?'Your calendar keeps its matches: the series you leave become the formats you keep.':'You are '+v.age+'.')}));
if(!v.open&& !v.retired)return body;
body.push(h('div','pfm-rows',null,arr(v.rows).map(function(r){return rowCard(r,v,p);})));

body.push(label('WHY STEP BACK'));
body.push(h('div','pfm-perks',null,[
h('p',null,{text:'Fewer days in the field: a little less injury risk for every format you leave. The legs last a little longer too: the decline comes a season later from one format, two from three.'}),
v.retired?h('p','pfm-perks-now num',{text:'NOW: INJURY RISK \u2212'+v.perks.injury+'% · THE DECLINE '+(v.perks.push?v.perks.push+' SEASON'+(v.perks.push>1?'S':'')+' LATER':'AS EVER')+', '+v.perks.decline+'% GENTLER'}):null
]));
body.push(label('THE ONE COMEBACK'));
body.push(h('div','pfm-perks',null,[
h('p',null,{text:'Once a career you can come back to one format you left, while your form is HOT ('+v.comebackForm+'+). The selectors still decide: they pick you only if they would pick you now.'}),
h('p','pfm-perks-now num',{text:v.back?'USED: '+upper(v.back.name)+', SEASON '+v.back.s:'AVAILABLE · YOUR FORM NOW: '+v.form})
]));
body.push(h('p','pui-fine pfm-fine',{text:'Retiring altogether is still the season\'s-end question, from 30. A format you leave changes nothing there.'}));
return body;
}


PUI.define('fmt_press',function(d){
var p=K.player(d),c=d.card||{};
var hero=h('div','pst-retq pfm-press',null,[K.portraitImg(K.lookOf(p),K.kitOf(K.nationOf(p.nation)),'pst-retq-img',null,true),h('div','pfm-press-txt',null,[
h('small',null,{text:str(c.kicker)||'PRESS CONFERENCE'}),
h('b','pfm-press-t',{text:str(c.title)}),
c.stat||c.when?h('span','pfm-press-stat num',{text:str(c.stat||c.when)}):null])]);
var body=[hero];
if(c.quote)body.push(h('blockquote','pst-quote pfm-quote',{text:str(c.quote)}));
if(arr(c.lines).length){body.push(label(c.kind==='back'?'THE COMEBACK':c.kind==='path'?'WHAT IT MEANS':'WHAT CHANGES'));body.push(whatList(c.lines));}
var go=btn('btn-primary btn-block',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){K.open('hub',{});},{fid:'fmt-press-go'});
go.setAttribute('data-primary','');
return K.panelScreen({title:'THE ANNOUNCEMENT',noBack:true,cls:'pui-panel--retire pui-panel--fmtpress',scrollKey:'fmt-press',body:body,foot:[go]});
},'The announcement',true);


PUI.define('bat_answer',function(d){
var p=K.player(d),c=d.card||{};
var hero=h('div','pst-retq pfm-press pfm-bat-card pfm-bat-card--'+str(c.ans),null,[K.portraitImg(K.lookOf(p),K.kitOf(K.nationOf(p.nation)),'pst-retq-img',null,true),h('div','pfm-press-txt',null,[
h('small',null,{text:str(c.who)+' · '+upper(str(c.team))}),
h('b','pfm-press-t',{text:str(c.verdict)}),
h('span','pfm-press-stat num',{text:upper(str(c.title))+' · '+str(c.slot)})])]);
var body=[hero];
if(c.line)body.push(h('blockquote','pst-quote pfm-quote',{text:str(c.line)}));
if(c.note)body.push(h('p','sec-note pfm-bat-note',{text:str(c.note)}));

if(arr(c.sides).length>1){
body.push(label('EVERY SIDE'));
body.push(h('ul','pfm-batsides',{'data-fid':'bat-answers'},c.sides.map(sideRow_)));
}



var go=btn('btn-primary btn-block',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){
if(typeof PUI.replace==='function')PUI.replace('plans',{});else K.open('plans',{});
},{fid:'bat-answer-go'});
go.setAttribute('data-primary','');
return K.panelScreen({title:'THE ANSWER',noBack:true,cls:'pui-panel--retire pui-panel--fmtpress',scrollKey:'bat-answer',body:body,foot:[go]});
},'The answer',true);

TC.ProFormatsUI=FUI;
})(window.TC=window.TC||{});
