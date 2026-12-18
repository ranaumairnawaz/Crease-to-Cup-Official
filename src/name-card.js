




















(function(TC){
'use strict';
var NC={};
var S={el:null,release:null,ref:null,name:'',wIdx:null,wKey:'',wT:0,wChk:0,wCur:null,wAbs:null};
var hasOwn=Object.prototype.hasOwnProperty;

function str(v){return v===null||v===undefined?'':String(v);}
function upper(s){return str(s).toUpperCase();}
function h(tag,cls,attrs,kids){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(attrs)for(var k in attrs){
if(!hasOwn.call(attrs,k))continue;
var v=attrs[k];
if(v===null||v===undefined||v===false)continue;
if(k==='text')el.textContent=v;
else el.setAttribute(k,v===true?'':String(v));
}
if(kids!==undefined&&kids!==null)append(el,kids);
return el;
}
function append(el,kids){
if(!Array.isArray(kids))kids=[kids];
for(var i=0;i<kids.length;i++){
var k=kids[i];
if(k===null||k===undefined||k===false)continue;
if(Array.isArray(k)){append(el,k);continue;}
el.appendChild(typeof k==='string'||typeof k==='number'?document.createTextNode(String(k)):k);
}
return el;
}
function kit(){return TC.ProUI&&TC.ProUI.kit?TC.ProUI.kit:null;}
function nameEl(tag,cls,text){
var K=kit();
if(K&&typeof K.nameEl==='function')return K.nameEl(tag,cls,text);
var t=str(text).replace(/ /g,'\u00a0'),el=h(tag,'tc-name'+(cls?' '+cls:''),{text:t});
return el;
}
function sfx(n){try{if(TC.Audio&&TC.Audio.play)TC.Audio.play(n,{volume:0.5});}catch(e){}}
function warn(e){try{if(window.console)console.warn('[TC.NameCard]',e);}catch(x){}}
function inMatch(){try{return!!(TC.Game&&typeof TC.Game.inMatch==='function'&&TC.Game.inMatch());}catch(e){return false;}}
function slug(s){return upper(s).replace(/[^A-Z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,28)||'x';}
function root(){return document.getElementById('ui-root')||document.body;}


NC.btn=function(ref,kids,cls,o){
ref=ref||{};
var id=ref.id!==undefined&&ref.id!==null&&ref.id!==''?String(ref.id):slug(ref.name||ref.short);
var b=h('button','tc-nbtn'+(cls?' '+cls:''),{type:'button','aria-label':'Player card: '+str(ref.name||ref.short),'data-fid':'nm-'+id},kids);
b.addEventListener('click',function(ev){ev.stopPropagation();NC.open(ref,o);});
return b;
};
NC.name=function(ref,cls,text,o,btnCls){
ref=ref||{};
return NC.btn(ref,nameEl('span',cls,text!==undefined&&text!==null?text:upper(ref.short||ref.name)),btnCls,o);
};


var PART= /^(van|von|de|du|der|den|le|la|di|da|del|ten|ter|bin|al|el|st)$/i;
function norm(s){return str(s).replace(/[\u00a0\u2060]/g,' ').replace(/\s+/g,' ').trim().toLowerCase();}


function variants(p,single){
var out=[],full=norm(p.name),w=full.split(' ');
function add(k){if(k&&out.indexOf(k)<0)out.push(k);}
if(w.length>=2&&full.length>=5){
add(full);
if(!/\.$/.test(w[0])){var rest=w.slice(1).join(' ');add(w[0].charAt(0)+'. '+rest);add(w[0].charAt(0)+' '+rest);}
}
var sh=norm(p.short);
if(sh&&sh.split(' ').length>=2)add(sh);
if(single){
[full,sh].forEach(function(n){
var x=n?n.split(' '):[];
if(!x.length)return;
var k=x.length-1;
while(k>1&&PART.test(x[k-1]))k--;
if(x.length>=2)add(x.slice(k).join(' '));
else if(x[0].length>=3)add(x[0]);
});
}
return out;
}
NC.index=function(people,o){
var map={},dup={},single= !!(o&&o.single);
(people||[]).forEach(function(p){
if(!p|| !(p.name||p.short))return;
variants({name:p.name||p.short,short:p.short},single).forEach(function(k){
if(map[k]&&map[k]!==p&&String(map[k].id)!==String(p.id))dup[k]=true;
else map[k]=p;
});
});
for(var k in dup)if(hasOwn.call(dup,k))delete map[k];
return{__nc:true,map:map,single:single};
};

function linkName(t){
var K=kit();
return h('span','tc-name',{text:K&&typeof K.nameText==='function'?K.nameText(t):str(t).replace(/ /g,'\u00a0').replace(/-(?=\S)/g,'-\u2060')});
}






var W_HOLD=2000;
function worldMark(W){
var cur=null,wk=null;
try{cur=typeof W.current==='function'?W.current():null;}catch(e){cur=null;}
try{wk=typeof W.week==='function'?W.week():null;}catch(e2){wk=null;}
return{cur:cur,abs:wk?wk.abs:null};
}
NC.worldIndex=function(extra){
var W=TC.World,now=Date.now();
if(!W||typeof W.list!=='function')return NC.index(extra||[]);
var mk=worldMark(W);
if(S.wIdx&&now>=S.wChk&&now-S.wChk<W_HOLD&&mk.cur===S.wCur&&mk.abs===S.wAbs)return S.wIdx;
var res=null;

try{res=typeof W.names==='function'?W.names():W.list({status:'all',limit:100000,sort:'name'});}catch(e){res=null;}
var rows=res&&res.rows?res.rows:[],key=rows.length+':'+(rows.length?rows[0].id+rows[rows.length-1].id:'');
if(!S.wIdx||S.wKey!==key||now-S.wT>30000){
S.wIdx=NC.index(rows.map(function(r){return{id:r.id,name:r.name,short:r.short,world:true};}).concat(extra||[]));
S.wKey=key;S.wT=now;
}
S.wChk=Date.now();S.wCur=mk.cur;S.wAbs=mk.abs;
return S.wIdx;
};

var CAP= /[A-Z\u00C0-\u00DE](?:\.|[A-Za-z\u00C0-\u024F'\u2019\-]*)/.source,GAP= /[ \u00a0]+/.source;
var RUN=new RegExp(CAP+'(?:'+GAP+'(?:(?:van|von|de|du|der|den|le|la|di|da|del|ten|ter|bin|al|el)'+GAP+')*'+CAP+')*','g');
NC.link=function(text,people,o){
text=str(text);
var ix=people&&people.__nc?people:NC.index(people||[]),out=[],last=0,m;
if(!text)return[text];
RUN.lastIndex=0;
while((m=RUN.exec(text))){

var words=[],re= /[^ \u00a0]+/g,w;
while((w=re.exec(m[0])))words.push({t:w[0],at:m.index+w.index});
var i=0;
var min=ix.single?0:1;
while(i<words.length-min){
var hit=null;
for(var j=words.length-1;j>=i+min&& !hit;j--){
if(PART.test(words[j].t))continue;
var to=words[j].at+words[j].t.length,span=text.slice(words[i].at,to),ref=ix.map[norm(span)];
if(!ref&& /['\u2019]s?$/.test(span)){span=span.replace(/['\u2019]s?$/,'');to=words[i].at+span.length;ref=ix.map[norm(span)];}
if(ref)hit={ref:ref,from:words[i].at,to:to,j:j};
}
if(!hit){i++;continue;}


var before=hit.from>last?text.slice(last,hit.from):'',sw= /(^|\s)(c|b|st|to|v|lbw) $/i.exec(before);
var b=NC.btn(hit.ref,linkName(text.slice(hit.from,hit.to)),'tc-nlink',o);
if(sw){
before=before.slice(0,sw.index+sw[1].length);
if(before)out.push(before);
out.push(h('span','tc-nglue',null,[sw[2]+'\u00a0',b]));
}else{
if(before)out.push(before);
out.push(b);
}
last=hit.to;
i=hit.j+1;
}
}
if(last<text.length)out.push(text.slice(last));
return out;
};


function linesEl(ref){
var L=Array.isArray(ref.lines)?ref.lines.filter(function(x){return x&&x[1]!==null&&x[1]!==undefined&&x[1]!=='';}):[];
if(!L.length)return null;
return h('div','ncd-lines',null,[h('small','pui-prof-cap',{text:upper(ref.linesTitle||'THIS MATCH')}),
h('dl','ncd-dl',null,L.map(function(x){return h('div','ncd-li',null,[h('dt',null,{text:upper(x[0])}),h('dd','num',{text:str(x[1])})]);}))]);
}
function plainCard(ref,extra){
var K=kit(),nm=K&&typeof K.profName==='function'?K.profName(ref.name||ref.short):h('h3','pui-prof-name tc-fit',null,nameEl('span',null,upper(ref.name||ref.short)));
return h('div','pui-prof ncd-plain',null,[nm,
ref.team?h('p','ncd-team',{text:upper(ref.team)}):null,extra,
h('p','pui-prof-note',{text:ref.note||'The scorers kept only what is shown here.'})]);
}
function own(ref,o){
NC.close(true);
var extra=linesEl(ref),made=null;
var P=TC.ProUI;
if(P&&typeof P.profileEl==='function'&& !ref.plain){
try{made=P.profileEl(ref,o.data,{extra:extra,noCompare:true,note:ref.note||(ref.oneOff?'A one-off opponent: the game keeps no record of him beyond this.':null)});}catch(e){warn(e);made=null;}
}
var name=made?made.name:str(ref.name||ref.short);
var content=made?made.el:plainCard(ref,extra);
var K=kit();
var x=K&&K.btn?K.btn('btn-icon pui-modal-x',K.icon('close'),function(){NC.close();},{label:'Close',fid:'ncd-x'})
:h('button','btn btn-icon pui-modal-x',{type:'button','aria-label':'Close','data-fid':'ncd-x',text:'×'});
if(!(K&&K.btn))x.addEventListener('click',function(){NC.close();});
var card=h('div','pui-modal-card pui-modal-card--prof ncd-card',{role:'dialog','aria-modal':'true','aria-label':'Player card: '+name},[x,content]);
var modal=h('div','pui-modal ncd-modal',null,card);
var el=h('div','tc-ui pui ncd',{'data-ncd':''},modal);

el.addEventListener('pointerdown',function(ev){ev.stopPropagation();});
modal.addEventListener('click',function(ev){ev.stopPropagation();if(ev.target===modal)NC.close();});
root().appendChild(el);
S.el=el;S.ref=ref;S.name=name;
void el.offsetWidth;
modal.classList.add('is-in');
sfx('ui_tap');
try{if(TC.UI&&typeof TC.UI.holdBack==='function')S.release=TC.UI.holdBack(function(){NC.close();});}catch(e2){S.release=null;}
try{x.focus({preventScroll:true});}catch(e3){}
return true;
}
NC.open=function(ref,o){
if(!ref|| !(ref.name||ref.short||(ref.id!==undefined&&ref.id!==null)))return false;
o=o||{};
var live=inMatch();
try{
if(!live&&o.kind==='manager'&&ref.id!==undefined&&ref.id!==null&&TC.ManagerUI&&typeof TC.ManagerUI.playerCard==='function'){TC.ManagerUI.playerCard(ref.id);return true;}
if(!live&&o.kind==='pro'&&TC.ProUI&&typeof TC.ProUI.playerCard==='function'&&TC.ProUI.isOpen&&TC.ProUI.isOpen()){TC.ProUI.playerCard(ref,o.data);return true;}
return own(ref,o);
}catch(e){warn(e);return false;}
};
NC.close=function(silent){
var el=S.el;
if(!el)return false;
S.el=null;S.ref=null;
if(S.release){var r=S.release;S.release=null;try{r();}catch(e){}}
if(!silent)sfx('ui_back');
var m=el.firstChild;
if(m){m.classList.remove('is-in');m.classList.add('is-leaving');}
if(silent){if(el.parentNode)el.parentNode.removeChild(el);}
else setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},200);
return true;
};
NC.isOpen=function(){return!!S.el;};
NC.debug=function(){return{open: !!S.el,name:S.el?S.name:''};};

TC.NameCard=NC;
})(window.TC=window.TC||{});
