





















(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,tap=K.tap,upper=K.upper,str=K.str,num=K.num,isNum=K.isNum;
var EUI={};


var SK=' fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
K.ICONS.money=K.svg('<rect x="2.5" y="6" width="19" height="12.5" rx="2"'+SK+' stroke-width="2.1"/><circle cx="12" cy="12.25" r="3.3"'+SK+' stroke-width="1.9"/><path d="M5.6 9.2v6.1M18.4 9.2v6.1"'+SK+' stroke-width="1.8"/>');
K.ICONS.gym=K.svg('<path d="M7 7.5v9M17 7.5v9M7 12h10"'+SK+' stroke-width="2.6"/><rect x="3" y="9" width="3" height="6" rx="1"/><rect x="18" y="9" width="3" height="6" rx="1"/>');
K.ICONS.physio=K.svg('<path d="M9.4 3.5h5.2v5.9h5.9v5.2h-5.9v5.9H9.4v-5.9H3.5V9.4h5.9z"/>');
K.ICONS.analyst=K.svg('<rect x="2.8" y="3.8" width="18.4" height="12.4" rx="1.8"'+SK+' stroke-width="2.1"/><path d="M6.5 12.5l3.2-3.4 2.8 2.2 4.6-4.6"'+SK+' stroke-width="2"/><path d="M8.5 20.5h7M12 16.2v4.3"'+SK+' stroke-width="2.1"/>');
K.ICONS.fit=K.svg('<path d="M2.5 12.5h4l2-5 3.5 10 2.5-7 1.5 2h5.5"'+SK+' stroke-width="2.3"/>');
K.ICONS.car=K.svg('<path d="M3.5 15.5v-3l2.2-4.6h12.6l2.2 4.6v3z"'+SK+' stroke-width="2"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>');
K.ICONS.house=K.svg('<path d="M3.5 11L12 4l8.5 7M5.8 9.4V20h12.4V9.4"'+SK+' stroke-width="2.2"/><rect x="10" y="13.6" width="4" height="6.4" rx=".6"/>');
K.ICONS.watch=K.svg('<circle cx="12" cy="12" r="5.6"'+SK+' stroke-width="2.1"/><path d="M12 9.4V12l1.8 1.4M9.6 6.8l.8-4.3h3.2l.8 4.3M9.6 17.2l.8 4.3h3.2l.8-4.3"'+SK+' stroke-width="1.9"/>');
K.ICONS.shoe=K.svg('<path d="M6.5 4.5C3.8 8 4.2 15.3 8 19.5M17.5 4.5c2.7 3.5 2.3 10.8-1.5 15"'+SK+' stroke-width="3"/><circle cx="6.9" cy="9" r=".9"/><circle cx="6.6" cy="13" r=".9"/><circle cx="17.1" cy="9" r=".9"/><circle cx="17.4" cy="13" r=".9"/>');
K.ICONS.receipt=K.svg('<path d="M5.5 2.8h13v18.4l-2.2-1.4-2.1 1.4-2.2-1.4-2.2 1.4-2.1-1.4-2.2 1.4z"'+SK+' stroke-width="2"/><path d="M8.6 8h6.8M8.6 11.5h6.8M8.6 15h4"'+SK+' stroke-width="1.8"/>');

var TABS=[{id:'facilities',label:'FACILITIES'},{id:'staff',label:'STAFF'},{id:'bats',label:'BATS'},
{id:'sponsors',label:'SPONSORS'},{id:'lifestyle',label:'LIFESTYLE'}];
var LIFE_GROUPS=[{id:'car',title:'THE DRIVE',icon:'car'},{id:'home',title:'HOME',icon:'house'},{id:'watch',title:'THE WRIST',icon:'watch'},
{id:'odd',title:'THE REST',icon:'shoe'}];

function Ec(){var E=TC.ProEconomy;return E&&typeof E.view==='function'?E:null;}
function S(){return K.state();}
function st(){
var s=S();
return s.ui.money||(s.ui.money={tab:'facilities',scroll:{},fresh:null,from:null,restore:false});
}
function money(n){var E=Ec();return E?E.money(n):'T$'+K.fmtInt(n);}

function mk(t){return typeof K.marks==='function'?K.marks(t):String(t===null||t===undefined?'':t).replace(/ · /g,' · ');}
function full(n){var E=Ec();return E?E.full(n):'T$'+K.fmtInt(n);}
function scroller(){var el=S().screenEl;return el&&S().screen==='money'?el.querySelector('.pui-body'):null;}
function saveScroll(){var u=st(),sc=scroller();if(sc)u.scroll[u.tab]=sc.scrollTop;}
function stamp(text,cls){return h('span','ec-stamp '+(cls||''),{text:text});}
function cardEl(title,rows,opts){
opts=opts||{};
return h('section','ec-card tx-item '+(opts.cls||''),{'aria-label':opts.label||title,style:{'--i':String(opts.i||0)}},[
h('div','ec-cap',null,[h('span','ec-cap-l',null,[opts.icon?icon(opts.icon,'ec-cap-ic'):null,stamp(title)]),opts.right?h('span','ec-cap-r',null,opts.right):null]),
opts.lead?h('p','ec-lead',null,opts.lead):null,
rows&&rows.length?h('div','ec-rows',null,rows):null,
opts.foot?h('p','ec-foot',null,opts.foot):null
]);
}

function settle(el,u,V){
var f=u.fresh;
if(!f)return;
u.fresh=null;
var pillN=el.querySelector('.ec-bal-n'),F=TC.UI&&TC.UI.fx;
if(pillN&&F&&typeof F.countUp==='function'&&isNum(u.from)&&u.from!==V.balance){
try{F.countUp(pillN,V.balance,{from:u.from,ms:650,fmt:money});}catch(e){}
}
var row=el.querySelector('[data-ec="'+f+'"]');
if(row){row.classList.add('is-fresh');try{row.scrollIntoView({block:'nearest'});}catch(e){}}
}


function sheetRow(k,v,cls){return h('div','ec-sheet-row '+(cls||''),null,[h('small',null,{text:k}),h('b','num',{text:mk(v)})]);}
function confirmSheet(o){
var go=btn('btn-primary ec-sheet-go',[h('span',null,{text:o.go})],function(){
if(o.busy)return;
o.busy=true;
K.closeModal(true);
o.run();
},{fid:'ec-confirm'});
go.setAttribute('data-primary','');
var no=btn('btn-secondary ec-sheet-no',[h('span',null,{text:o.no||'NOT NOW'})],function(){K.closeModal();},{fid:'ec-cancel',back:true});
var box=h('div','ec-sheet',null,[
h('div','ec-sheet-cap',null,[stamp(o.stamp||'THE TILL','ec-stamp--till')]),
h('h3','ec-sheet-t',{text:mk(o.title)}),
o.effect?h('p','ec-sheet-fx',{text:mk(o.effect)}):null,
o.line?h('p','ec-sheet-line',{text:mk(o.line)}):null,
o.extra||null,
h('div','ec-sheet-rows',null,o.rows),
o.note?h('p','ec-sheet-note',{text:mk(o.note)}):null,
h('div','ec-sheet-foot',null,[no,go])
]);
K.openModal(box,{cls:'pui-modal-card--ec',label:o.title});
}
function afterBuy(p,res,key,sound,title,text){
var u=st();
if(!res|| !res.ok){
K.toast({title:'NOT TODAY',text:res&&res.error==='funds'?'Not enough money.':res&&res.error==='locked'?'Not yet. He only takes calls from internationals.':'Couldn\u2019t buy that. Try again.',icon:'info'});
return;
}
u.fresh=key;
K.sfx(sound||'callout');
try{if(p&&TC.Pro&&typeof TC.Pro.save==='function')TC.Pro.save(p);}catch(e){}
K.refresh();
K.toast({title:title||'PAID IN FULL',text:mk(text),icon:'receipt'});
}
function buyFlow(p,kind,id,def,V){
var E=Ec(),price=def.price,after=V.balance-price;
var key=kind+':'+id;
confirmSheet({
stamp:'THE TILL',title:def.name,effect:def.text,line:def.line,
rows:[sheetRow('PRICE',full(price)),sheetRow('IN THE BANK',full(V.balance)),sheetRow('AFTER',full(after),after<0?'is-neg':'is-after')],
note:def.note||null,go:'BUY IT',no:'NOT NOW',
run:function(){
var u=st();
u.from=V.balance;
var res=E.buy(p,kind,id);
afterBuy(p,res,key,kind==='bat'?'bat_perfect':'purchase','PAID IN FULL',
def.name+' · '+full(price)+'. '+(kind==='facility'?'In effect from the next match.':kind==='bat'?'In your hands from the next ball.':'The feed has noticed.'));
}
});
}




function ledgerCard(p,V,u){
var c=V.current,net=c.tin-c.tout;
var top=h('div','ec-books',null,[
h('div','ec-books-bal',null,[h('small',null,{text:'IN THE BANK'}),h('b','num ec-bal-n',{text:money(V.balance)}),
h('span','ec-books-life num',{text:'EARNED IN ALL '+money(V.earnings)})]),
h('div','ec-books-season',null,[
h('small',null,{text:'SEASON '+V.season+' SO FAR'}),
h('span','ec-books-io num',null,[h('i',c.tin?'is-in':null,{text:(c.tin?'+':'')+money(c.tin)}),h('small',null,{text:' IN'})]),
h('span','ec-books-io num',null,[h('i',c.tout?'is-out':null,{text:(c.tout?'\u2212':'')+money(c.tout)}),h('small',null,{text:' OUT'})])
]),
V.commitments.wages||V.commitments.upkeep?h('span','ec-books-com num',{text:'NEXT SEASON\u2019S WAGES AND UPKEEP: '+money(V.commitments.wages+V.commitments.upkeep)}):null
]);
var open=btn('btn-secondary btn-sm ec-books-go',[icon('receipt'),h('span',null,{text:'STATEMENTS'})],function(){statementsSheet(p,V);},{fid:'ec-statements',label:'The statements'});
return h('section','ec-card ec-card--books tx-item',{'aria-label':'The books',style:{'--i':'0'}},[
h('div','ec-cap',null,[h('span','ec-cap-l',null,[stamp('THE BOOKS')]),h('span','ec-cap-r',null,open)]),
top,
net<0&&c.tout>0?h('p','ec-foot',{text:'Spending more than you earn this season. The accountant has started sighing on the phone.'}):null
]);
}

function statementEmpty(sm){
var n=function(a){return Array.isArray(a)?a.length:0;};
return!!sm&& !n(sm.inn)&& !n(sm.out)&& !n(sm.events)&& !sm.offers&& !(isNum(sm.net)&&sm.net!==0);
}
EUI.statementEmpty=statementEmpty;
EUI.statementEl=function(sm,title){return statementEl(sm,title);};
function statementEl(sm,title){
var rows=[];
sm.inn.forEach(function(x){rows.push(h('div','ec-st-row',null,[h('span',null,{text:x.label}),h('b','num is-in',{text:'+'+money(x.amount)})]));});
sm.out.forEach(function(x){rows.push(h('div','ec-st-row',null,[h('span',null,{text:x.label}),h('b','num is-out',{text:'\u2212'+money(x.amount)})]));});
if(!rows.length)rows.push(h('p','ec-st-none',{text:'Nothing in, nothing out. A very quiet ledger.'}));
rows.push(h('div','ec-st-row ec-st-net',null,[h('span',null,{text:'NET'}),h('b','num '+(sm.net>=0?'is-in':'is-out'),{text:(sm.net>=0?'+':'\u2212')+money(Math.abs(sm.net))})]));
return h('div','ec-st',null,[h('div','ec-st-head',null,[h('b',null,{text:title}),isNum(sm.bal)?h('small','num',{text:'BANK '+money(sm.bal)}):null]),h('div','ec-st-rows',null,rows),
sm.events&&sm.events.length?h('ul','ec-st-ev',null,sm.events.slice(0,5).map(function(t){return h('li',null,{text:mk(t)});})):null]);
}
function statementsSheet(p,V){
var kids=[statementEl(V.current,'SEASON '+V.season+' SO FAR')];
V.hist.slice().reverse().slice(0,3).forEach(function(sm){kids.push(statementEl(sm,'SEASON '+sm.s));});
if(V.log.length){
kids.push(h('div','ec-st',null,[h('div','ec-st-head',null,[h('b',null,{text:'RECENTLY'})]),
h('div','ec-st-rows',null,V.log.slice(0,8).map(function(x){
return h('div','ec-st-row',null,[h('span',null,{text:mk('S'+x.s+' · '+x.t)}),x.a?h('b','num '+(x.a>0?'is-in':'is-out'),{text:(x.a>0?'+':'\u2212')+money(Math.abs(x.a))}):h('b','num',{text:''})]);
}))]));
}
if(V.start>1&&V.carried>0)kids.push(h('p','ec-sheet-note',{text:'The books opened in season '+V.start+' with '+full(V.carried)+': everything you had earned until then.'}));
var box=h('div','ec-sheet ec-sheet--st',null,[h('div','ec-sheet-cap',null,[stamp('THE STATEMENTS','ec-stamp--till')]),h('div','ec-st-list',null,kids)]);
K.openModal(box,{cls:'pui-modal-card--ec',label:'The statements'});
}



function shopRow(key,o){
var right=h('span','ec-right',null,[o.price!==null&&o.price!==undefined?h('b','ec-price num',{text:o.price}):null,
o.priceSub?h('small','ec-price-sub num',{text:o.priceSub}):null,o.action||null]);
return h('div','ec-row '+(o.cls||''),{'data-ec':key},[
o.lead||null,
h('span','ec-main',null,[h('b','ec-k',{text:mk(o.name)}),o.sub?h('span','ec-who',{text:mk(o.sub)}):null,o.effect?h('span','ec-fx',{text:mk(o.effect)}):null,
o.line?h('span','ec-line',{text:mk(o.line)}):null,o.note?h('span','ec-note',{text:mk(o.note)}):null]),
right
]);
}
function owned(text,cls){return h('span','ec-own '+(cls||''),{text:text||'OWNED'});}
function buyBtn(label,can,onGo,fid,aria){
return btn('btn-primary btn-sm ec-buy'+(can?'':' is-short'),[h('span',null,{text:label})],onGo,{fid:fid,label:aria||null,disabled: !can,
onDisabled:function(){K.sfx('ui_back');K.toast({title:'NOT YET',text:'Not enough in the bank.',icon:'info'});}});
}


function viewFacilities(p,V){
var E=Ec(),out=[];


var first=function(f){return f.tiers&&f.tiers[0]?num(f.tiers[0].price,0):0;};
V.facilities.slice().sort(function(a,b){return first(a)-first(b);}).forEach(function(f,i){
var rows=f.tiers.map(function(t,j){
var key='facility:'+f.id+':'+t.n,act=null,note=null,cls='';
if(t.owned){act=owned('OWNED');cls='is-owned';}
else if(V.retired){act=owned('RETIRED','is-dim');cls='is-locked';}
else if(t.next){
act=buyBtn('BUY',t.afford,function(){buyFlow(p,'facility',f.id,{name:t.name,text:t.text,line:t.line,price:t.price},V);},'ec-buy-'+f.id,'Buy '+t.name);
if(!t.afford)note=money(t.short)+' TO GO';
}else{act=owned('AFTER '+f.tiers[j-1].name,'is-dim');cls='is-locked';}
return shopRow(key,{name:t.name,effect:t.text,line:t.owned||t.next?t.line:null,price:t.owned?null:money(t.price),action:act,note:note,cls:'ec-row--tier '+cls,
lead:h('span','ec-tier num'+(t.owned?' is-on':''),{text:['I','II','III','IV'][j]||String(j+1)})});
});
out.push(cardEl(f.name,rows,{i:i+1,icon:f.icon,right:h('small','num',{text:f.level+'/'+f.max})}));
});
out.push(h('p','ec-since',{text:'One-off purchases. They are yours for the rest of the career. No rent, no monthly fee.'}));
return out;
}


function viewStaff(p,V){
var E=Ec(),out=[];
V.staff.forEach(function(s,i){
var rows=s.grades.map(function(g){
var key='staff:'+s.id+':'+g.n,act,note=null,cls='';
var isAgent=s.id==='agent';
if(g.on){
act=K.confirmBtn('btn-secondary btn-sm ec-fire','LET GO','SURE?',function(){
var res=E.fire(p,s.id);
if(res&&res.ok){K.sfx('ui_back');try{TC.Pro.save(p);}catch(e){}K.refresh();K.toast({title:'LET GO',text:g.who+' has gone. '+(isAgent?'His cut on the deals he did stays: it is in the small print.':'No refund: he keeps the whistle.'),icon:'info'});}
},{fid:'ec-fire-'+s.id});
cls='is-owned';
}else if(V.retired){act=owned('RETIRED','is-dim');cls='is-locked';}
else if(g.locked){act=owned(g.lockText.toUpperCase(),'is-dim');cls='is-locked';}
else{
var verb=s.hired?(g.n>s.hired.g?'UPGRADE':'SWAP'):'HIRE';
act=buyBtn(verb,g.afford,function(){hireFlow(p,s,g,V);},'ec-hire-'+s.id+'-'+g.n,verb+' '+g.who);
if(!g.afford)note=money(g.now-V.balance)+' TO GO';
}
var price=isAgent?Math.round(g.cut*100)+'%':money(g.wage),priceSub=isAgent?'HIS CUT':'A SEASON';
return shopRow(key,{name:upper(g.who),sub:null,effect:g.text,line:g.line,price:price,priceSub:priceSub,action:act,note:g.on?'HIRED'+(s.hired&&s.hired.since?' SINCE SEASON '+s.hired.since:''):note,
cls:'ec-row--staff '+cls});
});
out.push(cardEl(s.name,rows,{i:i+1,icon:s.icon,right:s.hired?h('small','num ec-on',{text:'HIRED'}):null}));
});
out.push(h('p','ec-since',{text:'Wages are paid a season ahead: the rest of this season when you hire, the next one at each season\u2019s end. If the bank cannot cover it, they leave.'}));
return out;
}
function hireFlow(p,s,g,V){
var E=Ec(),isAgent=s.id==='agent';
var rows=isAgent?[sheetRow('HIS CUT',Math.round(g.cut*100)+'% OF DEALS HE DOES')]:
[sheetRow('NOW',full(g.now)),sheetRow('THEN',full(g.wage)+' A SEASON'),sheetRow('AFTER',full(V.balance-g.now),'is-after')];
confirmSheet({
stamp:'THE CONTRACT',title:upper(g.who),effect:g.text,line:g.line,rows:rows,
note:isAgent?'No wages: he takes his cut of the contracts and bat deals he negotiates, for as long as they run.':'Now covers the rest of this season. No refund if you let him go.',
go:s.hired?'SWAP':'HIRE',no:'NOT NOW',
run:function(){
var u=st();
u.from=V.balance;
var res=E.hire(p,s.id,g.n);
afterBuy(p,res,'staff:'+s.id+':'+g.n,'purchase','HIRED',g.who+(g.now?' · '+full(g.now)+' for the rest of the season.':' · on commission.')+' '+g.text+'.');
}
});
}





function batSvg(b,opts){
opts=opts||{};
var W=240,H=48,blade=b.blade||'#E2C28A',grip=b.grip||'#1C1C20',sh=num(b.sheen,0),stk=b.sticker||null;
var esc=K.esc,BB=TC.BatBrands,mark=stk&&stk.brand&&BB&&BB.has(stk.brand)?stk.brand:null;
var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(opts.label||'A bat')+'" class="ec-batsvg">';
s+='<rect x="4" y="19" width="58" height="10" rx="5" fill="'+grip+'" stroke="#0E1210" stroke-width="2"/>';
s+='<path d="M14 20.5v7M24 20.5v7M34 20.5v7M44 20.5v7" stroke="#0E1210" stroke-opacity=".35" stroke-width="1.4"/>';



if(mark)s+='<path d="M60 19h12l7-13h148a9 9 0 019 9v18a9 9 0 01-9 9H79l-7-13H60z" fill="'+blade+'" stroke="#0E1210" stroke-width="2" stroke-linejoin="round"/>';
else s+='<path d="M60 20h12l6-9h150a8 8 0 018 8v10a8 8 0 01-8 8H78l-6-9H60z" fill="'+blade+'" stroke="#0E1210" stroke-width="2" stroke-linejoin="round"/>';
if(sh>0)s+='<path d="M'+(mark?'86 8':'84 13.5')+'h'+Math.round(60+70*sh)+'" stroke="#FFFDF2" stroke-opacity="'+(0.25+0.5*sh).toFixed(2)+'" stroke-width="'+(mark?1.8:2.4)+'" stroke-linecap="round"/>';
if(mark){

s+='<g transform="translate(84 9.5) scale('+(116/320).toFixed(4)+' '+(31/100).toFixed(4)+')">'+BB.svgInner(mark,'face')+'</g>';
if(opts.toe)s+='<g transform="translate(212.5 38.5) rotate(-90) scale(0.18 0.19)">'+BB.svgInner(mark,'logo')+'</g>';
}else if(stk){
s+='<rect x="96" y="16.5" width="104" height="15" rx="2" fill="'+stk.bg+'" stroke="#0E1210" stroke-width="1.5"/>';
s+='<text x="148" y="27.6" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="10.5" letter-spacing=".4" fill="'+stk.fg+'" textLength="'+Math.min(96,Math.max(30,String(stk.text).length*7))+'" lengthAdjust="spacingAndGlyphs">'+esc(stk.text)+'</text>';
}else s+='<rect x="112" y="18" width="44" height="12" rx="1.5" fill="#B81E2A" stroke="#0E1210" stroke-width="1.4" opacity=".85"/>';
s+='</svg>';
return h('span','ec-bat '+(opts.cls||''),{html:s});
}

function brandLook(br){return br?{text:br.sticker,bg:br.bg,fg:br.fg,brand:br.id}:null;}
function viewBats(p,V){
var E=Ec(),out=[],b=V.bat;
var look={blade:b.blade,grip:b.grip,sheen:b.sheen,sticker:brandLook(b.brand)};
out.push(cardEl('IN YOUR HANDS',[h('div','ec-hands',null,[batSvg(look,{cls:'ec-bat--big',label:b.name+(b.brand?', '+b.brand.name:''),toe:true}),
h('div','ec-hands-t',null,[h('b','ec-k',{text:mk(b.name+(b.brand?' · '+upper(b.brand.name):''))}),h('span','ec-fx',{text:mk(b.text)}),
h('span','ec-line',{text:b.brand?(b.supplied?b.brand.name+' supply it, stickers and all.':'Your own bat, with '+b.brand.name+'\u2019s stickers on. They pay for the stickers.'):b.line})])])],{i:1,icon:'bat'}));
var rows=V.bats.map(function(B){
var key='bat:'+B.id,act,note=null,cls='';
if(B.inUse){act=owned('IN USE','is-use');cls='is-owned';}
else if(B.owned){act=owned(B.price?'OWNED':'IN THE BAG');cls='is-owned';}
else if(B.below){act=owned('YOURS IS BETTER','is-dim');cls='is-locked';}
else if(V.retired){act=owned('RETIRED','is-dim');cls='is-locked';}
else{
act=buyBtn('BUY',B.afford,function(){buyFlow(p,'bat',B.id,{name:B.name,text:B.text,line:B.line,price:B.price,note:'You use the best bat you own (or your sponsor\u2019s, if theirs is better).'},V);},'ec-buy-bat-'+B.id,'Buy '+B.name);
if(!B.afford)note=money(B.price-V.balance)+' TO GO';
}
return shopRow(key,{name:B.name,sub:B.wood!=='English willow'?upper(B.wood):null,effect:B.text,line:B.line,price:B.price?money(B.price):'FREE',action:act,note:note,cls:'ec-row--bat '+cls,

lead:batSvg({blade:B.blade,grip:B.inUse?b.grip:B.grip,sheen:B.sheen,sticker:B.inUse?brandLook(b.brand):null},{cls:'ec-bat--row'+(B.inUse&&b.brand?' ec-bat--use':''),label:B.name})});
});
out.push(cardEl('THE BAT SHOP',rows,{i:2,icon:'bat',lead:'Sweet spot widens your timing windows; power sends a lofted shot further. Small on purpose: the timing is still yours.'}));
return out;
}




function stickerEl(br){
var BB=TC.BatBrands;
if(BB&&BB.has(br.id))return h('span','ec-logo',{html:BB.svg(br.id,'logo',{label:br.name,cls:'ec-logo-svg'})});
return h('span','ec-sticker',{style:{background:br.bg,color:br.fg},text:br.sticker});
}
function condRows(list,progress){
return list.map(function(c){
var pr=progress?progress.filter(function(x){return x.k===c.k;})[0]:null;
var mark=pr?(pr.forgiven?'FORGIVEN': !pr.judged?'TOO EARLY':pr.ok?'ON TRACK':'BEHIND'):null;
return h('div','ec-cond'+(pr?(pr.ok?' is-ok':' is-no'):''),null,[h('span','ec-cond-t',{text:c.text||pr&&pr.text}),
pr?h('span','ec-cond-now num',null,[h('small',null,{text:upper(pr.nowText||'')}),h('b',null,{text:mark})]):null]);
});
}
function viewSponsors(p,V){
var E=Ec(),out=[],D=V.deal,pr=V.profile;
if(D){
out.push(cardEl('YOUR BAT DEAL',[
h('div','ec-deal-head',null,[stickerEl(D.brand),h('span','ec-deal-t',null,[h('span','ec-line',{text:D.brand.line})])]),
h('div','ec-terms num',null,[term('A SEASON',money(D.fee)),term('UNTIL','SEASON '+D.until),term('THEIR BAT',D.grade.name),D.bonus?term('BONUS','+'+money(D.bonus)):null]),
h('div','ec-conds',null,[h('small','ec-conds-h',{text:mk(D.started?'THE CONDITIONS · THIS SEASON':'THE CONDITIONS · FROM SEASON '+D.from)}),condRows(D.progress,D.started?D.progress:null)])
],{i:1,icon:'contract',foot:'Paid at the end of each season, with the bonus for every hundred and every five-for. Miss a condition and they pay half and let you go. An injury that keeps you out is forgiven: they send fruit.'}));
}
var lead=null;
if(!V.offers.length&& !D)lead=pr.tier<1?(pr.level==='school'?'No bat maker sponsors school cricket. Make it to domestic cricket and they start watching.':pr.level==='club'?'No bat maker sponsors club cricket. Make it to domestic cricket and they start watching.':'The bat makers are watching. Runs, wickets and followers get them on the phone.'):'No offers right now. New ones arrive at the end of each season.';
if(V.offers.length){
out.push(cardEl('ON THE TABLE',V.offers.map(function(o){return offerEl(p,o,V);}),{i:2,icon:'contract',
right:h('small','num',{text:V.offers.length+' '+K.plural(V.offers.length,'OFFER')}),foot:'The bonus is paid for every hundred and every five-for. Offers stay on the table until the end of next season, then the brands lose interest and buy a sandwich.'}));
}
var T=E.TUNE.deal.tier;
var meter=h('div','ec-prof',null,[h('div','ec-prof-bar',{'aria-hidden':'true'},[h('i',null,{style:{width:Math.max(2,pr.score)+'%'}}),
h('b','ec-prof-m',{style:{left:T[1]+'%'}}),h('b','ec-prof-m',{style:{left:T[2]+'%'}}),h('b','ec-prof-m',{style:{left:T[3]+'%'}})]),
h('div','ec-prof-l num',{style:{gridTemplateColumns:T[1]+'fr '+(T[2]-T[1])+'fr '+(T[3]-T[2])+'fr '+(100-T[3])+'fr'}},
[h('small',null,{text:'LOCAL'}),h('small',null,{text:'NATIONAL'}),h('small',null,{text:'GIANTS'})])]);
out.push(cardEl('YOUR PROFILE',[meter],{i:3,icon:'star',right:h('small','num',{text:pr.score+' OF 100'}),lead:lead,
foot:'The bat makers look at your level, your rating, your followers and your form. Local makers call from domestic cricket, the national ones from '+T[2]+
', the giants from '+T[3]+' with a national cap.'}));
return out;
}
function term(k,v){return h('span','ec-term',null,[h('small',null,{text:k}),h('b',null,{text:v})]);}
function offerEl(p,o,V){
var E=Ec(),br=o.brand;
var sign=btn('btn-primary btn-sm ec-sign',[h('span',null,{text:'SIGN'})],function(){dealFlow(p,o,V);},{fid:'ec-sign-'+br.id,label:'Sign with '+br.name});
var no=K.confirmBtn('btn-secondary btn-sm ec-decline','DECLINE','SURE?',function(){
var res=E.declineDeal(p,o.id);
if(res&&res.ok){K.sfx('ui_back');try{TC.Pro.save(p);}catch(e){}K.refresh();}
},{fid:'ec-decline-'+br.id});
var tag=o.renew?'RENEWAL':o.poach?'BUY-OUT':null;
return h('div','ec-offer',{'data-ec':'deal:'+br.id},[
h('div','ec-deal-head',null,[stickerEl(br),tag?h('span','ec-deal-tag',{text:tag}):null,h('span','ec-deal-t',null,[h('span','ec-line',{text:br.line})])]),
h('div','ec-terms num',null,[term('A SEASON',money(o.fee)),term('SEASONS',o.from===o.until?'SEASON '+o.from:o.from+'\u2013'+o.until),term('THEIR BAT',o.grade.name),
o.bonus?term('BONUS','+'+money(o.bonus)):null]),
h('div','ec-conds',null,[h('small','ec-conds-h',{text:'THE CONDITIONS'}),condRows(o.conds,null)]),
o.cut?h('p','ec-note',{text:'Your agent negotiated it: '+Math.round(o.cut*100)+'% goes to him.'}):null,
h('div','ec-offer-foot',null,[no,sign])
]);
}
function dealFlow(p,o,V){
var E=Ec(),br=o.brand;
confirmSheet({
stamp:'THE CONTRACT',title:upper(br.name),extra:TC.BatBrands&&TC.BatBrands.has(br.id)?h('div','ec-sheet-logo',null,[stickerEl(br)]):null,effect:money(o.fee)+' a season · '+(o.from===o.until?'season '+o.from:'seasons '+o.from+'\u2013'+o.until)+' · their '+o.grade.name.toLowerCase().replace('\u2019',"'"),
line:br.line,
rows:o.conds.map(function(c){return sheetRow('CONDITION',c.text);}).concat(o.bonus?[sheetRow('BONUS','+'+full(o.bonus)+' PER 100 OR 5 WICKETS')]:[]),
note:V.deal?'They buy out your '+V.deal.brand.name+' deal: it ends now.':(o.from>V.season?'It starts next season.':'It starts now: this season\u2019s fee is paid for the matches left.'),
go:'SIGN',no:'NOT NOW',
run:function(){
var res=E.acceptDeal(p,o.id);
afterBuy(p,res,'deal:'+br.id,'pa_chime','SIGNED',br.name+': '+money(o.fee)+' a season. Their stickers go on your bat for the next match.');
st().tab='sponsors';
}
});
}


function viewLifestyle(p,V){
var E=Ec(),out=[];
LIFE_GROUPS.forEach(function(g,i){
var rows=V.lifestyle.filter(function(L){return L.group===g.id;}).map(function(L){
var key='life:'+L.id,act,note=null;
if(L.owned)act=owned('OWNED');
else{
act=buyBtn('BUY',L.afford,function(){buyFlow(p,'life',L.id,{name:L.name,text:L.upkeep?'Upkeep '+money(L.upkeep)+' a season':'No effect on your cricket',line:L.line,price:L.price,
note:'Pure fun: the feed will have something to say.'},V);},'ec-buy-life-'+L.id,'Buy '+L.name);
if(!L.afford)note=money(L.price-V.balance)+' TO GO';
}
var horse=L.id==='horse'&&L.owned&&V.horse&&V.horse.last?V.horse.last:null;
return shopRow(key,{name:L.name,effect:L.upkeep?'UPKEEP '+money(L.upkeep)+' A SEASON':null,line:horse||L.line,price:L.owned?null:money(L.price),action:act,note:note,
cls:'ec-row--life'+(L.owned?' is-owned':'')});
});
out.push(cardEl(g.title,rows,{i:i+1,icon:g.icon}));
});
out.push(h('p','ec-since',{text:'None of this helps your cricket.'}));
return out;
}


function tabsEl(u,V){
var bar=h('div','ec-tabs',{role:'tablist','aria-label':'Money'});
TABS.forEach(function(t){
var on=t.id===u.tab,n=t.id==='sponsors'?V.offers.length:0;
var b=h('button','ec-tab'+(on?' is-on':''),{type:'button',role:'tab','aria-selected':on?'true':'false','data-fid':'ec-tab-'+t.id},
[h('span',null,{text:t.label}),n?h('i','ec-tab-n num',{text:String(n)}):null]);
b.addEventListener('click',function(ev){
ev.stopPropagation();
if(u.tab===t.id)return;
K.sfx('ui_tap');
saveScroll();
u.tab=t.id;u.restore=true;
K.refresh();
});
bar.appendChild(b);
});
return bar;
}
PUI.define('money',function(d){
var p=K.player(d),u=st(),E=Ec();
if(!E|| !p|| !p.stats)return K.panelScreen({title:'MONEY',body:[K.empty('Something went wrong opening this screen. Go back and try again.','money')]});
var V=E.view(p);
var body=[ledgerCard(p,V,u)];


var tTip=TC.UI&&typeof TC.UI.tip==='function'?TC.UI.tip('pro-money-t','T$ is your career\'s pay: match fees, bonuses and prize money. Spend it here on facilities, staff and bats. It isn\'t real money.'):null;
if(tTip){tTip.classList.add('ec-tip');body.unshift(tTip);}
if(u.tab==='staff')body=body.concat(viewStaff(p,V));
else if(u.tab==='bats')body=body.concat(viewBats(p,V));
else if(u.tab==='sponsors')body=body.concat(viewSponsors(p,V));
else if(u.tab==='lifestyle')body=body.concat(viewLifestyle(p,V));
else body=body.concat(viewFacilities(p,V));
var el=K.panelScreen({title:'MONEY',cls:'pui-panel--money panel--wide',scrollKey:'money-'+u.tab,sub:tabsEl(u,V),subCls:'ec-sub',
body:h('div','ec-grid ec-grid--'+u.tab,null,body)});
el.__mounted=function(){

var bar=el.querySelector('.ec-tabs'),on=bar&&bar.querySelector('.ec-tab.is-on');
if(on&&bar.scrollWidth>bar.clientWidth+1){
try{bar.scrollLeft+=on.getBoundingClientRect().left-bar.getBoundingClientRect().left-(bar.clientWidth-on.offsetWidth)/2;}catch(eT){}
}

if(bar){
var edges=function(){
var m=bar.scrollWidth-bar.clientWidth;
bar.classList.toggle('is-more-r',m>1&&bar.scrollLeft<m-1);
bar.classList.toggle('is-more-l',m>1&&bar.scrollLeft>1);
};
bar.addEventListener('scroll',edges,{passive:true});
edges();
}
if(u.restore){
u.restore=false;
var sc=el.querySelector('.pui-body');
if(sc&&isNum(u.scroll[u.tab]))sc.scrollTop=u.scroll[u.tab];
}
settle(el,u,V);
};
return el;
},'Money');


EUI.tileSub=function(p){
var E=Ec();
if(!E|| !p)return'THE BANK';
try{
var t=E.tile(p);
return[h('b','num',{text:t.text}),t.badge?' · '+t.badge+' '+K.plural(t.badge,'DEAL'):''];
}catch(e){return'THE BANK';}
};
EUI.badge=function(p){var E=Ec();try{return E&&p?E.tile(p).badge:0;}catch(e){return 0;}};
EUI.open=function(tab){
var u=st();
if(tab&&TABS.some(function(t){return t.id===tab;})){u.tab=tab;u.scroll[tab]=0;}
K.open('money',{});
};

EUI.reportBlock=function(d){
var m=d&&d.report?d.report.money:null;
if(!m||typeof m!=='object')return null;
var lines=Array.isArray(m.lines)?m.lines:[];
if(!lines.length&& !m.missed)return null;
var go=btn('btn-secondary btn-sm ec-pay-go',[h('span',null,{text:'MONEY'}),icon('next')],function(){EUI.open();},{fid:'ec-pay-go',label:'Open money'});
var list=m.missed?[h('li',null,[h('span',null,{text:'No match fee'}),h('b','num',{text:'INJURED'})])]:
lines.map(function(x){return h('li',null,[h('span',null,{text:mk(x.label)}),h('b','num',{text:'+'+money(x.amount)})]);});
return h('div','ec-pay',null,[
K.label('PAY PACKET',h('span','pui-label-note num',{text:m.missed?'NOTHING TODAY':'+'+money(m.total)})),
h('div','ec-pay-box',null,[h('ul','ec-pay-list num',null,list),
h('div','ec-pay-foot',null,[h('span','ec-pay-bal num',null,[h('small',null,{text:'IN THE BANK '}),h('b',null,{text:money(m.balance)})]),go])])
]);
};


EUI.scoutingBlock=function(d){
try{return scoutingBlock(d);}catch(e){return null;}
};
function scoutingBlock(d){
var E=Ec(),p=K.player(d);
if(!E|| !p|| !p.stats||typeof E.scouting!=='function')return null;
var ev=d&&(d.event||d.ev)||null;
if(!ev|| !ev.matchConfig){try{ev=TC.Pro&&TC.Pro.nextEvent?TC.Pro.nextEvent(p):null;}catch(e){ev=null;}}
var n=null;
try{n=E.scouting(p,ev);}catch(e){n=null;}
if(!n)return null;
markZones(n.zones);
var rows=n.bowlers.map(function(b,i){
return h('div','ec-scout-row',null,[h('small',null,{text:i===0?'DANGER BOWLER':'ALSO'}),h('span','ec-scout-who',null,[K.fitName('ec-scout-n',K.shortName(upper(b.name)))]),
h('span','ec-scout-what',{text:mk(upper(b.kind)+' · '+b.tell)})]);
});
if(n.batter)rows.push(h('div','ec-scout-row',null,[h('small',null,{text:'THEIR BEST BAT'}),h('span','ec-scout-who',null,[K.fitName('ec-scout-n',K.shortName(upper(n.batter.name)))]),
h('span','ec-scout-what',{text:mk((n.batter.weak?'WEAK: '+n.batter.weak:'')+(n.batter.strong?(n.batter.weak?' · ':'')+'STRONG: '+n.batter.strong:''))})]));
return h('section','ec-card ec-card--scout',{'aria-label':'The analyst\'s note'},[
h('div','ec-cap',null,[h('span','ec-cap-l',null,[icon('analyst','ec-cap-ic'),stamp('MARTIN\u2019S NOTE')])]),
h('div','ec-rows',null,rows),
n.zones.length?h('p','ec-foot',{text:'Their weak zones are on your bowling screen from the first ball.'}):null
]);
}
function markZones(zones){

var U=TC.Util;
if(!U|| !U.store|| !Array.isArray(zones)|| !zones.length)return;
try{
var b=U.store.get('tonk.bowl.scout.v1',{})||{},changed=false;
zones.forEach(function(z){if(z&&z.id!==undefined&&b[z.id]!==z.zone){b[z.id]=z.zone;changed=true;}});
var keys=Object.keys(b);
while(keys.length>300){delete b[keys.shift()];changed=true;}
if(changed)U.store.set('tonk.bowl.scout.v1',b);
}catch(e){}
}


EUI.seasonCard=function(p,sm,next){
if(!sm||typeof sm!=='object'|| !p)return false;
var E=p.economy;
if(E&&E.seen&&E.seen.card===sm.s)return false;
if(E&&E.seen)E.seen.card=sm.s;


if(statementEmpty(sm))return false;
var finished=false,stageDone=null;
function finish(go){
if(finished)return;
finished=true;
if(stageDone){var d=stageDone;stageDone=null;d();}
if(go&&typeof next==='function')next();
}
var item={
kind:'money',id:'money-season-'+sm.s,
run:function(done){
stageDone=done;
var cont=btn('btn-primary btn-block ec-sheet-go',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){K.closeModal(true);finish(true);},{fid:'ec-season-go'});
cont.setAttribute('data-primary','');


var evs=Array.isArray(sm.events)?sm.events.slice():[],offerLine=null;
if(sm.offers){
for(var ei=evs.length-1;ei>=0;ei--){
if(/ on the table\.$| want to buy you out of your deal\.$/.test(String(evs[ei]))){offerLine=String(evs[ei]).slice(0,-1);evs.splice(ei,1);break;}
}
}
var smv={};
for(var sk in sm)smv[sk]=sm[sk];
smv.events=evs;
var box=h('div','ec-sheet ec-sheet--season',null,[
h('div','ec-sheet-cap',null,[stamp('THE ACCOUNTS','ec-stamp--till')]),
statementEl(smv,'SEASON '+sm.s),
sm.offers?h('p','ec-sheet-note',{text:(offerLine||(sm.offers===1?'A bat deal is on the table':sm.offers+' bat deals are on the table'))+': MONEY \u2192 SPONSORS.'}):null,
h('div','ec-sheet-foot ec-sheet-foot--one',null,[cont])
]);
try{K.openModal(box,{cls:'pui-modal-card--ec',label:'The season\u2019s accounts',onClose:function(){finish(true);}});}catch(e){finish(true);return;}
K.sfx('coin_tick');
},
skip:function(){K.closeModal(true);finish(true);return true;},
cancel:function(){finish(false);K.closeModal(true);},
drop:function(){finish(false);}
};
if(PUI.stage&&typeof PUI.stage.push==='function')PUI.stage.push(item);
else item.run(function(){});
return true;
};
EUI.batSvg=batSvg;
TC.ProEconomyUI=EUI;
})(window.TC=window.TC||{});
