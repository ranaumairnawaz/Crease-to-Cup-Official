












(function(TC){
'use strict';
var MUI=TC.ManagerUI,X=MUI&&MUI.kit;
if(!X)return;
var K=X.K,h=X.h,append=X.append,setText=X.setText,toggle=X.toggle,upper=X.upper,str=X.str,num=X.num,arr=X.arr,clamp=X.clamp,
plural=X.plural,marks=X.marks,nameEl=X.nameEl,pill=X.pill,icon=X.icon,ovrBox=X.ovrBox,money=X.money,roleAb=X.roleAb,roleBadge=X.roleBadge,
teamOf=X.teamOf,crestOf=X.crestOf,flag=X.flag,card=X.card,note=X.note,kv=X.kv,holdBtn=X.holdBtn,primary=X.primary,panel=X.panel,
sheetTitle=X.sheetTitle,safe=X.safe,open=X.open,refresh=X.refresh,toast=X.toast,sheet=X.sheet,closeSheet=X.closeSheet,playerCard=X.playerCard,
starsEl=X.starsEl,lazyList=X.lazyList;
var hasOwn=Object.prototype.hasOwnProperty;
function M(){return TC.Manager||null;}
function C(){var Mg=M();return Mg&&Mg.club?Mg.club:null;}
function mgr(){return X.mgr();}
function UIs(){return X.state();}
function pr(t,v){return TC.Pron?TC.Pron.fill(String(t),TC.Pron.world?TC.Pron.world(v||null):v||null):String(t);}
function save(){var f=X.FL();try{if(f&&typeof f.save==='function')f.save();else X.dirty();}catch(e){X.dirty();}}
function wview(id){try{return TC.World&&typeof TC.World.player==='function'?TC.World.player(id):null;}catch(e){return null;}}
function lenText(n){return n===1?'1 SEASON':n+' SEASONS';}

var PL={at:0,key:'',v:null};
function planFor(m,ref){
var key=(m&&m.id)+'|'+ref+'|'+(m&&m.season)+'|'+(m&&m.seq)+'|'+(m&&m.yc&&m.yc.plan?m.yc.plan.seen:'');
if(PL.key===key&&Date.now()-PL.at<250)return PL.v;
PL.v=safe(function(){return C().planning(m,ref);},null);PL.key=key;PL.at=Date.now();
return PL.v;
}
function homeOf(m){var p=null;X.postsOf(m).forEach(function(x){if(!p&&(x.kind==='domestic'||x.kind==='club'))p=x;});return p;}
function domOf(m){var p=null;X.postsOf(m).forEach(function(x){if(!p&&x.kind==='domestic')p=x;});return p;}
function roleLine(r){return[roleAb(r),r.age?'AGE '+r.age:''].filter(Boolean).join(' · ');}
function nm(cls,name){return h('b','tc-fit '+(cls||'mg-prow-n'),null,nameEl('span',null,upper(name)));}
function clubErr(r,v){return(r&&r.text)||pr('{He} isn\'t available.',v);}
var SIGN_SAY={fund:'The bank does not stretch to that: the fee and the rest of the season\'s wages.',cap:'{His} wages break the cap. The board will not sign that.',
window:'The window is shut: three signings a season. An injury cover would open one more.',full:'The squad is full at eighteen. Release someone first.',
seller:'{His} province will not sell: they would be down to twelve.',loan:'{He} is on loan.',world:'Couldn\u2019t complete that.'};



MUI.officeTile=function(m,p,sm,hubTile){
if(!C()|| !m)return null;
var cv=0,pl=null,home=homeOf(m);
if(home){cv=arr(safe(function(){return C().cover(m,home.ref);},[])).filter(function(c){return c.open;}).length;pl=planFor(m,home.ref);}


var plan=pl&& !pl.error&&pl.preseason&& !pl.seen&&pl.n?pl.n:0;
var sub=cv?[h('b','num',{text:String(cv)}),' COVER OPEN']:plan?'OPTIONAL · '+plan:'EDIT · LOANS';
return hubTile('office','edit','THE OFFICE',sub,cv,function(){officeSheet(m);});
};
function officeRow(fid,ic,title,sub,fn,off){
return K.btn('btn-secondary btn-block mgy-office-b',[icon(ic),h('span','btn-2l-t',null,[h('span',null,{text:title}),h('small',null,{text:sub})]),icon('next')],
function(){closeSheet(true);fn();},{fid:fid,disabled: !!off,label:title});
}
function officeSheet(m){
var home=homeOf(m),dom=domOf(m),nonNat=X.postsOf(m).filter(function(x){return x.kind!=='national';}).length;
var pl=home?planFor(m,home.ref):null,cv=home?arr(safe(function(){return C().cover(m,home.ref);},[])).filter(function(c){return c.open;}).length:0;
sheet(h('div','mgy-office',null,[
sheetTitle('THE OFFICE','Edit your world and run the club.'),
officeRow('office-players','edit','EDIT PLAYERS','Rename anyone in your world. Change a look.',function(){open('club_players',{});}),
officeRow('office-kit','squad','EDIT MY CLUB',nonNat?'The name, the code, the kit.':'A country keeps its flag.',function(){open('club_kit',{});},!nonNat),
officeRow('office-plan','clipboard','WHO MIGHT RETIRE OR LEAVE',pl&& !pl.error?(pl.n?pl.n+' '+plural(pl.n,'NAME')+' TO THINK ABOUT':'NOBODY, FOR NOW'):'A club\'s or a province\'s card.',function(){open('club_plan',{});},!home),
officeRow('office-loans','swap','LOANS AND INJURY COVER',dom?(cv?cv+' INJURY COVER OPEN':'Out for games, in for cover.'):'A province\'s business.',function(){open('club_loans',{});},!dom)
]),{label:'The office',key:'office',cls:'mg-sheet--narrow'});
}
MUI.officeSheet=officeSheet;

MUI.nextLines=function(m,sm){
if(!C()|| !m||(sm&&sm.seasonOver))return null;
var home=homeOf(m),out=[];
if(!home)return null;
arr(safe(function(){return C().cover(m,home.ref);},[])).forEach(function(c){
if(!c.open||out.length)return;
out.push(K.tap('mg-next-ask mgy-next-cover',{'data-fid':'hub-cover','aria-label':'Injury cover: open the loans'},[icon('plus','mg-mood-ic'),
h('span',null,{text:marks('INJURY COVER: '+upper(c.short||c.name)+' OUT · ONE SIGNING OUTSIDE THE WINDOW')}),icon('next','mg-next-ask-go')],function(){open('club_loans',{tab:'in'});}));
});
var pl=planFor(m,home.ref),sv=TC.ManagerSeason?safe(function(){return TC.ManagerSeason.summer(m);},null):null;
if(pl&& !pl.error&&pl.preseason&& !pl.seen&&pl.n&& !sv){




out.push(K.tap('mg-next-ask mgy-next-plan',{'data-fid':'hub-plan','aria-label':'Optional: contracts and retirements, '+pl.n+' '+plural(pl.n,'name').toLowerCase()+'. Before the season, who might retire or leave'},[icon('clipboard','mg-mood-ic'),
h('span',null,{text:marks('OPTIONAL · CONTRACTS AND RETIREMENTS · '+pl.n+' '+plural(pl.n,'NAME'))}),icon('next','mg-next-ask-go')],function(){open('club_plan',{});}));
}
return out.length?out:null;
};
MUI.squadTools=function(m,p){
if(!C()|| !p||(p.kind!=='domestic'&&p.kind!=='club'))return null;
return h('div','mg-squad-tools mgy-tools',null,[
K.btn('btn-secondary btn-sm',[icon('clipboard'),h('span',null,{text:'WHO MIGHT LEAVE'})],function(){open('club_plan',{});},{fid:'squad-plan',label:'Who might retire or leave'}),
p.kind==='domestic'?K.btn('btn-secondary btn-sm',[icon('swap'),h('span',null,{text:'LOANS'})],function(){open('club_loans',{});},{fid:'squad-loans',label:'Loans and injury cover'}):null
]);
};

MUI.cardTags=function(v,row,tags){
var e=v&&v.edited;
if(e&&e.name)tags.push(pill([icon('edit'),h('b',null,{text:marks('RENAMED BY YOU · SHIPPED AS '+upper(e.was||''))})],'mgy-pill--edit'));
else if(e&&e.look)tags.push(pill([icon('edit'),h('b',null,{text:'NEW LOOK BY YOU'})],'mgy-pill--edit'));
var m=mgr(),L=m&&m.yc&&m.yc.loans?m.yc.loans:null;
if(L&&L.inn&&L.inn[v.id])tags.push(pill([icon('swap'),h('b',null,{text:'ON LOAN · '+L.inn[v.id].left+' '+plural(L.inn[v.id].left,'MATCH','MATCHES')+' LEFT'})],'mgy-pill--loan'));
};
MUI.cardActs=function(m,p,id,v,row){
if(!C())return null;
var Y=m.yc||{},L=Y.loans||{};
if(L.inn&&L.inn[id])return{only:[]};
var out=[],c=row.contract,R=Y.renew?Y.renew[id]:null;
if(c&&c.until<=m.season&& !c.release&& !(R&&R.s===m.season)&& !(Y.walked&&Y.walked[id]===m.season))
out.push(primary(K.btn('btn-primary btn-sm',[icon('contract'),h('span',null,{text:'NEW DEAL'})],function(){closeSheet(true);haggleSheet(id,'renew',p.ref);},{fid:'pc-renew',label:'Negotiate a new contract'})));
var inXI=false;
arr(safe(function(){return M().formats(p);},[])).forEach(function(fk){if(arr(safe(function(){return M().xi(m,p.ref,fk);},[])).indexOf(id)>=0)inXI=true;});
if(!inXI&& !row.injury&&m.cur&& !m.cur.done&& !m.cur.ended)
out.push(holdBtn('btn-secondary btn-sm',[icon('swap'),h('span',null,{text:'LOAN OUT'})],function(){closeSheet(true);loanOutAct(id);},{fid:'pc-loan',hint:'HOLD TO LOAN',busy:'LOANING\u2026',label:'Loan out for the season'}));
return out;
};

MUI.signActs=function(m,dom,r){
if(!C())return null;
return[
primary(K.btn('btn-primary btn-sm',[icon('contract'),h('span',null,{text:'NEGOTIATE'})],function(){closeSheet(true);haggleSheet(r.id,'sign',dom.ref);},{fid:'pc-negotiate',label:'Negotiate'})),
K.btn('btn-secondary btn-sm',[h('span',null,{text:pr('PAY WHAT {HE} ASKS',wview(r.id))})],function(){closeSheet(true);payAsk(r.id,'sign',dom.ref);},{fid:'pc-payask',label:'Pay the asking terms'})
];
};
MUI.signNote=function(m,dom){
if(!C()|| !dom)return null;
var cv=arr(safe(function(){return C().cover(m,dom.ref);},[])).filter(function(c){return c.open;})[0];
if(!cv)return null;
return h('p','mg-note mgy-note--cover',null,[icon('plus'),h('span',null,{text:marks('INJURY COVER · '+upper(cv.short||cv.name)+' IS OUT. Your next signing, or a loan, is outside the window.')})]);
};

MUI.renewRow=function(m,x,rel){
if(!C())return null;
var Y=m.yc||{},R=Y.renew?Y.renew[x.id]:null;
if(R&&R.s===m.season)return{sub:R.walk?'NO DEAL · GOES AT THE SEASON\'S END':'AGREED · '+money(R.wage)+' · '+lenText(R.len),btn:null};
if(Y.walked&&Y.walked[x.id]===m.season)return{sub:'WALKED AWAY',btn:null};
var a=safe(function(){return C().haggle.ask(m,x.id,'renew',x.post);},null);
return{sub:a?'ASKS '+a.wageText+' · '+lenText(a.len):money(x.wage)+' A SEASON',
btn:rel?null:K.btn('btn-sm btn-primary mgy-neg','NEGOTIATE',function(){haggleSheet(x.id,'renew',x.post);},{fid:'neg-'+x.id})};
};
MUI.backFirst=function(){
var P=TC.ProUI;
if(P&&typeof P.lookEditing==='function'&&P.lookEditing()&&typeof P.lookBack==='function')return P.lookBack();
return false;
};


var HG={holder:null,offer:null,say:null,result:null,kind:null,id:null,ref:null};
function opener(v,kind){
return pr(kind==='renew'?'{He} has come in, sat down and not taken {his} coat off.':'{His} agent has a folder. It is labelled "Numbers".',v);
}
function stepOf(v){return v>=50000?5000:v>=10000?1000:500;}
function haggleSheet(id,kind,ref){
var m=mgr(),Cl=C();
if(!m|| !Cl)return;
var v=Cl.haggle.open(m,id,kind,ref);
if(!v||v.error){toast({text:clubErr(v,wview(id))});return;}
HG.kind=v.kind;HG.id=id;HG.ref=v.ref;HG.say=null;HG.result=null;
HG.offer={fee:v.pos.fee,wage:v.pos.wage,len:v.pos.len};
HG.holder=h('div','mgy-table-holder');
paintTable(v);
sheet(HG.holder,{label:v.kind==='renew'?'A new contract':'The table',key:'table',cls:'mgy-sheet--table',onClose:function(){safe(function(){return Cl.haggle.close(m);},null);X.dirty();}});
}
MUI.haggleSheet=haggleSheet;
function stepper(key,label,val,min,max,onChange){
var out=h('b','mgy-step-v num',{text:money(val)});
var set=function(nv){nv=clamp(nv,min,max);HG.offer[key]=nv;setText(out,money(nv));onChange(nv);};
var row=h('div','mgy-step',{role:'group','aria-label':label},[
h('small','mgy-step-l',{text:label}),
K.btn('btn-icon mgy-step-b',h('span',null,{text:'\u2212'}),function(){set(HG.offer[key]-stepOf(HG.offer[key]));},{fid:'step-'+key+'-down',label:label+' down'}),
out,
K.btn('btn-icon mgy-step-b',h('span',null,{text:'+'}),function(){set(HG.offer[key]+stepOf(HG.offer[key]));},{fid:'step-'+key+'-up',label:label+' up'})
]);
return row;
}
function paintTable(v){
var m=mgr(),Cl=C(),holder=HG.holder,p=v.player||{},pv=wview(v.pid);
if(!holder)return;
holder.innerHTML='';
var sign=v.kind==='sign',open0=v.status==='open',gone=v.status==='walked'||v.status==='left';
var head=sheetTitle(sign?'THE TABLE':'A NEW CONTRACT',sign?'Signing from '+(v.free?'the free agents':v.fromName)+'. Up to three offers.':v.team+' · '+pr('{his} contract ends this season. Up to three offers.',pv));
var who=h('div','mgy-who',null,[ovrBox(p.ovr||0),h('span','mg-prow-txt',null,[nm('mg-prow-n',v.name),h('small','mg-prow-m num',null,[roleBadge(p),h('span',null,{text:marks((p.age?'AGE '+p.age:'')+(v.star?' · STAR':'')+(v.oneYear?' · WANTS ONE YEAR':''))})])]),
h('span','mgy-pat mgy-pat--'+clamp(v.patience,0,3),null,[h('small',null,{text:'PATIENCE'}),h('b',null,{text:v.patienceWord})])]);
var asks=h('div','mg-sumstrip mgy-asks'+(sign&& !v.free?' mg-sumstrip--3':''),null,[kv(pr('{HE} ASKS',pv),v.askText.wage+'/S'),sign&& !v.free?kv('FEE',v.askText.fee):null,kv('WANTS',upper(v.prefText))]);
var say=HG.say||(v.last&&v.last.say)||opener(pv,v.kind);
var bubble=h('p','mgy-say'+(HG.result==='walk'?' is-walk':HG.result==='final'||v.final?' is-final':''),{role:'status','aria-live':'polite',text:'"'+say+'"'});
var theirs=v.round>0&&open0?h('div','mgy-theirs',null,[h('small',null,{text:v.final?'THEIR FINAL WORD':'THEY SAY'}),
h('b','num',{text:marks((sign&& !v.free?v.posText.fee+' FEE · ':'')+v.posText.wage+'/S · '+upper(v.posText.len))})]):null;
var kids=[head,who,asks,bubble,theirs];
if(open0&& !v.final){
var maxW=Math.max(v.pos.wage,HG.offer.wage),maxF=Math.max(v.pos.fee,HG.offer.fee);
kids.push(h('h4','mg-pc-h mgy-yours',{text:'YOUR OFFER'+(v.round?' · ROUND '+(v.round+1)+' OF '+v.rounds:'')}));
kids.push(stepper('wage','WAGE A SEASON',HG.offer.wage,0,maxW,function(){}));
if(sign&& !v.free)kids.push(stepper('fee','FEE',HG.offer.fee,0,maxF,function(){}));
kids.push(h('div','mgy-len',null,[h('small','mgy-step-l',{text:'LENGTH'}),K.chipRow([1,2,3].map(function(n){return{id:n,label:lenText(n)};}),HG.offer.len,function(n){HG.offer.len=Number(n);paintTable(Cl.haggle.view(m));},'Length')]));
kids.push(h('p','mgy-money num',{text:marks(sign?'FUND '+v.fundText+' · WAGES '+money(v.bill)+' OF '+money(v.cap)+' CAP'+(v.cover?' · INJURY COVER':''):(v.now?'NOW '+v.now.wageText+' A SEASON':''))}));
}
var acts=[];
if(open0&& !v.final)acts.push(primary(K.btn('btn-primary btn-block',[h('span',null,{text:'MAKE THE OFFER'}),icon('next')],function(){offerAct();},{fid:'tbl-offer'})));
if(open0&&v.round>0)acts.push(K.btn((v.final?'btn-primary':'btn-secondary')+' btn-block',[icon('check'),h('span',null,{text:'ACCEPT · '+v.posText.wage+(sign&& !v.free?' · '+v.posText.fee:'')})],function(){acceptAct();},{fid:'tbl-accept'}));
if(open0&&v.round===0)acts.push(K.btn('btn-secondary btn-block',[h('span','btn-2l-t',null,[h('span',null,{text:pr('PAY WHAT {HE} ASKS',pv)}),h('small',null,{text:'THE ASSISTANT SIGNS IT. NO HAGGLING.'})])],function(){payAsk(HG.id,HG.kind,HG.ref);},{fid:'tbl-payask'}));
if(open0)acts.push(K.confirmBtn('btn-ghost btn-block',sign?'WALK AWAY':pr('LET {HIM} GO',pv),'TAP AGAIN',function(){walkAct();},{fid:'tbl-walk'}));
if(gone|| !open0)acts.push(K.btn('btn-secondary btn-block','CLOSE',function(){closeSheet();},{fid:'tbl-close'}));
kids.push(h('div','mgy-acts',null,acts));
append(holder,h('div','mgy-table mgy-table--'+v.kind+(gone?' is-gone':''),null,kids));
}
function signedDone(r,say){
var s=r&&r.signed;
if(s&&s.war&&MUI.warSheet){save();closeSheet(true);MUI.warSheet(s.war);return;}
if(s&&s.ok){save();closeSheet(true);toast({title:'SIGNED',icon:'contract',text:say||''});refresh();return;}
var e=s&&s.error;
toast({text:pr(SIGN_SAY[e]||'The deal fell through.',wview(HG.id))});
var v=C().haggle.view(mgr());
if(v)paintTable(v);
}
function offerAct(){
var m=mgr(),Cl=C();
var r=Cl.haggle.offer(m,{fee:HG.offer.fee,wage:HG.offer.wage,len:HG.offer.len});
if(!r||r.error){toast({text:clubErr(r,wview(HG.id))});return;}
HG.say=r.say;HG.result=r.result;
if(r.result==='accept'){if(HG.kind==='sign'){signedDone(r,r.say);return;}save();closeSheet(true);toast({title:'AGREED',icon:'contract',text:r.say});refresh();return;}
if(r.counter){HG.offer.fee=Math.min(HG.offer.fee,r.counter.fee);HG.offer.len=r.counter.len;}
X.dirty();
paintTable(r.view);
}
function acceptAct(){
var m=mgr(),r=C().haggle.accept(m);
if(!r||r.error){toast({text:clubErr(r,wview(HG.id))});return;}
if(HG.kind==='sign'){signedDone(r,r.say);return;}
save();closeSheet(true);toast({title:'AGREED',icon:'contract',text:r.say});refresh();
}
function walkAct(){
var m=mgr(),r=C().haggle.walk(m);
if(!r||r.error){closeSheet();return;}
save();
HG.say=r.say||pr('You stood up, thanked {him}, and left. {His} agent kept the folder.',wview(HG.id));HG.result='walk';
paintTable(r.view);
refresh();
}
function payAsk(id,kind,ref){
var m=mgr(),r=C().haggle.payAsk(m,id,kind,ref);
if(!r||r.error){toast({text:clubErr(r,wview(id))});return;}
HG.id=id;HG.kind=kind;
if(kind==='renew'){save();closeSheet(true);toast({title:'AGREED',icon:'contract',text:r.say});refresh();return;}
signedDone(r,r.say);
}


function loanOutAct(id){
var m=mgr(),r=C().loans.out(m,id);
if(!r||r.error){toast({text:clubErr(r,wview(id))});return;}
save();toast({title:'ON LOAN',icon:'swap',text:r.text});refresh();
}
function loanInAct(id){
var m=mgr(),r=C().loans.inn(m,id);
if(!r||r.error){toast({text:clubErr(r,wview(id))});return;}
save();toast({title:r.cover?'INJURY COVER':'ON LOAN',icon:'swap',text:r.text});refresh();
}
function promoteAct(ref,id){
var m=mgr(),r=safe(function(){return M().dynasty.promote(m,ref,id);},null);
if(!r||r.error){toast({text:r&&r.error==='full'?'The squad is full at eighteen. Release someone first.':pr('{He} is staying in the academy.',wview(id))});return;}
save();toast({title:'PROMOTED',icon:'academy',text:pr('{He} is on the first team\'s books. {He} has been given a locker. It sticks.',wview(id))});refresh();
}


MUI.define('club_players',function(d){
var m=mgr(),Cl=C(),S0=UIs(),ui=S0.ui.edp||(S0.ui.edp={ref:null,name:''});
if(!m|| !Cl)return panel({title:'EDIT PLAYERS',body:[K.empty('The editor is not in this build. The names stay as shipped.','edit')]});
if(d.ref&& !d.__refSet){ui.ref=d.ref;d.__refSet=true;}
var T=safe(function(){return Cl.editor.teams(m);},null)||{groups:[],edited:0};
var intro=[h('div','mgy-ed-head',null,[icon('edit','mgy-ed-ic'),h('span',null,[h('b',null,{text:'YOUR NAMES, YOUR WORLD'}),h('small',null,{text:'Rename anyone in this career, change a look. Each edit is yours, and says so on the card. This save only. For every mode at once: Settings, MORE, NAMES.'})])])];
var lists=[],scr;
if(!ui.ref){
lists.push(card('RENAMED BY YOU',h('span','num',{text:String(T.edited)}),[h('ol','mg-rows',null,[h('li',null,K.tap('mg-row mgy-trow',{'data-fid':'edt-edited','aria-label':'Renamed by you, '+T.edited},[
h('span','mgy-trow-ic',null,icon('edit')),h('span','mg-prow-txt',null,[h('b',null,{text:T.edited?'EVERY MAN YOU HAVE RENAMED':'NOBODY YET'}),h('small',null,{text:T.edited?T.edited+' '+plural(T.edited,'EDIT'):'THE NAMES ARE AS SHIPPED'})]),icon('next','mgy-trow-go')],function(){ui.ref='edited';refresh();}))])]));
arr(T.groups).forEach(function(g){
if(!g.teams.length)return;
lists.push(card(g.label,h('span','num',{text:String(g.teams.length)}),[lazyList('ol','mg-rows',g.teams,function(t){
var isNat=t.ref.indexOf('nat:')===0;
return h('li',null,K.tap('mg-row mgy-trow',{'data-fid':'edt-'+t.ref,'aria-label':t.name},[
isNat?flag(t.code,'mgy-trow-flag'):crestOf(t.ref,'mgy-trow-badge tc-crest-sm'),
h('span','mg-prow-txt',null,[h('b','mgy-trow-n',{text:upper(t.name)}),h('small',null,{text:isNat?'THE NATIONAL POOL':t.n+' PLAYERS'})]),icon('next','mgy-trow-go')],function(){ui.ref=t.ref;refresh();}));
},12,8)]));
});
scr=panel({title:'EDIT PLAYERS',cls:'mgy-panel--edp panel--wide',cols:{a:intro,b:lists},scrollKey:'edp-all'});
return scr;
}
var rows=safe(function(){return Cl.editor.players(m,ui.ref);},[]),team=ui.ref==='edited'?null:teamOf(ui.ref);
var isNat=ui.ref.indexOf('nat:')===0;
var head=h('div','mgy-ed-team',null,[ui.ref==='edited'?h('span','mgy-trow-ic',null,icon('edit')):isNat?flag(ui.ref.slice(4),'mgy-trow-flag'):crestOf(ui.ref,'mgy-ed-badge'),
h('span',null,[h('b',null,{text:ui.ref==='edited'?'RENAMED BY YOU':upper(team.name)}),h('small',null,{text:'TAP A PLAYER TO RENAME'})])]);
intro.push(head);
intro.push(K.btn('btn-secondary btn-sm mgy-ed-all',[icon('back'),h('span',null,{text:'EVERY SIDE'})],function(){ui.ref=null;refresh();},{fid:'edp-all'}));
lists.push(rows.length?card(ui.ref==='edited'?'YOUR EDITS':'THE PLAYERS',h('span','num',{text:String(rows.length)}),[lazyList('ol','mg-rows',rows,function(r){
var tag=r.edited&&r.edited.name?'RENAMED':r.edited&&r.edited.look?'NEW LOOK':'';
return h('li',null,K.tap('mg-row mg-prow mgy-prow'+(tag?' is-edited':''),{'data-fid':'edp-'+r.id,'aria-label':r.name+', edit'},[
ovrBox(r.ovr),
h('span','mg-prow-txt',null,[nm('mg-prow-n',r.name),h('small','mg-prow-m num',null,[roleBadge(r),h('span',null,{text:marks(['AGE '+r.age,tag?tag:''].filter(Boolean).join(' · '))})])]),
icon('edit','mgy-trow-go')
],function(){editSheet(r.id);}));
},14,8)]):K.empty(ui.ref==='edited'?'No one renamed yet.':'No players here.','edit'));
scr=panel({title:'EDIT PLAYERS',cls:'mgy-panel--edp panel--wide',cols:{a:intro,b:lists},scrollKey:'edp-'+ui.ref});
scr.__back=function(){ui.ref=null;refresh();return true;};
return scr;
},'Edit players');
function editSheet(id){
var m=mgr(),Cl=C(),v=wview(id);
if(!m|| !Cl|| !v)return;
var e=v.edited||{},was=e.was||v.name,nat=TC.ProData&&TC.ProData.nation?TC.ProData.nation(v.nation):null;
var input=h('input','pui-input mgy-input',{type:'text',value:v.name,maxlength:'24',autocomplete:'off',autocapitalize:'words',spellcheck:'false','aria-label':'Player name',enterkeyhint:'done','data-fid':'edp-name'});
['keydown','keyup','keypress'].forEach(function(t){input.addEventListener(t,function(ev){ev.stopPropagation();if(t==='keydown'&&ev.key==='Enter')saveName();});});
function saveName(){
var r=Cl.editor.rename(m,id,input.value);
if(!r||r.error){toast({text:clubErr(r,v)});return;}
save();closeSheet(true);
toast({title:r.reset?'AS SHIPPED':'RENAMED',icon:'edit',text:r.reset?'Back to '+r.name+'.':'Renamed '+r.name+'.'});
refresh();
}
var P=TC.ProUI,canLook= !!(P&&typeof P.lookEditor==='function'&&typeof P.lookEditable==='function'&&safe(function(){return P.lookEditable();},false));
var kit=teamOf(v.team).kit||K.kitOf(nat||null);
var face=h('div','pui-prof-face mg-face mgy-ed-face',{style:{'--kit':(kit&&kit.shirt)||'#1E3563','--kit2':(kit&&kit.accent)||'#3FD0E8'}},K.lazyPortrait(v.look,kit,'mg-face-img'));
sheet(h('div','mgy-edsheet',null,[
h('div','mgy-ed-top',null,[face,h('div','mgy-ed-id',null,[nm('mg-pc-name',v.name),h('small',null,{text:e.name?'YOUR EDIT · SHIPPED AS '+upper(was):'THE NAME AS SHIPPED'}),
h('span','mg-pc-nat',null,[flag(v.nation,'mg-pc-flag'),h('span',null,{text:upper(v.teamName||'')})])])]),
h('h4','mg-pc-h',{text:'NAME'}),
input,
h('div','mgy-ed-acts',null,[
e.name?K.btn('btn-ghost btn-sm','RESET NAME',function(){input.value=was;saveName();},{fid:'edp-reset'}):null,
canLook?K.btn('btn-secondary btn-sm',[icon('edit'),h('span',null,{text:'EDIT LOOK'})],function(){closeSheet(true);lookAct(id,v,kit);},{fid:'edp-look'}):null,
e.look?K.confirmBtn('btn-ghost btn-sm','RESET LOOK','SURE?',function(){Cl.editor.reset(m,id,'look');save();closeSheet(true);refresh();},{fid:'edp-look-reset'}):null
]),
canLook?null:note('Looks are edited in the game itself, with the 3D preview.','mg-note--quiet'),
primary(K.btn('btn-primary btn-block',[h('span',null,{text:'SAVE'}),icon('check')],function(){saveName();},{fid:'edp-save'}))
]),{label:'Edit '+v.name,key:'edp',cls:'mg-sheet--narrow mgy-sheet--ed'});
}
MUI.editPlayerSheet=editSheet;
function lookAct(id,v,kit){
var m=mgr(),Cl=C(),P=TC.ProUI;
P.lookEditor({look:v.look||{},name:v.name,kit:kit,onOpen:function(){MUI.setHidden(true);},
onSave:function(lk,name){
Cl.editor.setLook(m,id,lk);

if(name&&name!==str(v.name).slice(0,16))Cl.editor.rename(m,id,name);
save();
},
onClose:function(saved){MUI.setHidden(false);refresh();if(saved)toast({title:'NEW LOOK',icon:'edit',text:'New look saved.'});}});
}


var DESIGN_WORD={panels:'PANELS',sides:'SIDES',hoop:'HOOP',sash:'SASH',yoke:'YOKE',chevron:'CHEVRON',fade:'FADE',stripes:'STRIPES',classic:'CLASSIC',halves:'HALVES'};
var SV=0;

function shirtMarkup(kit,px){
var Kt=TC.Kits;
if(Kt&&typeof Kt.shirtSvg==='function'){try{return Kt.shirtSvg(kit,px);}catch(e){}}
var id='mgysh'+(++SV),Sh=kit.shirt||'#808080',A=kit.accent||Sh,T=kit.trim||A,d=kit.design||'panels';
var body='M8 2.5 L5 3.6 L1.5 7.2 L4 10.2 L6 8.8 L6 21.5 L18 21.5 L18 8.8 L20 10.2 L22.5 7.2 L19 3.6 L16 2.5 Q12 5.2 8 2.5 Z';
var art={
panels:'<path d="M5 3.6 L8 2.5 Q12 5.2 16 2.5 L19 3.6 L18 7 L6 7 Z" fill="'+A+'"/><rect x="6" y="9" width="1.6" height="12.5" fill="'+A+'"/><rect x="16.4" y="9" width="1.6" height="12.5" fill="'+A+'"/>',
sides:'<rect x="0" y="0" width="8.2" height="24" fill="'+A+'"/><rect x="15.8" y="0" width="8.2" height="24" fill="'+A+'"/><rect x="8.2" y="0" width="0.8" height="24" fill="'+T+'"/><rect x="15" y="0" width="0.8" height="24" fill="'+T+'"/>',
hoop:'<rect x="0" y="10.6" width="24" height="3.6" fill="'+A+'"/><rect x="0" y="10" width="24" height="0.6" fill="'+T+'"/><rect x="0" y="14.2" width="24" height="0.6" fill="'+T+'"/>',
sash:'<path d="M4 2 L8.5 2 L21 22 L16.5 22 Z" fill="'+A+'"/><path d="M8.5 2 L9.3 2 L21.8 22 L21 22 Z" fill="'+T+'"/>',
yoke:'<path d="M0 0 L24 0 L24 8.4 L0 8.4 Z" fill="'+A+'"/><rect x="0" y="8.4" width="24" height="0.7" fill="'+T+'"/>',
chevron:'<path d="M0 4 L12 13 L24 4 L24 8.2 L12 17.2 L0 8.2 Z" fill="'+A+'"/>',
fade:'<defs><linearGradient id="'+id+'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stop-color="'+Sh+'"/><stop offset="1" stop-color="'+A+'"/></linearGradient></defs><rect x="0" y="0" width="24" height="24" fill="url(#'+id+'g)"/>',
stripes:'<rect x="7" y="0" width="1.8" height="24" fill="'+A+'"/><rect x="11.1" y="0" width="1.8" height="24" fill="'+A+'"/><rect x="15.2" y="0" width="1.8" height="24" fill="'+A+'"/>',
classic:'<rect x="0" y="18.6" width="24" height="1.6" fill="'+T+'"/><path d="M3 5.25 L4.75 10.25 M21 5.25 L19.25 10.25" stroke="'+T+'" stroke-width="2.4"/>',
halves:'<rect x="12" y="0" width="12" height="24" fill="'+A+'"/>'
}[d]||'';
return'<svg class="tc-kit-shirt" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="'+(px||24)+'" height="'+(px||24)+'" aria-hidden="true">'+
'<defs><clipPath id="'+id+'"><path d="'+body+'"/></clipPath></defs><g clip-path="url(#'+id+')"><path d="'+body+'" fill="'+Sh+'"/>'+art+'</g>'+
'<path d="M8 2.5 Q12 5.2 16 2.5" fill="none" stroke="'+T+'" stroke-width="1.3"/><path d="'+body+'" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="0.7" stroke-linejoin="round"/></svg>';
}
function shirtEl(kit,px,cls){return h('span','mgy-shirt '+(cls||''),{html:shirtMarkup(kit,px),'aria-hidden':'true'});}
MUI.define('club_kit',function(d){
var m=mgr(),Cl=C(),S0=UIs(),ui=S0.ui.kit||(S0.ui.kit={ref:null,draft:null});
if(!m|| !Cl)return panel({title:'MY CLUB',body:[K.empty('The editor is not in this build.','squad')]});
if(d.ref&& !d.__refSet){ui.ref=d.ref;ui.draft=null;d.__refSet=true;}
var V=safe(function(){return Cl.editor.club(m,ui.ref||undefined);},null);
if(!V||V.error)return panel({title:'MY CLUB',body:[K.empty((V&&V.text)||'No club to edit. A country keeps its flag.','squad')]});
if(ui.ref!==V.ref|| !ui.draft){ui.ref=V.ref;ui.draft={name:V.name,code:V.code,kit:{shirt:V.kit.shirt,accent:V.kit.accent,trim:V.kit.trim||V.kit.accent,design:V.kit.design||'panels'}};}
var D=ui.draft,level={club:'club',domestic:'domestic',franchise:'franchise'}[V.kind]||'domestic';
var prev=h('div','mgy-kitprev',{'aria-live':'polite'});
var draftTeam=function(){var k={};for(var x in V.kit)if(hasOwn.call(V.kit,x))k[x]=V.kit[x];k.shirt=D.kit.shirt;k.accent=D.kit.accent;k.trim=D.kit.trim;k.design=D.kit.design;k.cap=D.kit.shirt;
return{ref:V.ref,kind:V.kind==='domestic'?'dom':V.kind,name:D.name||V.name,short:D.code||V.code,code:D.code||V.code,shortName:D.name,kit:k,level:level,edited:{name:true,kit:true}};};
var paintPrev=function(){
prev.innerHTML='';
var t=draftTeam();
append(prev,[K.crest(t,'mgy-kit-crest tc-crest-lg',level),shirtEl(t.kit,96,'mgy-kit-shirt'),
h('span','mgy-kit-id',null,[h('b','mgy-kit-name',{text:upper(t.name)}),h('small','num',{text:upper(t.code)+' · '+(DESIGN_WORD[t.kit.design]||upper(t.kit.design))})])]);
};
paintPrev();
var nameIn=h('input','pui-input mgy-input',{type:'text',value:D.name,maxlength:'28',autocomplete:'off',autocapitalize:'words',spellcheck:'false','aria-label':'Club name','data-fid':'kit-name'});
var codeIn=h('input','pui-input mgy-input mgy-input--code',{type:'text',value:D.code,maxlength:'4',autocomplete:'off',autocapitalize:'characters',spellcheck:'false','aria-label':'Short code','data-fid':'kit-code'});
[nameIn,codeIn].forEach(function(inp){
['keydown','keyup','keypress'].forEach(function(t){inp.addEventListener(t,function(ev){ev.stopPropagation();});});
inp.addEventListener('input',function(){if(inp===codeIn){codeIn.value=codeIn.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);D.code=codeIn.value;}else D.name=nameIn.value;paintPrev();});
});
var swatches=function(key,label){
var row=h('div','mgy-swatches',{role:'group','aria-label':label});
V.palette.forEach(function(c,i){
var b=K.tap('mgy-sw'+(upper(D.kit[key])===c?' is-on':''),{'data-fid':'sw-'+key+'-'+i,'aria-label':label+' '+c,'aria-pressed':upper(D.kit[key])===c?'true':'false',style:{'--sw':c}},[h('i','mgy-sw-dot')],function(){
D.kit[key]=c;
[].slice.call(row.children).forEach(function(el){toggle(el,'is-on',el===b);el.setAttribute('aria-pressed',el===b?'true':'false');});
paintPrev();paintDesigns();
});
row.appendChild(b);
});
return[h('h4','mg-pc-h',{text:label}),row];
};
var dRow=h('div','mgy-designs',{role:'group','aria-label':'Design'});
var paintDesigns=function(){
dRow.innerHTML='';
V.designs.forEach(function(ds){
var k={shirt:D.kit.shirt,accent:D.kit.accent,trim:D.kit.trim,design:ds},on=D.kit.design===ds;
dRow.appendChild(K.tap('mgy-dsg'+(on?' is-on':''),{'data-fid':'dsg-'+ds,'aria-pressed':on?'true':'false','aria-label':'Design '+ds},[shirtEl(k,40),h('small',null,{text:DESIGN_WORD[ds]||upper(ds)})],function(){D.kit.design=ds;paintDesigns();paintPrev();}));
});
};
paintDesigns();
var chips=V.posts.length>1?K.chipRow(V.posts.map(function(x){return{id:x.ref,label:upper(teamOf(x.ref).shortName||x.name)};}),V.ref,function(r){ui.ref=r;ui.draft=null;refresh();},'Side'):null;
var shipped=V.edited?note('Your edit. As shipped: '+V.orig.name+' ('+V.orig.code+').','mgy-note--edit'):note('As shipped. Rename it, recolour it: this career only.','mg-note--quiet');
var a=[chips,prev,shipped];
var b=[card('THE NAME',null,[h('h4','mg-pc-h',{text:'CLUB NAME'}),nameIn,h('h4','mg-pc-h',{text:'SHORT CODE · 2-4 LETTERS'}),codeIn]),
card('THE KIT',null,[].concat(swatches('shirt','SHIRT'),swatches('accent','SLEEVES AND PANELS'),swatches('trim','TRIM'),[h('h4','mg-pc-h',{text:'DESIGN'}),dRow]))];
var foot=[V.edited?K.confirmBtn('btn-secondary','AS SHIPPED','SURE?',function(){Cl.editor.resetClub(m,V.ref);ui.draft=null;save();toast({text:'Back as shipped.'});refresh();},{fid:'kit-reset'}):null,
primary(K.btn('btn-primary',[h('span',null,{text:'SAVE'}),icon('check')],function(){
var r=Cl.editor.setClub(m,V.ref,{name:D.name,code:D.code,kit:{shirt:D.kit.shirt,accent:D.kit.accent,trim:D.kit.trim,design:D.kit.design}});
if(!r||r.error){toast({text:(r&&r.text)||'Couldn\u2019t save that. Try again.'});return;}
ui.draft=null;save();toast({title:'MY CLUB',icon:'squad',text:'Saved.'});refresh();
},{fid:'kit-save'}))];
return panel({title:'MY CLUB',cls:'mgy-panel--kit panel--wide',cols:{a:a,b:b},foot:foot,footCls:'panel-foot--row',scrollKey:'kit-'+V.ref});
},'Edit my club');


function planAct(m,p,x,kind){
var a=x.act;
if(a==='renew'){
var c=m.contracts[x.id];
if(c&&c.until<=m.season)return K.btn('btn-primary btn-sm',[icon('contract'),h('span',null,{text:'NEW DEAL'})],function(){haggleSheet(x.id,'renew',p.ref);},{fid:'plan-renew-'+x.id});
return null;
}
if(a==='loan')return K.btn('btn-secondary btn-sm',[icon('swap'),h('span',null,{text:'LOANS'})],function(){open('club_loans',{});},{fid:'plan-loan-'+x.id});
if(a==='promote')return holdBtn('btn-primary btn-sm',[icon('up'),h('span',null,{text:'PROMOTE'})],function(){promoteAct(p.ref,x.id);},{fid:'plan-promote-'+x.id,hint:'HOLD TO PROMOTE',busy:'PROMOTING\u2026',label:'Promote'});
if(a==='academy')return K.btn('btn-secondary btn-sm',[icon('academy'),h('span',null,{text:'THE ACADEMY'})],function(){open('academy',{});},{fid:'plan-acad-'+x.id});
if(a==='market'&&p.kind==='domestic')return K.btn('btn-secondary btn-sm',[icon('pen'),h('span',null,{text:'SIGNINGS'})],function(){open('signings',{});},{fid:'plan-mkt-'+x.id});
if(a==='pick')return K.btn('btn-secondary btn-sm',[icon('clipboard'),h('span',null,{text:'SELECTION'})],function(){open('selection',{});},{fid:'plan-pick-'+x.id});
return K.btn('btn-secondary btn-sm',[icon('info'),h('span',null,{text:pr('{HIS} CARD',wview(x.id))})],function(){playerCard(x.id);},{fid:'plan-card-'+x.id});
}
function planRow(m,p,x,chip,kind){
return h('li','mgy-plrow mgy-plrow--'+kind,null,[
K.tap('mg-row mg-prow mgy-plrow-top',{'data-fid':'plan-'+kind+'-'+x.id,'aria-label':x.name+', the card'},[ovrBox(x.ovr),
h('span','mg-prow-txt',null,[nm('mg-prow-n',x.name),h('small','mg-prow-m num',null,[roleBadge(x),h('span',null,{text:marks('AGE '+x.age)})])]),
chip?h('b','mgy-chip mgy-chip--'+kind,{text:chip}):null],function(){playerCard(x.id);}),
h('p','mgy-plrow-line',{text:x.line}),
h('div','mgy-plrow-acts',null,planAct(m,p,x,kind))
]);
}
MUI.define('club_plan',function(d){
var m=mgr(),Cl=C(),p=X.curPost(m,d);
if(p&&p.kind!=='domestic'&&p.kind!=='club')p=homeOf(m);
var P=m&&Cl&&p?safe(function(){return Cl.planning(m,p.ref);},null):null;
if(!P||P.error)return panel({title:'PLANNING',body:[K.empty((P&&P.text)||'The planning card is a club\'s or a province\'s. The national side has selectors for this.','clipboard')]});
var head=[h('div','mgy-plan-head',null,[icon('clipboard','mgy-ed-ic'),h('span',null,[h('b',null,{text:'WHO MIGHT RETIRE OR LEAVE'}),h('small',null,{text:marks('SEASON '+P.season+' · '+(P.preseason?'PRE-SEASON':'IN PROGRESS')+' · '+upper(P.team))})])]),
h('div','mg-sumstrip mgy-plan-n',null,[kv('RETIRE',String(P.retire.length)),kv('CONTRACTS',String(P.ending.length)),kv('UNHAPPY',String(P.unhappy.length)),kv('READY',String(P.prospects.length))]),
note('The world\'s own odds, the books and the dressing room. A line for each: what the assistant would do.','mg-note--quiet')];
var cards=[];
if(P.retire.length)cards.push(card('LIKELY TO RETIRE',h('span','num',{text:String(P.retire.length)}),[h('ol','mg-rows mgy-plrows',null,P.retire.map(function(x){return planRow(m,p,x,x.word+' · '+x.chance+'%','retire');}))]));
if(P.ending.length)cards.push(card('CONTRACTS ENDING',h('span','num',{text:String(P.ending.length)}),[h('ol','mg-rows mgy-plrows',null,P.ending.map(function(x){return planRow(m,p,x,x.agreed?(x.agreed.walk?'GOING':'AGREED'):'ASKS '+x.askText,'ending');}))]));
if(P.unhappy.length)cards.push(card('UNHAPPY',h('span','num',{text:String(P.unhappy.length)}),[h('ol','mg-rows mgy-plrows',null,P.unhappy.map(function(x){return planRow(m,p,x,x.asked?'WANTS TO TALK':x.mood,'unhappy');}))]));
if(P.prospects.length)cards.push(card('READY TO STEP UP',h('span','num',{text:String(P.prospects.length)}),[h('ol','mg-rows mgy-plrows',null,P.prospects.map(function(x){return planRow(m,p,x,null,'ready');}))]));
if(!cards.length)cards.push(K.empty('No one retiring or leaving.','clipboard'));
var scr=panel({title:'PLANNING',cls:'mgy-panel--plan panel--wide',cols:{a:head,b:cards},scrollKey:'plan-'+p.ref});
if(!P.seen){safe(function(){return Cl.planSeen(m);},null);X.dirty();}
return scr;
},'Who might retire or leave');


function loanRow(r,sub,right,fid){
return h('li','mgy-lnrow',null,[K.tap('mg-row mg-prow mgy-lnrow-top',{'data-fid':fid,'aria-label':r.name+', the card'},[ovrBox(r.ovr),
h('span','mg-prow-txt',null,[nm('mg-prow-n',r.name),h('small','mg-prow-m num',null,[roleBadge(r),h('span',null,{text:marks(sub)})])])],function(){playerCard(r.id);}),
right?h('div','mgy-lnrow-acts',null,right):null]);
}
MUI.define('club_loans',function(d){
var m=mgr(),Cl=C(),S0=UIs(),ui=S0.ui.loans||(S0.ui.loans={tab:'out'});
if(d.tab&& !d.__tabSet){ui.tab=d.tab;d.__tabSet=true;}
var L=m&&Cl?safe(function(){return Cl.loans.view(m);},null):null;
if(!L||L.error)return panel({title:'LOANS',body:[K.empty('Loans are a province\'s business. A franchise has the auction; a country has the phone.','swap')]});
var head=[h('div','mg-sumstrip mgy-ln-n',null,[kv('OUT',L.away+'/'+L.maxOut),kv('IN',String(L.inn.length)),kv('COVER',String(L.open)),kv('WINDOW',L.window.used+'/'+L.window.max)])];
L.covers.forEach(function(c){
if(!c.open)return;
var ac=L.academy;
head.push(card('INJURY COVER',null,[h('p','mgy-cover-t',null,[icon('plus'),h('b',null,{text:marks(upper(c.name)+' · OUT FOR '+c.n+' MORE '+plural(c.n,'MATCH','MATCHES'))})]),
note('A long injury to a key man: one replacement outside the window. A signing, or a short loan in.'),
ac?h('div','mgy-cover-acad',null,[h('small',null,{text:'FROM THE ACADEMY FIRST: NO SIGNING NEEDED'}),loanRow(ac,'AGE '+ac.age+(ac.second?' · 2ND XI '+ac.second.runs+' RUNS · '+ac.second.wkts+' WKTS':''),
holdBtn('btn-secondary btn-sm',[icon('up'),h('span',null,{text:'PROMOTE'})],function(){promoteAct(L.ref,ac.id);},{fid:'cover-promote',hint:'HOLD TO PROMOTE',busy:'PROMOTING\u2026',label:'Promote'}),'cover-acad-'+ac.id)]):null,
h('div','mgy-cover-acts',null,[K.btn('btn-secondary btn-sm',[icon('pen'),h('span',null,{text:'SIGN ONE'})],function(){open('signings',{});},{fid:'cover-sign'}),
K.btn('btn-primary btn-sm',[icon('swap'),h('span',null,{text:'LOAN ONE IN'})],function(){ui.tab='in';refresh();},{fid:'cover-loan'})])],'mgy-card--cover'));
});
if(!L.season)head.push(note('The season is over. Loans wait for the new one.','mg-note--warn'));
var tabs=K.segmented([{id:'out',label:'OUT ON LOAN'},{id:'in',label:'LOAN IN'}],ui.tab,function(t){ui.tab=t;refresh();},'Loans','pui-tabs');
var b=[];
if(ui.tab==='out'){
if(L.out.length)b.push(card('AWAY ON LOAN',h('span','num',{text:String(L.out.length)}),[h('ol','mg-rows',null,L.out.map(function(r){return loanRow(r,'AT '+upper(r.loan.toName)+' · '+r.loan.m+' '+plural(r.loan.m,'MATCH','MATCHES')+' THERE',null,'lo-'+r.id);}))]));
b.push(card('OUT OF THE XI',h('span','num',{text:String(L.candidates.length)}),[note('Men who play second-XI cricket only. A season elsewhere: their games, and their development, go on. Home at the season\'s end.','mg-note--quiet'),
L.candidates.length?h('ol','mg-rows',null,L.candidates.map(function(r){
var sub=(r.second&&r.second.m?'2ND XI '+r.second.m+' '+plural(r.second.m,'GAME')+' · ':'')+(r.dest?'WOULD PLAY FOR '+upper(r.dest.name):'NOBODY HAS ROOM');
return loanRow(r,sub,r.can&&L.season?holdBtn('btn-secondary btn-sm',[icon('swap'),h('span',null,{text:'LOAN OUT'})],function(){loanOutAct(r.id);},{fid:'loan-out-'+r.id,hint:'HOLD TO LOAN',busy:'LOANING\u2026',label:'Loan out'}):null,'lc-'+r.id);
})):K.empty('Everyone is in an XI.','swap')]));
}else{
if(L.inn.length)b.push(card('HERE ON LOAN',h('span','num',{text:String(L.inn.length)}),[h('ol','mg-rows',null,L.inn.map(function(r){return loanRow(r,'FROM '+upper(r.loan.fromName)+' · '+r.loan.left+' OF '+r.loan.n+' LEFT · '+r.loan.wageText+(r.loan.cover?' · COVER':''),null,'li-'+r.id);}))]));
var share=Math.round(L.share*100);
b.push(card('THE OTHER SIDES',null,[note('A short loan: '+L.len+' of your matches (an injury cover: as long as the injured man is out), '+share+'% of the wage. It uses a signing: an injury cover\'s, else the window\'s.','mg-note--quiet'),
lazyList('ol','mg-rows',L.lenders,function(r){
return loanRow(r,upper(r.fromName)+' · '+r.loanWageText,L.season?holdBtn('btn-secondary btn-sm',[icon('swap'),h('span',null,{text:'LOAN IN'})],function(){loanInAct(r.id);},{fid:'loan-in-'+r.id,hint:'HOLD TO LOAN',busy:'LOANING\u2026',label:'Loan in'}):null,'ld-'+r.id);
},10,6)]));
}
return panel({title:'LOANS',cls:'mgy-panel--loans panel--wide',sub:[tabs],cols:{a:head,b:b},scrollKey:'loans-'+ui.tab});
},'Loans and injury cover');


function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
function qaMgr(kit){
var m=kit.career({fresh: !(mgr()&&mgr().seed===6161),seed:6161});
return m;
}

function qaKey(m,p,xi){
var by={},best=null;
M().squad(m,p.ref).forEach(function(r){by[r.id]=r;});
xi.forEach(function(id){var r=by[id];if(r&& !r.injury&&(!best||r.ovr>best.ovr))best=r;});
return best?best.id:null;
}
function qaOldOne(m,p){var by=null;M().squad(m,p.ref).forEach(function(r){if(!by&&r.contract&&r.contract.until<=m.season&& !r.star&&r.age<33)by=r;});return by;}

function qaClub(state,kit){
var Mg=M(),Cl=C(),U=MUI;
if(!Cl)return Promise.resolve('SKIP: no YOUR CLUB module');
var m=qaMgr(kit),p=domOf(m),P=Promise.resolve();
var then=function(fn){P=P.then(fn);};
var mk=function(){return Mg.market(m,{ref:p.ref,n:60}).filter(function(r){return!r.free&& !r.star&&r.age<32&&num(r.cost,r.fee)<=p.budget.fund;});};
if(state==='yc-office'){kit.save();X.FL().home();then(function(){return wait(500);});then(function(){officeSheet(m);});}
else if(state==='yc-hub'){

if(m.yc)m.yc.plan={s:m.season,seen:0};
var xi=Mg.xi(m,p.ref,'T20'),k0=Cl.coverOpen(m,p.ref)?null:qaKey(m,p,xi);
if(k0){Mg._injure(m,k0,{n:4});Cl._hooks.match(m,p.ref,[{id:k0,n:4}],{teams:{A:{players:xi.map(function(id){return{id:id};})}}},'A');}
kit.save();X.FL().home();
}
else if(state==='yc-players'){UIs().ui.edp={ref:null};Cl.editor.rename(m,Mg.xi(m,p.ref,'T20')[1],'Dougie Kettleborough');kit.save();U.show('club_players',{});}
else if(state==='yc-players-team'){var id1=Mg.xi(m,p.ref,'T20')[1];Cl.editor.rename(m,id1,'Dougie Kettleborough');kit.save();UIs().ui.edp={ref:p.ref};U.show('club_players',{});}
else if(state==='yc-player-before'||state==='yc-player-edit'){
var id2=Mg.xi(m,p.ref,'T20')[1];
if(state==='yc-player-before')Cl.editor.reset(m,id2);else Cl.editor.rename(m,id2,'Dougie Kettleborough');
kit.save();UIs().ui.edp={ref:p.ref};U.show('club_players',{});
then(function(){return wait(400);});then(function(){editSheet(id2);});
}
else if(state==='yc-card-renamed'){var id3=Mg.xi(m,p.ref,'T20')[1];Cl.editor.rename(m,id3,'Dougie Kettleborough');kit.save();U.show('squad',{});then(function(){return wait(400);});then(function(){playerCard(id3);});}
else if(state==='yc-kit-before'){Cl.editor.resetClub(m,p.ref);UIs().ui.kit={ref:p.ref,draft:null};kit.save();U.show('club_kit',{});}
else if(state==='yc-kit'){
Cl.editor.setClub(m,p.ref,{name:'Bloemfontein Kettles',code:'BLK',kit:{shirt:'#1E4FA8',accent:'#F2C230',trim:'#F4F1E8',design:'hoop'}});
UIs().ui.kit={ref:p.ref,draft:null};kit.save();U.show('club_kit',{});
}
else if(state==='yc-kit-hub'){
Cl.editor.setClub(m,p.ref,{name:'Bloemfontein Kettles',code:'BLK',kit:{shirt:'#1E4FA8',accent:'#F2C230',trim:'#F4F1E8',design:'hoop'}});
kit.save();X.FL().home();
}
else if(/^yc-haggle/.test(state)){
var t=mk()[state==='yc-haggle-walk'?1:0];
if(!t)return Promise.resolve('SKIP: nobody to sign');
if(m.yc){delete m.yc.walked[t.id];m.yc.neg=null;}
U.show('signings',{});
then(function(){return wait(300);});
then(function(){
haggleSheet(t.id,'sign',p.ref);
var n=m.yc&&m.yc.neg;
if(!n)return;
if(state==='yc-haggle-counter'){HG.offer.wage=Math.round(n.floor.wage*0.96/500)*500;offerAct();}
if(state==='yc-haggle-walk'){for(var i=0;i<3&&m.yc.neg&&m.yc.neg.status==='open';i++){HG.offer.wage=Math.round(n.ask.wage*0.5/500)*500;HG.offer.fee=Math.round(n.ask.fee*0.3/500)*500;offerAct();}}
});
}
else if(state==='yc-renew'||state==='yc-renew-table'){
var r0=qaOldOne(m,p);
if(!r0)return Promise.resolve('SKIP: no contract ending');
if(m.yc){delete m.yc.renew[r0.id];delete m.yc.walked[r0.id];m.yc.neg=null;}
var s=kit.simUntil(function(x){return x.seasonOver;},80);
if(!s.seasonOver)return Promise.resolve('SKIP: the season did not end');
var rv=Mg.endSeason(m);
rv.shown=true;
kit.save();
U.show('review',{review:rv});
then(function(){return wait(300);});
then(function(){U.stage.clear();var el=document.querySelector('.mgy-neg');if(el)el.scrollIntoView({block:'center'});});
if(state==='yc-renew-table')then(function(){var id4=(rv.expiring.filter(function(x){return!x.release;})[0]||{}).id;if(id4){haggleSheet(id4,'renew',p.ref);var n2=m.yc.neg;if(n2){HG.offer.wage=Math.round(n2.floor.wage*0.97/500)*500;offerAct();}}});
}
else if(state==='yc-loans-out'||state==='yc-loans-in'||state==='yc-cover'){
if(!m.cur||m.cur.ended)return Promise.resolve('SKIP: season over');
var Y=Cl.state(m);
if(!Object.keys(Y.loans.out).length){var c0=Cl.loans.view(m).candidates[0];if(c0)Cl.loans.out(m,c0.id);}

if(state!=='yc-loans-out'&& !Cl.coverOpen(m,p.ref)&& !Object.keys(Cl.state(m).loans.inn).length){
var xi2=Mg.xi(m,p.ref,'T20'),key=qaKey(m,p,xi2);
if(key){
Mg._injure(m,key,{n:4});
Cl._hooks.match(m,p.ref,[{id:key,n:4}],{teams:{A:{players:xi2.map(function(id){return{id:id};})}}},'A');
}
}
if(state==='yc-loans-in'&& !Object.keys(Cl.state(m).loans.inn).length){var ld=Cl.loans.view(m).lenders.filter(function(x){return x.loanWage<20000;})[0];if(ld)Cl.loans.inn(m,ld.id);}
kit.save();
UIs().ui.loans={tab:state==='yc-loans-out'?'out':'in'};
U.show('club_loans',{});
}
else if(state==='yc-plan'){
var un=Mg.squad(m,p.ref).filter(function(r){return r.age<30;})[0];
if(un){var mo=Mg._x.morOf(m);mo.p[un.id]={m:18,out:4,xi:{}};}
kit.save();U.show('club_plan',{});
}
else return Promise.resolve('SKIP: unknown state '+state);
return P.then(function(){return wait(450);}).then(function(){return'manager '+state+': '+U.current();});
}
MUI.qaClub=qaClub;
(function hook(){var F=TC.ManagerFlow;if(F)F._qaClub=qaClub;else setTimeout(hook,200);})();
})(window.TC=window.TC||{});
