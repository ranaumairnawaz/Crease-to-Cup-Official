




















(function(TC){
'use strict';
var root=typeof window!=='undefined'?window:globalThis;
var INK='#0E1210',CREAM='#F4ECD8',LIME='#C8F03C',MUTED='#CFC6B0',AMBER='#F5A524',NAVY2='#14264A';
var F_COND='"Barlow Condensed", "Arial Narrow", Arial, sans-serif',F_BODY='"Barlow", "Arial Narrow", Arial, sans-serif';

var LABEL={last:'BEFORE THE LAST MATCH',mlast:'BEFORE THE LAST SAVE',season:'START OF SEASON',prev:'START OF SEASON',
kept:'KEPT WHEN IT COULD NOT BE READ',aside:'PUT ASIDE BY A RESTORE'};
var ST={release:null,from:null};

function M(){return TC.Main&&TC.Main.savesScreen?TC.Main.savesScreen:null;}
function Pro(){return TC.Pro&&typeof TC.Pro.copies==='function'?TC.Pro:null;}
function Mgr(){return TC.Manager&&typeof TC.Manager.copies==='function'?TC.Manager:null;}
function dev(){try{return TC.Native&&typeof TC.Native.deviceWord==='function'?TC.Native.deviceWord():'phone';}catch(e){return'phone';}}
function up(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function el(tag,style,text){
var e=document.createElement(tag);
for(var k in style)if(Object.prototype.hasOwnProperty.call(style,k))e.style[k]=style[k];
if(text!==undefined&&text!==null)e.textContent=String(text);
return e;
}
function when(ms){var S=M();return ms>0&&S?S.when(ms):'';}
function saved(ms){var w=when(ms);return w?'Saved '+w:'';}
function matches(n){n=n|0;return n+(n===1?' MATCH':' MATCHES');}

function locked(){try{var S=TC.Saves;return!!(S&&typeof S.status==='function'&&S.status().careers===false);}catch(e){return false;}}


function model(){
var P=Pro(),G=Mgr(),pro=[],mgr=[],n;
var N=P&&P.SLOTS?P.SLOTS:3;
if(P)for(n=1;n<=N;n++){try{pro.push(P.copies(n));}catch(e){pro.push({n:n,now:null,nowWhy:'parse',copies:[]});}}
if(G)for(n=1;n<=3;n++){try{var c=G.copies(n);if(c)mgr.push(c);}catch(e2){mgr.push({n:n,now:null,nowWhy:'parse',copies:[]});}}
return{pro:pro.filter(Boolean),mgr:mgr,locked:locked()};
}

function freeOf(list,n){
for(var i=0;i<list.length;i++){var s=list[i];if(s.n!==n&& !s.now&& !s.nowWhy&& !s.copies.length)return s.n;}
return 0;
}
function proLines(c){
var nat=c.nation||'',role=c.role||'';
try{var x=TC.ProData&&TC.ProData.nation?TC.ProData.nation(c.nation):null;if(x&&x.name)nat=x.name;}catch(e){}
try{var r=TC.ProData&&TC.ProData.role?TC.ProData.role(c.role):null;if(r&&r.name)role=r.name;}catch(e2){}
return['SEASON '+(c.season||1)+' · '+matches(c.matches)+(c.ovr>0?' · OVR '+c.ovr:'')+(c.retired?' · RETIRED':''),
[up(nat),up(role)].filter(Boolean).join(' · ')];
}

function pieces(line,style){
var box=el('div',style);
String(line).split(' · ').forEach(function(t,i){
if(i)box.appendChild(document.createTextNode(' · '));
box.appendChild(el('span',{whiteSpace:'nowrap'},t));
});
return box;
}
function mgrLines(c){
var m=c.record&&typeof c.record.m==='number'?c.record.m:0,nat=c.nation||'';
try{var x=TC.ProData&&TC.ProData.nation?TC.ProData.nation(c.nation):null;if(x&&x.name)nat=x.name;}catch(e){}
return['SEASON '+(c.season||1)+' · '+matches(m),[up(c.team),up(nat)].filter(Boolean).join(' · ')];
}
function copyLabel(kind,x){
if(x.aside)return LABEL.aside;
if(x.src==='last')return kind==='mgr'?LABEL.mlast:LABEL.last;
if((x.src==='season'||x.src==='prev')&&x.card)return LABEL[x.src]+' '+(x.card.season||1);
return LABEL[x.src]||up(x.src);
}


function close(){if(ST.release){ST.release();ST.release=null;}var S=M();if(S)S.close();}
function closeBtn(id){return{label:'CLOSE',kind:'secondary',id:id,onTap:close};}

function smallBtn(label,id,onTap){
var b=el('button',{minHeight:'44px',minWidth:'112px',padding:'6px 14px',borderRadius:'10px',cursor:'pointer',background:NAVY2,color:CREAM,
border:'2px solid '+CREAM,boxShadow:'0 3px 0 '+INK,font:'800 16px/1.1 '+F_COND,letterSpacing:'.08em',boxSizing:'border-box'},label);
b.type='button';
b.setAttribute('data-saves',id);
var busy=false;
b.addEventListener('click',function(){if(busy)return;busy=true;setTimeout(function(){busy=false;},450);onTap();});
return b;
}
function copyRow(kind,slot,x,onRestore){
var row=el('div',{display:'flex',flexWrap:'wrap',alignItems:'center',columnGap:'10px',rowGap:'8px',marginTop:'10px',paddingTop:'10px',
borderTop:'1px solid rgba(244,236,216,0.25)'});
row.className='ys-copy';
row.setAttribute('data-copy',kind+'-'+slot.n+'-'+x.src);
if(x.aside)row.setAttribute('data-aside','1');
var txt=el('div',{flex:'1 1 150px',minWidth:'0'});
txt.appendChild(el('div',{font:'800 12px/1.25 '+F_COND,letterSpacing:'.14em',color:x.aside||x.src==='kept'?AMBER:MUTED},copyLabel(kind,x)));
if(x.card){
var lines=kind==='mgr'?mgrLines(x.card):proLines(x.card);

if(!x.same&&x.card.name)txt.appendChild(el('div',{marginTop:'3px',font:'700 16px/1.25 '+F_COND,letterSpacing:'.04em',color:CREAM},up(x.card.name)));
txt.appendChild(pieces(lines[0],{marginTop:'3px',font:'700 15px/1.3 '+F_COND,letterSpacing:'.04em',color:CREAM}));
if(x.card.savedAt)txt.appendChild(el('div',{marginTop:'1px',font:'600 13px/1.3 '+F_BODY,color:MUTED},saved(x.card.savedAt)));
if(x.elsewhere)txt.appendChild(el('div',{marginTop:'2px',font:'600 13px/1.3 '+F_BODY,color:MUTED},'This career is in slot '+x.elsewhere+'.'));
}else{
txt.appendChild(el('div',{marginTop:'3px',font:'600 14px/1.3 '+F_BODY,color:MUTED},'Can\'t be opened.'));
}
row.appendChild(txt);
if(kind==='pro'&&x.restore&&x.card&&onRestore)row.appendChild(smallBtn('RESTORE','ys-restore-'+slot.n+'-'+x.src,function(){onRestore(slot,x);}));
return row;
}
function slotCard(kind,slot,onRestore){
var S=M(),c=slot.now,lines=c?(kind==='mgr'?mgrLines(c):proLines(c)):[];
var tag='SLOT '+slot.n+(slot.active&&c?' · IN USE':'');
var card=c?S.card(tag,!!slot.active,up(c.name||'Your career'),[lines[0],lines[1],saved(c.savedAt)])
:S.card(tag,false,slot.nowWhy?'CAN\'T BE OPENED':'EMPTY',slot.nowWhy?[null,kind==='mgr'?'The game tries its copies when you open the Manager Career.':'The game tries its copies when you open the career.']:[]);
card.setAttribute('data-slot',kind+'-'+slot.n);
if(!c&& !slot.nowWhy)card.setAttribute('data-empty','1');
else if(c&&card.children[1])card.children[1].setAttribute('translate','no');
slot.copies.forEach(function(x){card.appendChild(copyRow(kind,slot,x,onRestore));});
return card;
}
function cloudCards(S){
var PG=TC.PlayGames,st=null;
try{st=PG&&typeof PG.platform==='function'&&PG.platform()==='android'?PG.status():null;}catch(e){st=null;}
if(!st||st.state==='off')return[];
var out=[S.heading('GOOGLE PLAY GAMES')];
var cl=st.cloud&&st.cloud.exists?st.cloud:null,last=st.last&&st.last.at?st.last.at:0;
var big=cl?(String(cl.description||'').split(' · ')[0]||'Your careers'):st.state==='in'?'Your careers':'NOT SIGNED IN';
var lines=st.state!=='in'?[null,'Sign in to Google Play Games in Settings to keep a copy there.']
:cl?[String(cl.description||'').split(' · ').slice(1).join(' · ')||matches(cl.progress),cl.modified?saved(cl.modified):'']
:last?[null,saved(last),'Sent from this '+dev()+'.']:[null,'Nothing saved there yet.'];
var card=S.card('THE CLOUD COPY',false,big,lines);
card.setAttribute('data-slot','cloud');
out.push(card);
if(st.state==='in'){
var rst=st.restore;
var b=smallBtn(rst==='offer'?'RESTORE FROM GOOGLE PLAY':rst==='ask'?'CHOOSE A SAVE':'CHECK','ys-cloud',function(){
close();
try{PG.check(true);}catch(e){}
});
var row=el('div',{display:'flex',flexWrap:'wrap',alignItems:'center',columnGap:'10px',rowGap:'8px',marginTop:'10px',paddingTop:'10px',borderTop:'1px solid rgba(244,236,216,0.25)'});
row.appendChild(el('div',{flex:'1 1 150px',minWidth:'0',font:'600 13px/1.35 '+F_BODY,color:MUTED},
rst==='offer'||rst==='ask'?'It asks you first, on the title screen. Your saves here are kept.':'Compares this '+dev()+' with Google Play Games.'));
row.appendChild(b);
card.appendChild(row);
}
return out;
}

function kicker(){return ST.from==='pro'?'PRO CAREER':ST.from==='manager'?'MANAGER CAREER':'SETTINGS';}

function draw(){
var S=M();
if(!S)return false;
if(!ST.release){try{if(TC.UI&&typeof TC.UI.holdBack==='function')ST.release=TC.UI.holdBack(function(){ST.release=null;var S2=M();if(S2)S2.close();});}catch(e){ST.release=null;}}
var d=dev();
if(locked()){
S.show({kicker:kicker(),title:'YOUR SAVES',body:['Your saves aren\'t loaded right now. Close the game and open it again to see them.','Nothing is lost.'],
buttons:[closeBtn('ys-close')]});
return true;
}
var mo=model(),cards=[];
var onRestore=function(slot,x){ask(mo,slot,x);};
if(mo.pro.length){
cards.push(S.heading('PRO CAREER',mo.pro.length+' SLOTS'));
mo.pro.forEach(function(s){cards.push(slotCard('pro',s,onRestore));});
}
if(mo.mgr.length){
cards.push(S.heading('MANAGER CAREER',mo.mgr.length+' SLOTS'));
mo.mgr.forEach(function(s){cards.push(slotCard('mgr',s,null));});
if(mo.mgr.some(function(s){return s.copies.length;})){
cards.push(el('p',{width:'100%',margin:'10px 0 0',textAlign:'left',font:'600 13px/1.4 '+F_BODY,color:MUTED},
'The game uses a Manager copy by itself if that save can\'t be opened.'));
}
}
cards=cards.concat(cloudCards(S));
S.show({kicker:kicker(),title:'YOUR SAVES',
body:['Every career on this '+d+', and the older copies the game keeps of each one.',{small:'RESTORE never deletes anything. The career it replaces stays in this list.'}],
lead:closeBtn('ys-close-top'),cards:cards,buttons:[closeBtn('ys-close')]});
return true;
}

function ask(mo,slot,x){
var S=M();
if(!S)return;
var now=slot.now,other= !!(now&&x.card&&now.id!==x.card.id),free=other?freeOf(mo.pro,slot.n):0;
var line=free?'It goes to slot '+free+'. The career in slot '+slot.n+' stays there.'
:now?'It takes slot '+slot.n+'. The career there now is put aside in this list. You can restore it the same way.'
:'It goes back into slot '+slot.n+'.';
var cards=[S.card(copyLabel('pro',x),true,up(x.card.name||'Your career'),[proLines(x.card)[0],proLines(x.card)[1],saved(x.card.savedAt)])];
if(now)cards.push(S.card('IN SLOT '+slot.n+' NOW',false,up(now.name||'Your career'),[proLines(now)[0],proLines(now)[1],saved(now.savedAt)]));
S.show({kicker:'YOUR SAVES',title:'RESTORE THIS COPY?',body:[line,'The game starts again after it.'],cards:cards,
buttons:[
{label:'RESTORE',kind:'primary',id:'ys-yes',sub:'Nothing is deleted.',onTap:function(){done(restore(slot.n,x.src));}},
{label:'BACK',kind:'secondary',id:'ys-back',onTap:draw}
]});
}

function restore(n,src){
var P=Pro(),r=null;
if(!P||locked())return{error:'saves'};
try{r=P.recover(n,src);}catch(e){r={error:'threw',msg:String(e&&e.message?e.message:e)};}
if(r&&r.ok){
try{P.useSlot(r.slot);}catch(eU){}

try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('saves:replaced',{from:'copy'});}catch(eR){}
}else{
try{if(TC.ErrorLog&&typeof TC.ErrorLog.add==='function')TC.ErrorLog.add('YOUR SAVES: slot '+n+' copy '+src+' not restored ('+(r&&r.error)+')','saves');}catch(eL){}
}
return r||{error:'none'};
}
function done(r){
var S=M();
if(!S)return;
if(!r|| !r.ok){
S.show({kicker:'YOUR SAVES',title:'COULDN\'T RESTORE',body:['That copy could not be restored. Nothing was changed.'],
buttons:[{label:'OK',kind:'secondary',id:'ys-ok',onTap:draw}]});
return;
}
var p=r.p||{},m=p.stats&&typeof p.stats.matches==='number'?p.stats.matches:0;
S.show({kicker:'YOUR SAVES',title:'YOUR CAREER IS BACK',
body:['Season '+(p.season||1)+', '+m+(m===1?' match.':' matches.')+' It is in slot '+r.slot+'.','The game starts again in a moment.'],
cards:[S.card('SLOT '+r.slot,true,up(p.name||'Your career'),[])]});
api._restart();
}

function restart(){
var go=function(){try{root.location.reload();}catch(e){}},gone=false,once=function(){if(!gone){gone=true;go();}};
var later=function(){setTimeout(once,1800);};
try{var f=TC.Saves&&typeof TC.Saves.flush==='function'?TC.Saves.flush():null;if(f&&typeof f.then==='function'){f.then(later,later);setTimeout(once,4000);return;}}catch(e){}
later();
}

function open(from){
ST.from=from||null;
try{return draw();}catch(e){try{if(TC.ErrorLog)TC.ErrorLog.add('YOUR SAVES: '+(e&&e.message?e.message:e),'saves');}catch(e2){}return false;}
}
var api={open:open,close:close,model:model,restore:restore,LABEL:LABEL,isOpen:function(){var S=M();return!!(S&&S.isOpen());},
_restart:restart};
TC.YourSaves=api;
})(window.TC=window.TC||{});
