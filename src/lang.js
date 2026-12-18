














































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='tonk.lang.v1';
var CHOICES=[{id:'en',label:'ENGLISH'},{id:'hi',label:'\u0939\u093f\u0928\u094d\u0926\u0940'}];





var FILES={hi:['src/lang-hi-css.js','src/lang-hi-pack.js']};
var LATER={hi:['src/lang-hi-pack2.js']};
var LATER_MS=1200;
var NUM= /\d+(?:[.,:]\d+)*/g;
var HAS_LATIN= /[A-Za-z]{2,}/;
var DEVA= /[\u0900-\u097F]/;
var DATA={};
var cur='en';
var memo={},memoN=0,MEMO_MAX=30000;
var missSet={},missList=[],MISS_MAX=8000,missLog=false;

function own(o,k){return Object.prototype.hasOwnProperty.call(o,k);}
function norm(s){return String(s).replace(/\s+/g,' ').replace(/^ | $/g,'');}
function dataFor(code){
return DATA[code]||(DATA[code]={exact:{},upper:{},pats:{},n:0,np:0,keep:{}});
}


function readCode(){
var p=TC.Params||{};
if(p.lang==='hi'||p.lang==='en')return p.lang;
try{
var raw=root.localStorage&&root.localStorage.getItem(KEY);
if(raw==='hi'||raw==='"hi"')return'hi';
}catch(e){}
return'en';
}
function set(code){
code=code==='hi'?'hi':'en';
var was=readCodeSaved();
try{if(root.localStorage)root.localStorage.setItem(KEY,code);}catch(e){}
return was!==code||cur!==code;
}
function readCodeSaved(){
try{var raw=root.localStorage&&root.localStorage.getItem(KEY);return raw==='hi'||raw==='"hi"'?'hi':'en';}catch(e){return'en';}
}





function compile(key,hi){
var words=key.replace(/\{[^}]*\}/g,' ').toLowerCase().match(/[a-z']{3,}/g);
if(!words)return null;
var lit=words[0];
for(var i=1;i<words.length;i++)if(words[i].length>lit.length)lit=words[i];
return{re:null,names:null,hi:hi,lit:lit,key:key,litLen:key.replace(/\{[^}]*\}/g,'').length};
}

function bucket(b,lit){
for(var i=0;i<b.length;i++){
if(Object.prototype.toString.call(b[i])!=='[object Array]')continue;
var key=b[i][0],hi=b[i].length>2?b[i][1]:exactOf(packOf,key);
b[i]={re:null,names:null,key:key,hi:hi===null?key:hi,lit:lit,litLen:b[i][b[i].length-1]};
}
b.ready=true;
}



var packOf=null;
function pack(code,json){
var o=typeof json==='string'?JSON.parse(json):json,d=dataFor(code),k;
packOf=d;
if(!d.packed){
d.exact=o.e;d.upper=o.u;d.pats=o.p;d.keep=o.k||{};d.n=o.n||0;d.np=o.np||0;
}else{

for(k in o.e)if(own(o.e,k)&& !own(d.exact,k))d.exact[k]=o.e[k];
for(k in o.u)if(own(o.u,k)&& !own(d.upper,k))d.upper[k]=o.u[k];
for(k in o.k||{})if(own(o.k,k))d.keep[k]=1;
for(k in o.p)if(own(o.p,k)){
var b=d.pats[k];
if(!b)d.pats[k]=o.p[k];
else{for(var i=0;i<o.p[k].length;i++)b.push(o.p[k][i]);b.ready=false;}
}
d.n+=o.n||0;d.np+=o.np||0;
}
d.packed=true;
memo={};memoN=0;
}

function exportPack(code){
var d=dataFor(code),e={},p={},k;
for(k in d.exact)if(own(d.exact,k)&&d.upper[k.toUpperCase()]!==d.exact[k])e[k]=d.exact[k];
for(k in d.pats)if(own(d.pats,k)){
p[k]=[];

for(var i=0;i<d.pats[k].length;i++){var q=d.pats[k][i];p[k].push(q.key?(exactOf(d,q.key)===q.hi?[q.key,q.litLen]:[q.key,q.hi,q.litLen]):q);}
}
return JSON.stringify({e:e,u:d.upper,p:p,k:d.keep,n:d.n,np:d.np});
}
function reOf(p){
if(p.re)return p.re;
var names=[],src='',last=0,m,re= /\{([A-Za-z0-9_.|$]+)\}/g,key=p.key;
while((m=re.exec(key))){
src+=esc(key.slice(last,m.index));
src+= /^\d+$/.test(m[1])?'(\\d+(?:[.,:]\\d+)*)':'(.+?)';
names.push(m[1]);
last=re.lastIndex;
}
src+=esc(key.slice(last));
p.names=names;
p.re=new RegExp('^'+src+'$','i');
return p.re;
}
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/ /g,'\\s+');}

function add(code,map){
var d=dataFor(code);
for(var k in map){
if(!own(map,k))continue;
var v=map[k];
if(typeof v!=='string'|| !v)continue;
var nk=norm(k);

var tag= /^\[[\w,]+\]/.exec(nk);
if(tag&&v.indexOf(tag[0])===0){var o={};o[nk.slice(tag[0].length)]=v.slice(tag[0].length);add(code,o);}
if(/\{[A-Za-z0-9_.|$]+\}/.test(nk)){

if(!/\{[A-Za-z_.|$][A-Za-z0-9_.|$]*\}/.test(nk)){d.exact[nk]=v;d.upper[nk.toUpperCase()]=v;d.n++;continue;}
var p=compile(nk,v);
if(!p)continue;
(d.pats[p.lit]||(d.pats[p.lit]=[])).push(p);
d.np++;

d.exact[nk]=v;d.upper[nk.toUpperCase()]=v;
continue;
}
d.exact[nk]=v;
d.upper[nk.toUpperCase()]=v;
d.n++;
}
memo={};memoN=0;
}





var CODES={};
['NAM','RSA','ENG','IND','AUS','NZL','PAK','SRI','WIN','BAN','AFG','IRE','ZIM','NED','SCO','USA','WI','NEP','CAN','UAE','OMA','ITA','PNG']
.forEach(function(c){CODES[c]=1;});

function codes(list){for(var i=0;i<(list||[]).length;i++)if(typeof list[i]==='string'&&list[i])CODES[norm(list[i])]=1;memo={};memoN=0;}
function keep(code,list){
if(Array.isArray(code)){list=code;code='hi';}
var d=dataFor(code);
for(var i=0;i<(list||[]).length;i++)d.keep[norm(list[i]).toUpperCase()]=1;
}


function exactOf(d,s){
if(own(d.exact,s))return d.exact[s];
var u=s.toUpperCase();
if(own(d.upper,u))return d.upper[u];
return null;
}

function numbersOf(d,s){
var nums=[];
var sk=s.replace(NUM,function(n){nums.push(n);return'{'+(nums.length-1)+'}';});
if(!nums.length)return null;
var hi=exactOf(d,sk);
if(hi===null)return null;
return hi.replace(/\{(\d+)\}/g,function(m,i){return nums[+i]!==undefined?nums[+i]:m;});
}




var JOIN={the:1,a:1,an:1,of:1,off:1,to:1,and:1,or:1,in:1,on:1,at:1,for:1,by:1,with:1,from:1,
is:1,are:1,was:1,his:1,her:1,your:1,you:1,it:1,but:1,not:1,no:1};
function swallowed(d,v){
var ws=v.match(/[A-Za-z']{2,}/g);
if(!ws||ws.length<2)return false;
var dict=false,i;
for(i=0;i<ws.length;i++)if(own(d.upper,ws[i].toUpperCase())&& /^[A-Z]+$|^[a-z]+$/.test(ws[i])){dict=true;break;}
if(!dict)return false;


if(/\d/.test(v)|| /^[a-z]/.test(v))return true;
for(i=0;i<ws.length;i++)if(JOIN[ws[i].toLowerCase()])return true;
return false;
}
function patternOf(d,s,depth){
var words=s.toLowerCase().match(/[a-z']{3,}/g);
if(!words)return null;
depth=depth||0;
var seen={},best=null,bestLit= -1,bestVals=null;
for(var w=0;w<words.length;w++){
var b=d.pats[words[w]];
if(!b||seen[words[w]])continue;
seen[words[w]]=1;
if(!b.ready)bucket(b,words[w]);
for(var i=0;i<b.length;i++){
var lit=b[i].litLen;
if(lit<=bestLit)continue;
var m=reOf(b[i]).exec(s);
if(!m)continue;
var vals={},bad=false;
for(var j=0;j<b[i].names.length&& !bad;j++){
var nm=b[i].names[j],v=m[j+1];
if(/^\d+$/.test(nm)){vals[nm]=v;continue;}

if(/[.!?\u0964]\s+\S/.test(v.replace(/(^|\s)[A-Z]\.\s/g,'$1'))){bad=true;break;}
var known=exactOf(d,norm(v));
if(known===null&& /\d/.test(v))known=numbersOf(d,norm(v));
if(known!==null){vals[nm]=known;continue;}
if(swallowed(d,v)){


var inner=depth<2?(numbersOf(d,norm(v))||patternOf(d,norm(v),depth+1)):null;
if(inner===null){bad=true;break;}
vals[nm]=inner;continue;
}
vals[nm]=v;
}
if(bad)continue;

best=b[i];bestLit=lit;bestVals=vals;
}
}
if(!best)return null;
return best.hi.replace(/\{([A-Za-z0-9_.|$]+)\}/g,function(all,k){
return own(bestVals,k)?bestVals[k]:'';
});
}



function sides(d,s){
var m= /^(.+?) V (.+)$/.exec(s),a,b,j;
var side=function(x){return own(CODES,x)?null:exactOf(d,x);};
if(m){
j=exactOf(d,'{0} V {1}');a=side(m[1]);b=side(m[2]);
return j!==null&&a!==null&&b!==null?j.replace('{0}',a).replace('{1}',b):null;
}
m= /^([^\d]+?) (\d+\/\d+)$/.exec(s);
if(m&&(a=side(m[1]))!==null)return a+' '+m[2];
return null;
}
function one(d,s){
var r=exactOf(d,s);
if(r!==null)return r;
r=numbersOf(d,s);
if(r!==null)return r;
r=patternOf(d,s);
if(r!==null)return r;
r=sides(d,s);
if(r!==null)return r;

var q= /^([\u201c"\u2018'(])([\s\S]+)([\u201d"\u2019')])$/.exec(s);
if(q){r=one(d,q[2]);if(r!==null)return q[1]+r+q[3];}
return null;
}

var SPLIT= /(\s+[·\u2022|\u2014\u2013\/-]\s+|\s*\n\s*|[.!?]+["\u201d\u2019)]?\s+|:\s+)/;
function pieces(d,s){
var parts=s.split(SPLIT);
if(parts.length<3)return null;
var out='',hit=0,miss=0;
for(var i=0;i<parts.length;i+=2){
var p=parts[i],sep=i+1<parts.length?parts[i+1]:'';
if(!p){out+=sep;continue;}
var r=null,punct= /^[.!?]+/.exec(sep);
if(punct){
r=one(d,p+punct[0]);
if(r!==null){out+=r+sep.slice(punct[0].length).replace(/^["\u201d\u2019)]/,function(q){return q;});hit++;continue;}
}
if(/^:/.test(sep)){r=one(d,p+':');if(r!==null){out+=r+sep.slice(1);hit++;continue;}}
r=HAS_LATIN.test(p)?one(d,p):p;
if(r===null){miss++;r=p;}else if(r!==p)hit++;
out+=r+sep;
}
return hit?{text:out,partial:miss>0}:null;
}

function noteMiss(s){
if(own(missSet,s)||missList.length>=MISS_MAX)return;
missSet[s]=1;
missList.push(s);
if(missLog&&root.console){try{root.console.log('[tc-lang-miss] '+s);}catch(e){}}
}



var ALIAS={},aliasN=0;
function alias(name,as){
if(typeof name!=='string'||typeof as!=='string'|| !/^[A-Za-z]+$/.test(name)|| !/^[A-Za-z]+$/.test(as)||name===as)return false;
if(!own(ALIAS,name))aliasN++;
ALIAS[name]=[name,as];ALIAS[name.toUpperCase()]=[name,as];
memo={};memoN=0;
return true;
}
function aliased(d,core){
if(!aliasN)return null;
var hit=[],s=core.replace(/[A-Za-z]+/g,function(w){
if(!own(ALIAS,w))return w;
var a=ALIAS[w],up=w===w.toUpperCase()&&w.length>1;
hit.push(a);
return up?a[1].toUpperCase():a[1];
});
if(!hit.length)return null;
var r=one(d,s);
if(r===null)return null;

for(var i=0;i<hit.length;i++)r=r.split(hit[i][1].toUpperCase()).join(hit[i][0].toUpperCase()).split(hit[i][1]).join(hit[i][0]);
return r;
}


function t(text){
if(cur==='en'||text===null||text===undefined)return text;
var s=String(text);
if(!HAS_LATIN.test(s)||DEVA.test(s))return s;
if(own(memo,s))return memo[s];
var d=DATA[cur];
var res=s;
if(d){
var lead= /^\s*/.exec(s)[0],tail= /\s*$/.exec(s)[0];
var core=norm(s);
if(own(d.keep,core.toUpperCase())||own(CODES,core))res=s;
else{
var r=one(d,core);
if(r===null)r=aliased(d,core);
if(r===null){
var pc=pieces(d,core);
if(pc){r=pc.text;if(pc.partial)noteMiss(core);}
}
if(r===null)noteMiss(core);


else res=lead+r.replace(/ ([\u00b7\u00d7])/g,'\u00a0$1').replace(/\u00d7 /g,'\u00d7\u00a0')+tail;
}
}
if(memoN>MEMO_MAX){memo={};memoN=0;}
memo[s]=res;memoN++;
return res;
}

function tpl(s){
if(cur==='en'||typeof s!=='string')return s;
var d=DATA[cur];
if(!d)return s;
var r=exactOf(d,norm(s));
return r===null?s:r;
}

var EN_NUM=['nought','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve',
'thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
var EN_ORD=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh',
'twelfth','thirteenth','fourteenth','fifteenth','sixteenth','seventeenth','eighteenth','nineteenth','twentieth'];
var HI_ORD=['','\u092a\u0939\u0932\u0940','\u0926\u0942\u0938\u0930\u0940','\u0924\u0940\u0938\u0930\u0940','\u091a\u094c\u0925\u0940','\u092a\u093e\u0901\u091a\u0935\u0940\u0902','\u091b\u0920\u0940','\u0938\u093e\u0924\u0935\u0940\u0902','\u0906\u0920\u0935\u0940\u0902','\u0928\u094c\u0935\u0940\u0902','\u0926\u0938\u0935\u0940\u0902'];
var FALLBACK={'the batter':'\u092c\u0932\u094d\u0932\u0947\u092c\u093e\u091c\u093c','the bowler':'\u0917\u0947\u0902\u0926\u092c\u093e\u091c\u093c','the fielder':'\u092b\u093c\u0940\u0932\u094d\u0921\u0930','the team':'\u091f\u0940\u092e','the keeper':'\u0915\u0940\u092a\u0930'};
function numOf(w){
var l=String(w).toLowerCase(),i=EN_NUM.indexOf(l);
if(i>=0)return i;
if(l==='no'||l==='none')return 0;
return/^\d+$/.test(l)? +l:null;
}


function val(k,v){
if(cur!=='hi'||v===null||v===undefined)return v;
var s=String(v),l=s.toLowerCase().replace(/^\s+|\s+$/g,''),m,n;
if(own(FALLBACK,l))return FALLBACK[l];
if(k==='nth'){
n=EN_ORD.indexOf(l);
if(n<0&&(m= /^(\d+)(st|nd|rd|th)$/.exec(l)))n= +m[1];
if(n>0)return n<HI_ORD.length?HI_ORD[n]:n+'\u0935\u0940\u0902';
return s;
}
if((m= /^(\w+) (ball|balls)$/.exec(l))&&(n=numOf(m[1]))!==null)return n+' \u0917\u0947\u0902\u0926';
if((m= /^(\w+) (run|runs)$/.exec(l))&&(n=numOf(m[1]))!==null)return n+' \u0930\u0928';
if((m= /^(\w+) (wicket|wickets)$/.exec(l))&&(n=numOf(m[1]))!==null)return n+' \u0935\u093f\u0915\u0947\u091f';
if((m= /^(\w+) (over|overs)$/.exec(l))&&(n=numOf(m[1]))!==null)return n+' \u0913\u0935\u0930';
if((m= /^(\d+) not out$/.exec(l)))return m[1]+' \u0928\u0949\u091f \u0906\u0909\u091f';
if(/^(fallen|wkts|short|n|need|score|runs|times|count)$/.test(k)&&(n=numOf(l))!==null)return String(n);
if((m= /^the (?:man|woman|fielder) at (.+)$/.exec(l))){var pos=t(m[1]);return(pos===m[1]?m[1]:pos)+' \u092a\u0930 \u092b\u093c\u0940\u0932\u094d\u0921\u0930';}
if(k==='batter'||k==='bowler'||k==='team'||k==='opp'||k==='partner'||k==='captain')return s;
if(/^[a-z][a-z' -]*$/i.test(s)&&s.length<40){var h=t(s);return h;}
return s;
}

function width(s){
s=String(s);
var m=s.match(/[\u0900-\u0903\u093a-\u094f\u0951-\u0957\u0962\u0963]/g);
return s.length-(m?m.length:0);
}
function has(s){return cur!=='en'&&s!==null&&s!==undefined&&t(s)!==String(s);}


var installed=false,natives={};
function skipEl(el){
for(var n=el,k=0;n&&n.nodeType===1&&k<6;n=n.parentNode,k++){
if(n.classList&&n.classList.contains('tc-name'))return true;
if(n.getAttribute&&n.getAttribute('translate')==='no')return true;
var tag=n.tagName;
if(tag==='SCRIPT'||tag==='STYLE'||tag==='TEXTAREA'||tag==='CODE'||tag==='PRE')return true;
}
return false;
}


function markDv(el){
if(el&&el.nodeType===1&& !el.__tcDv){el.__tcDv=1;natives.setAttr.call(el,'data-tcdv','');}
}
function trNode(node){

var get=natives.dataGet,setter=natives.dataSet;
var v=get.call(node);
if(DEVA.test(v))markDv(node.parentNode);
if(node.__tcHi===v)return;
if(!HAS_LATIN.test(v))return;
var p=node.parentNode;
if(p&&skipEl(p))return;
var h=t(v);
if(h!==v){node.__tcEn=v;node.__tcHi=h;setter.call(node,h);if(DEVA.test(h))markDv(node.parentNode);}
}
function walk(rootNode){
if(!rootNode)return;
if(rootNode.nodeType===3){trNode(rootNode);return;}
if(rootNode.nodeType!==1&&rootNode.nodeType!==11&&rootNode.nodeType!==9)return;
if(rootNode.nodeType===1&&skipEl(rootNode))return;
var doc=rootNode.ownerDocument||rootNode;
var tw=doc.createTreeWalker(rootNode,4,null,false),n;
while((n=tw.nextNode()))trNode(n);
if(rootNode.querySelectorAll){
var els=rootNode.querySelectorAll('[aria-label],[title],[placeholder],[alt]');
for(var i=0;i<els.length;i++)trAttrs(els[i]);
if(rootNode.nodeType===1)trAttrs(rootNode);
}
}
var ATTRS=['aria-label','title','placeholder','alt'];
function trAttrs(el){
if(!el.getAttribute||skipAttrEl(el))return;
for(var i=0;i<ATTRS.length;i++){
var a=ATTRS[i],v=natives.getAttr.call(el,a);
if(v&&HAS_LATIN.test(v)){var h=t(v);if(h!==v)natives.setAttr.call(el,a,h);}
}
}
function skipAttrEl(el){return el.getAttribute('translate')==='no';}

function patch(proto,prop,makeSet,makeGet){
var d=proto&&Object.getOwnPropertyDescriptor(proto,prop);
if(!d|| !d.set|| !d.configurable)return null;
Object.defineProperty(proto,prop,{
configurable:true,enumerable:d.enumerable,
get:makeGet?makeGet(d.get):d.get,
set:makeSet(d.set,d.get)
});
return d;
}


function englishGetter(get){
return function(){
var r=get.call(this);
if(this.nodeType!==1)return r;
return this.__tcEn!==undefined&&this.__tcEn!==null&&r===this.__tcHi?this.__tcEn:r;
};
}
function textSetter(set){
return function(v){
var s=v===null||v===undefined?'':String(v);
if(!HAS_LATIN.test(s)||(this.nodeType===1?skipEl(this):this.parentNode&&skipEl(this.parentNode))){
this.__tcEn=null;set.call(this,s);return;
}

var ctx=this.nodeType===1&&this.hasAttribute&&this.hasAttribute('data-tl')?natives.getAttr.call(this,'data-tl'):null;
var h=ctx&&DATA[cur]&&exactOf(DATA[cur],ctx+'|'+norm(s))!==null?exactOf(DATA[cur],ctx+'|'+norm(s)):t(s);
if(h!==s){this.__tcEn=s;this.__tcHi=h;}else this.__tcEn=null;
set.call(this,h);
if(h!==s&&DEVA.test(h))markDv(this.nodeType===1?this:this.parentNode);
};
}

function install(doc){
if(installed||cur==='en'|| !doc|| !root.Node)return false;
installed=true;
missLog= !!(TC.Params&&TC.Params.langMiss);
var N=root.Node.prototype,CD=root.CharacterData&&root.CharacterData.prototype,E=root.Element.prototype;
var dd=Object.getOwnPropertyDescriptor(CD,'data');
natives.dataGet=dd.get;natives.dataSet=dd.set;
natives.getAttr=E.getAttribute;natives.setAttr=E.setAttribute;
patch(N,'textContent',textSetter,englishGetter);
patch(N,'nodeValue',textSetter,null);
patch(CD,'data',textSetter,null);
if(root.HTMLElement)patch(root.HTMLElement.prototype,'innerText',textSetter,englishGetter);
patch(E,'innerHTML',function(set){
return function(v){set.call(this,v);if(v&&HAS_LATIN.test(String(v)))walk(this);};
},null);
var cTN=doc.createTextNode;
doc.createTextNode=function(s){
var n=cTN.call(doc,s);
var v=s===null||s===undefined?'':String(s);
if(HAS_LATIN.test(v)){var h=t(v);if(h!==v){n.__tcEn=v;n.__tcHi=h;natives.dataSet.call(n,h);}}
return n;
};
E.setAttribute=function(name,value){
if(value&&(name==='aria-label'||name==='title'||name==='placeholder'||name==='alt')&& !skipAttrEl(this)){
var s=String(value);
if(HAS_LATIN.test(s))value=t(s);
}
return natives.setAttr.call(this,name,value);
};
patchCanvas();

if(root.MutationObserver){
var mo=new root.MutationObserver(function(list){
for(var i=0;i<list.length;i++){
var m=list[i];
if(m.type==='childList'){for(var j=0;j<m.addedNodes.length;j++)walk(m.addedNodes[j]);}
else if(m.type==='characterData')trNode(m.target);
else if(m.type==='attributes'&&m.target.nodeType===1)trAttrs(m.target);
}
});
var start=function(){
addCss(doc);
walk(doc.documentElement);
mo.observe(doc.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
};
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start);else start();
}
var de=doc.documentElement;
de.setAttribute('lang',cur);
de.classList.add('tc-'+cur);

try{
if(doc.fonts&&doc.fonts.load){
doc.fonts.load('700 20px "Tonk Deva"','\u0915\u094d\u0930\u093f\u0915\u0947\u091f').then(function(){try{root.dispatchEvent(new root.Event('tc-lang-font'));}catch(e){}});
}
}catch(e){}
return true;
}

function patchCanvas(){
var C2=root.CanvasRenderingContext2D&&root.CanvasRenderingContext2D.prototype;
if(!C2)return;
var fill=C2.fillText,stroke=C2.strokeText,measure=C2.measureText;
function heavy(ctx,s){

var f=ctx.font;
if(!DEVA.test(s)|| !/Lilita/i.test(f))return null;
ctx.font=f.replace(/^((?:italic|oblique|normal|small-caps)\s+)*(?:(?:[1-9]00|bold|normal|lighter|bolder)\s+)?/i,function(m,st){return(st||'')+'800 ';})
.replace(/(["']?Lilita One["']?)/i,'$1, "Tonk Deva"');
return f;
}
function draw(native){
return function(text,x,y,maxW){
var s=text===null||text===undefined?'':String(text);
var h=HAS_LATIN.test(s)?t(s):s;
if(h===s)return arguments.length>3?native.call(this,s,x,y,maxW):native.call(this,s,x,y);
var was=heavy(this,h);
var w=maxW;
if(w===undefined){
var en=measure.call(this,s).width,hw=measure.call(this,h).width;
if(en>0&&hw>en*1.2)w=en*1.2;
}
var r=w!==undefined?native.call(this,h,x,y,w):native.call(this,h,x,y);
if(was!==null)this.font=was;
return r;
};
}
C2.fillText=draw(fill);
C2.strokeText=draw(stroke);
C2.measureText=function(text){
var s=text===null||text===undefined?'':String(text);
var h=HAS_LATIN.test(s)?t(s):s;
if(h===s)return measure.call(this,s);
var was=heavy(this,h);
var m=measure.call(this,h);
if(was!==null)this.font=was;
return m;
};
}


function addCss(doc){
var css=(TC.LangCss&&TC.LangCss[cur])||'';
if(!css)return;
var st=doc.createElement('style');
st.id='tc-lang-css';
st.textContent=css;
(doc.head||doc.documentElement).appendChild(st);
}



function loadLater(doc){
var files=LATER[cur];
if(!files|| !doc|| !root.addEventListener)return;
var go=function(){
var i=0;
var next=function(){
if(i>=files.length){try{walk(doc.documentElement);}catch(e){}return;}
var sc=doc.createElement('script');
sc.src=files[i++];
sc.onload=next;
sc.onerror=next;
(doc.head||doc.documentElement).appendChild(sc);
};
next();
};
var later=function(){setTimeout(go,LATER_MS);};
if(doc.readyState==='complete')later();else root.addEventListener('load',later);
}

function load(doc){
var files=FILES[cur];
if(!files|| !doc||typeof doc.write!=='function'||doc.readyState!=='loading')return false;
var html='';
for(var i=0;i<files.length;i++)html+='<script src="'+files[i]+'"><\/script>';
doc.write(html);
return true;
}

cur=readCode();

try{if(root.TonkNative&&typeof root.TonkNative.setLang==='function')root.TonkNative.setLang(readCodeSaved());}catch(e){}
TC.Lang={
code:function(){return cur;},
on:function(){return cur!=='en';},
set:set,
saved:readCodeSaved,
choices:function(){return CHOICES.slice();},
add:add,
pack:pack,
_export:exportPack,
keep:keep,
codes:codes,
isCode:function(s){return typeof s==='string'&&own(CODES,norm(s));},
alias:alias,
t:t,
tpl:tpl,
has:has,
val:val,
width:width,
install:install,
files:function(code){return(FILES[code||cur]||[]).concat(LATER[code||cur]||[]);},
misses:function(){return missList.slice();},
clearMisses:function(){missSet={};missList=[];},
stats:function(){var d=DATA[cur]||dataFor(cur);return{code:cur,entries:d.n,patterns:d.np,misses:missList.length};},

_use:function(code){cur=code==='hi'?'hi':'en';memo={};memoN=0;},
_data:function(code){return dataFor(code||cur);},
KEY:KEY
};


if(cur!=='en'&&root.document){load(root.document);install(root.document);loadLater(root.document);}
})(typeof window!=='undefined'?window:globalThis);
