
























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var K=1.25;


var BIG='html'+'.tc-big ',TB='.tb',ROW=TB+'.is-row',TALL=ROW+' '+'.tb-panel'+'.has-tall';
var NOHOLD='html'+'.tc-nohold ';

function px(n){return Math.round(n*K*10)/10+'px';}
function vh(n){return Math.round(n*K*100)/100+'vh';}
function vw(n){return Math.round(n*K*100)/100+'vw';}

var CSS=[
'/* ---- BIGGER BUTTONS (html.tc-big) ---- */',

'html.tc-big { --ctl-k: calc('+K+' * var(--ui-k, 1)); }',
'@media (min-width: 700px) and (min-height: 600px) { html.tc-big { --ctl-k: '+(1.5*K)+'; } }',

'html.tc-big .tb {',
'  --tb-go: clamp('+px(58)+', min('+vw(21)+', '+vh(10.6)+'), '+px(88)+');',
'  --tb-var-h: clamp('+px(40)+', '+vh(6.3)+', '+px(54)+');',
'  --tb-ctl-h: clamp('+px(44)+', '+vh(5.6)+', '+px(48)+');',
'}',
BIG+ROW+' {',
'  --tb-go: clamp('+px(56)+', '+vh(19)+', '+px(80)+');',
'  --tb-var-h: clamp('+px(40)+', '+vh(11)+', '+px(46)+');',
'  --tb-ctl-h: clamp('+px(44)+', '+vh(11)+', '+px(46)+');',
'  --tb-col: clamp('+px(150)+', '+vw(25)+', '+px(260)+');',
'}',
BIG+TALL+' { --tb-var-h: clamp('+px(44)+', '+vh(11)+', '+px(46)+'); }',
'@media (min-width: 600px) and (min-height: 600px) {',
'  html.tc-big .tb {',
'    --tb-go: clamp('+px(58)+', min('+vw(21)+', '+vh(10.6)+'), calc('+px(88)+' * var(--ui-k)));',
'    --tb-var-h: clamp('+px(40)+', '+vh(6.3)+', calc('+px(54)+' * var(--ui-k)));',
'    --tb-ctl-h: clamp('+px(44)+', '+vh(5.6)+', calc('+px(48)+' * var(--ui-k)));',
'  }',
'}',
'@media (min-width: 740px) and (min-height: 740px) {',
'  '+BIG+TB+', '+BIG+ROW+', '+BIG+TALL+' {',
'    --tb-go: min(calc(var(--tab-mm) * '+(18*K)+'), '+vh(15)+');',
'    --tb-var-h: min(calc(var(--tab-mm) * '+(9.5*K)+'), '+vh(8.5)+');',
'    --tb-ctl-h: min(calc(var(--tab-mm) * '+(8.5*K)+'), '+vh(7.5)+');',
'  }',
'  '+BIG+ROW+' { --tb-col: min(calc(var(--tab-mm) * '+(54*K)+'), 30vw); }',
'}',




'@media (orientation: landscape) and (max-height: 599px) {',
'  '+BIG+ROW+' { --tb-var-h: clamp(44px, 11vh, 50px); --tb-ctl-h: clamp(46px, 11vh, 50px); }',
'  '+BIG+TALL+' { --tb-var-h: clamp(44px, 11vh, 50px); }',
'}',



'@media (orientation: portrait) and (max-width: 599px) {',
'  html.tc-big .tc-bsw { --pill-w: max(64px, calc(64px * var(--ctl-scale) / '+K+')); }',
'}',
'@media (orientation: landscape) and (max-height: 599px) {',
'  html.tc-big .tc-bsw { --pill-h: max(48px, calc(48px * 1.06 * var(--ctl-scale) / '+K+')); }',
'}',


'@media (orientation: portrait) and (max-width: 374px) {',
'  html.tc-big .tc-adv { --ctl-k: calc(1.15 * var(--ui-k, 1)); }',
'}',
'',
'/* ---- NO HOLDS (html.tc-nohold): the holds\' own marks ---- */',
NOHOLD+'.tc-hold > '+'.hold-tag { display: none; }',
'html.tc-nohold .pause-hold-sub { font-size: 0 !important; }',
'html.tc-nohold .pause-hold-sub::after { content: "TAP, THEN CONFIRM"; font-size: calc(11px * var(--lt, 1)); }',
'',
'/* ---- NO HOLDS\' confirm card (TC.UI.fx.ask): away from the button pressed, two equal buttons, no default ---- */',
'.tc-ask { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 9100; background: rgba(8, 12, 10, 0.62);',
'  -webkit-tap-highlight-color: transparent; touch-action: manipulation; }',
'.tc-ask-card { position: absolute; left: 16px; top: 16px; box-sizing: border-box; width: min(340px, calc(100vw - 28px));',
'  padding: 16px 16px 14px; border-radius: 14px; background: #0B1733; border: 2px solid #F4ECD8;',
'  box-shadow: 0 6px 0 #0E1210, 0 12px 30px rgba(0, 0, 0, 0.5); color: #F4ECD8; outline: none; }',
'.tc-ask-t { margin: 0 0 4px; font-family: var(--f-display); font-weight: 400; font-size: calc(21px * var(--lt, 1)); line-height: 1.1;',
'  letter-spacing: 0.02em; text-transform: uppercase; overflow-wrap: normal; word-break: normal; text-wrap: balance; }',
'.tc-ask-line { margin: 2px 0 0; font-family: var(--f-body); font-weight: 600; font-size: calc(14px * var(--lt, 1)); line-height: 1.3; }',
'.tc-ask-row { display: flex; gap: 10px; margin-top: 14px; }',
'.tc-ask-row > .btn { flex: 1 1 0; min-width: 0; min-height: 48px; margin: 0; padding: 6px 8px; white-space: normal; line-height: 1.05;',
'  font-size: calc(16px * var(--lt, 1)); }',
'@media (max-height: 420px) { .tc-ask-card { padding: 12px 14px 12px; } .tc-ask-row { margin-top: 10px; } }'
].join('\n');

var CS=TC.ComfortSize={};
CS.K=K;
CS.css=function(){return CSS;};
CS.on=function(){
var c=root.document&&root.document.documentElement?root.document.documentElement.classList:null;
return{big: !!(c&&c.contains('tc-big')),noHolds: !!(c&&c.contains('tc-nohold'))};
};
var was=null;

function changed(){
var big=CS.on().big;
if(was===big)return;
var first=was===null;
was=big;
if(first)return;
var raf=root.requestAnimationFrame||function(f){return setTimeout(f,16);};
raf(function(){try{if(TC.Game&&typeof TC.Game.refreshSafeArea==='function')TC.Game.refreshSafeArea();}catch(e){}});
}
CS.install=function(){
var d=root.document;
if(!d|| !d.head||d.getElementById('tc-comfort-size'))return;
var st=d.createElement('style');
st.id='tc-comfort-size';
st.textContent=CSS;
d.head.appendChild(st);
if(typeof root.MutationObserver==='function'){
try{new root.MutationObserver(changed).observe(d.documentElement,{attributes:true,attributeFilter:['class']});}catch(e){}
}
changed();
};
if(root.document)CS.install();
})(typeof window!=='undefined'?window:this);
