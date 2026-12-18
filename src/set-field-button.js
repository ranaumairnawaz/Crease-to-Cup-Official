















(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var FB=TC.SetFieldButton={};

function r1(v){return Math.round(v*10)/10;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}

FB.sig=function(field,bat){
var s=bat==='L'?'L':'R';
for(var i=0;field&&i<field.length;i++)if(field[i])s+=';'+Math.round(num(field[i].x,0))+','+Math.round(num(field[i].z,0));
return s;
};


FB.ground=function(field,bat){
var FP=TC.FieldPlot,side=bat==='L'? -1:1;
var map=FP&&FP.mapper?FP.mapper({bat:bat==='L'?'L':'R'}):function(x,z){return{x: -side*x*1.5,y: -z*1.5};};
var R=TC.Config&&TC.Config.BOUNDARY_RADIUS>0?TC.Config.BOUNDARY_RADIUS:62,asp=FP&&FP.G?FP.G.ASPECT:1.12;
var rx=R*1.5,ry=R*1.5*asp,dot=10,p=5;
var out=['<svg class="setfb-svg" viewBox="'+[r1(-rx-p),r1(-ry-p),r1(2*(rx+p)),r1(2*(ry+p))].join(' ')+'" aria-hidden="true" focusable="false">'];
out.push('<ellipse class="setfb-turf" cx="0" cy="0" rx="'+r1(rx)+'" ry="'+r1(ry)+'"/>');
out.push('<ellipse class="setfb-ring" cx="0" cy="0" rx="'+r1(rx*0.5)+'" ry="'+r1(ry*0.58)+'"/>');
out.push('<rect class="setfb-strip" x="-6" y="-25" width="12" height="50" rx="2"/>');
for(var i=0;field&&i<field.length;i++){
if(!field[i])continue;
var q=map(num(field[i].x,0),num(field[i].z,0)),x=q.x,y=q.y;

var ax=x/(rx-dot),ay=y/(ry-dot),k=Math.sqrt(ax*ax+ay*ay);
if(k>1){x/=k;y/=k;}
out.push('<circle class="setfb-man" cx="'+r1(x)+'" cy="'+r1(y)+'" r="'+dot+'"/>');
}
out.push('</svg>');
return out.join('');
};

function span(cls,text){
var e=document.createElement('span');
e.className=cls;
if(text!==undefined)e.textContent=text;
return e;
}

FB.paint=function(el,o){
if(!el)return null;
o=o||{};
var key=[FB.sig(o.field,o.bat),o.name||'',o.own?1:0,o.isNew?1:0,el._fbBlock?1:0].join('|');
if(el._fbKey===key)return el;
el._fbKey=key;
var hint=el.classList&&el.classList.contains('is-hint');
el.className='setfb'+(o.own?' is-own':'')+(o.isNew?' is-new':'')+(o.cls?' '+o.cls:'')+(el._fbBlock?' is-block':'')+(hint?' is-hint':'');
el.setAttribute('aria-label','Set field. '+(o.own?'Your field now: ':'The field now: ')+(o.name||'the captain\u2019s')+'.');
var g=span('setfb-g'),words=span('setfb-w');
g.innerHTML=FB.ground(o.field,o.bat);
words.appendChild(span('setfb-set','SET'));
words.appendChild(span('setfb-field','FIELD'));
while(el.firstChild)el.removeChild(el.firstChild);
el.appendChild(g);
el.appendChild(words);
el.appendChild(span('setfb-name',o.name||''));
return el;
};
FB.make=function(o){
o=o||{};
var el=document.createElement('button');
el.type='button';
for(var k in o.attrs||{})if(Object.prototype.hasOwnProperty.call(o.attrs,k))el.setAttribute(k,o.attrs[k]);
return FB.paint(el,o);
};
FB.block=function(el,on){
if(!el)return;
el._fbBlock= !!on;
if(on)el.classList.add('is-block');else el.classList.remove('is-block');
};
})(typeof window!=='undefined'?window:globalThis);
