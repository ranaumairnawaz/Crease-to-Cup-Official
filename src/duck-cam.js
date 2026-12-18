



























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var ZERO_RE= /(^|[\s ])0(?=[\s ]*\(\d+\)[\s ]*$)/;
var uid=0;

function kind(runs,balls,out){
if(!out||runs!==0||typeof balls!=='number'||balls<0)return null;
return balls<=1?'golden':'duck';
}


function svg(k,id){
var c='dkc'+id;
return'<svg class="dk-svg" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg" focusable="false">'+
'<defs><clipPath id="'+c+'"><ellipse cx="32" cy="40" rx="15" ry="11"/><circle cx="28" cy="19" r="13"/></clipPath></defs>'+
'<g class="dk-pop"><g class="dk-squash">'+
'<path class="dk-f dk-line dk-thin" d="M43 35L52 28L49 40Z"/>'+
'<ellipse class="dk-f dk-line" cx="32" cy="40" rx="15" ry="11"/>'+
'<path class="dk-s dk-line dk-thin" d="M35 37C40 34.5 45.5 36 46.5 40C43.5 44 38 44.5 35 42C34 40.5 34 38.5 35 37Z"/>'+
'<circle class="dk-f dk-line" cx="28" cy="19" r="13"/>'+
'<path class="dk-line dk-thin dk-tuft" d="M28 6.2C27 2.6 29.8 1.4 31.2 3.2M28.6 6.1C30 3.4 33.4 3.6 33.6 5.8"/>'+

'<path class="dk-o dk-line dk-thin" d="M16.5 20C11.5 19.6 6.4 21.6 6.6 25C6.8 28.4 12.4 28.6 17.5 27Z"/>'+
'<path class="dk-line dk-thin" d="M7.4 24.8L17 24.2"/>'+

'<g class="dk-open">'+
'<circle class="dk-w dk-line dk-thin" cx="21.8" cy="17.6" r="5"/><circle class="dk-w dk-line dk-thin" cx="32.6" cy="16.9" r="5.4"/>'+
'<g class="dk-look"><circle class="dk-p" cx="20.6" cy="19.9" r="1.8"/><circle class="dk-p" cx="31.4" cy="19.4" r="1.9"/></g>'+
'<path class="dk-f dk-line dk-thin" d="M16.8 17.6A5 5 0 0 1 26.8 17.6Z M27.2 16.9A5.4 5.4 0 0 1 38 16.9Z"/>'+
'</g>'+

'<g class="dk-shut">'+
'<circle class="dk-f dk-line dk-thin" cx="21.8" cy="17.6" r="5"/><circle class="dk-f dk-line dk-thin" cx="32.6" cy="16.9" r="5.4"/>'+
'<path class="dk-line dk-thin" d="M17.2 19H26.4 M27.6 18.6H37.6"/>'+
'</g>'+
'<path class="dk-line dk-brow" d="M17.2 10.2L24.6 10.5 M29 9.9L36.8 9.2"/>'+
(k==='golden'?'<g clip-path="url(#'+c+')"><path class="dk-glint" d="M-6 0H2L-12 60H-20Z"/></g>':'')+
'</g></g></svg>';
}

var CRACK='<svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false"><polyline class="dk-crack-l" points="1.3,52 14.6,44 27.9,59 41.1,44 54.4,59 67.7,44 81,59 98.7,50" '+
'fill="none" stroke="#0E1D3B" stroke-width="3.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';

function zeroNode(el){
if(!el|| !el.ownerDocument)return null;
var doc=el.ownerDocument,w=doc.createTreeWalker(el,4,null,false),n,hit=null;
while((n=w.nextNode())){if(ZERO_RE.test(n.nodeValue||''))hit=n;}
return hit;
}

function mark(el,b){
var k=b?kind(b.runs,b.balls,b.out):null;
if(!k|| !el)return null;
var tn=zeroNode(el);
if(!tn)return null;
var doc=el.ownerDocument,txt=tn.nodeValue,m=ZERO_RE.exec(txt),at=m.index+m[1].length;
var spot=doc.createElement('span');
spot.className='dk-spot dk-spot--'+k;
var zero=doc.createElement('span');
zero.className='dk-0';
zero.appendChild(doc.createTextNode('0'));
var dk=doc.createElement('span');
dk.className='dk dk--'+k;
dk.setAttribute('aria-hidden','true');
dk.innerHTML=svg(k,++uid);
var crack=doc.createElement('span');
crack.className='dk-crack';
crack.setAttribute('aria-hidden','true');
crack.innerHTML=CRACK;
spot.appendChild(zero);
spot.appendChild(crack);
spot.appendChild(dk);
var after=doc.createTextNode(txt.slice(at+1));
tn.nodeValue=txt.slice(0,at);
tn.parentNode.insertBefore(spot,tn.nextSibling);
spot.parentNode.insertBefore(after,spot.nextSibling);
if(el.classList)el.classList.add('has-duck');
DuckCam.last={kind:k,where:b.where||null};
return dk;
}

var DuckCam=TC.DuckCam={kind:kind,mark:mark,svg:svg,last:null};
if(typeof module!=='undefined'&&module.exports)module.exports=DuckCam;
})(typeof window!=='undefined'?window:globalThis);
