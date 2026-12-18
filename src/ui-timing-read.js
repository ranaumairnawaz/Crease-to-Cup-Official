



















(function(TC){
'use strict';
var TR=TC.TimingRead={};

function num(v){return typeof v==='number'&&isFinite(v);}
function h(tag,cls,text){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(text!==undefined)el.textContent=text;
return el;
}


var BAND={touch:0.5,way:2};
var PHRASE={touch:'A TOUCH ',plain:'',way:'WAY TOO '};
TR.BAND=BAND;

TR.ZONE_BAND={good:'touch',early:'plain',miss:'way',effort:'touch',max:'plain',overstep:'way'};
TR.band=function(off,half){
var hw=Math.max(num(half)?half:0,10),a=num(off)?Math.abs(off):0;
return a<=hw*BAND.touch?'touch':a<=hw*BAND.way?'plain':'way';
};
TR.phrase=function(side,band){
if(side!=='early'&&side!=='late')return'IN TIME';
return(PHRASE[band]!==undefined?PHRASE[band]:'')+(side==='early'?'EARLY':'LATE');
};

TR.read=function(d,lo,hi,o){
if(!num(d)|| !num(lo)|| !num(hi)||hi<lo)return null;
var side=d<lo?'early':d>hi?'late':'in';
var off=side==='early'?lo-d:side==='late'?d-hi:0;
var ms=side==='in'?0:Math.max(10,Math.round(off/10)*10);
var band=side==='in'?null:o&&PHRASE[o.band]!==undefined?o.band:TR.band(off,(hi-lo)/2);

var mid=(lo+hi)/2,half=Math.max((hi-lo)/2,20),R=Math.max(half*2.2,Math.abs(d-mid)*1.25);
var at=function(v){return Math.max(3,Math.min(97,50+(v-mid)/R*50));};
var word=side==='early'?'EARLY':side==='late'?'LATE':'IN TIME';
return{side:side,ms:ms,band:band,word:word,text:TR.phrase(side,band),
pct:Math.round(at(d)*10)/10,zone:[Math.round(at(lo)*10)/10,Math.round(at(hi)*10)/10]};
};

TR.chip=function(o,el){
if(!el){
el=h('div','trd');
el.setAttribute('role','status');
var w=h('span','trd-w'),ms=h('span','trd-ms num');
var bar=h('span','trd-bar');
bar.setAttribute('aria-hidden','true');
bar.appendChild(h('i','trd-zone'));
bar.appendChild(h('i','trd-mk'));
bar.appendChild(h('em','trd-end trd-end--l','EARLY'));
bar.appendChild(h('em','trd-end trd-end--r','LATE'));
el.appendChild(w);el.appendChild(ms);el.appendChild(bar);
}
if(!o){el.className='trd';el.hidden=true;return el;}
el.hidden=false;
el.className='trd is-on trd--'+o.side;
var said=o.text||TR.phrase(o.side,o.band);
el.setAttribute('aria-label',said.charAt(0)+said.slice(1).toLowerCase());
el.querySelector('.trd-w').textContent=said;
el.querySelector('.trd-ms').textContent='';
var z=el.querySelector('.trd-zone'),mk=el.querySelector('.trd-mk');
z.style.left=o.zone[0]+'%';
z.style.width=Math.max(1,o.zone[1]-o.zone[0])+'%';
mk.style.left=o.pct+'%';
return el;
};
})(window.TC=window.TC||{});
