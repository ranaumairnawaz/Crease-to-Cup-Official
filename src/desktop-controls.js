(function(root){
'use strict';
var doc=root.document;
if(!doc)return;

try{
if(root.matchMedia&&root.matchMedia('(pointer: fine)').matches){
doc.documentElement.classList.add('tc-desktop');
}
}catch(e){}

var installPrompt=null;
root.addEventListener('beforeinstallprompt',function(ev){
ev.preventDefault();
installPrompt=ev;
var btn=doc.getElementById('ctc-install-btn');
if(btn)btn.style.display='inline-flex';
});

function toggleFullscreen(){
try{
if(!doc.fullscreenElement){
var el=doc.documentElement;
if(el.requestFullscreen)el.requestFullscreen();
}else if(doc.exitFullscreen){
doc.exitFullscreen();
}
}catch(e){}
}

function toggleMute(){
try{
var A=root.TC&&root.TC.Audio;
if(A&&typeof A.isMuted==='function'&&typeof A.setMuted==='function'){
A.setMuted(!A.isMuted());
syncMuteBtn();
}
}catch(e){}
}

function syncMuteBtn(){
var btn=doc.getElementById('ctc-mute-btn');
if(!btn)return;
try{
var A=root.TC&&root.TC.Audio;
var muted=A&&typeof A.isMuted==='function'?A.isMuted():false;
btn.textContent=muted?'UNMUTE [M]':'MUTE [M]';
btn.setAttribute('aria-pressed',muted?'true':'false');
}catch(e){}
}

function showControlsModal(){
var existing=doc.getElementById('ctc-keys-modal');
if(existing){existing.remove();return;}
var wrap=doc.createElement('div');
wrap.id='ctc-keys-modal';
wrap.className='ctc-keys-backdrop';
wrap.innerHTML=
'<div class="ctc-keys-card" role="dialog" aria-label="Desktop Controls">'+
'<div class="ctc-keys-head"><b>DESKTOP CONTROLS</b><button type="button" class="ctc-keys-x" aria-label="Close">×</button></div>'+
'<div class="ctc-keys-grid">'+
'<div><span>Leg / Pull / Flick</span><kbd>A</kbd> <kbd>←</kbd></div>'+
'<div><span>Off / Drive / Cut</span><kbd>D</kbd> <kbd>→</kbd></div>'+
'<div><span>Straight Drive</span><kbd>W</kbd> <kbd>↑</kbd></div>'+
'<div><span>Block / Defend</span><kbd>S</kbd> <kbd>↓</kbd></div>'+
'<div><span>Swipe Batting</span><kbd>Click + Drag</kbd></div>'+
'<div><span>Loft (Hold / Toggle)</span><kbd>Shift</kbd> / <kbd>L</kbd></div>'+
'<div><span>Cheeky (Swipe mode)</span><kbd>C</kbd></div>'+
'<div><span>Focus (Slow-mo)</span><kbd>F</kbd></div>'+
'<div><span>Run / Send Back</span><kbd>R</kbd> / <kbd>B</kbd></div>'+
'<div><span>Skip Replay / Bowl</span><kbd>Space</kbd> <kbd>Enter</kbd></div>'+
'<div><span>Mute / Pause</span><kbd>M</kbd> / <kbd>P</kbd> <kbd>Esc</kbd></div>'+
'</div>'+
'</div>';
wrap.addEventListener('click',function(ev){
if(ev.target===wrap||ev.target.classList.contains('ctc-keys-x'))wrap.remove();
});
doc.body.appendChild(wrap);
}

function mountBar(){
if(!doc.body||doc.getElementById('ctc-desktop-bar'))return;
var bar=doc.createElement('div');
bar.id='ctc-desktop-bar';
bar.className='ctc-desktop-bar';

var inst=doc.createElement('button');
inst.id='ctc-install-btn';
inst.type='button';
inst.className='ctc-bar-btn ctc-bar-btn--accent';
inst.textContent='INSTALL APP';
inst.style.display='none';
inst.addEventListener('click',function(){
if(!installPrompt)return;
installPrompt.prompt();
installPrompt.userChoice.then(function(){
installPrompt=null;
inst.style.display='none';
}).catch(function(){});
});

var keys=doc.createElement('button');
keys.type='button';
keys.className='ctc-bar-btn';
keys.textContent='KEYS [?]';
keys.addEventListener('click',showControlsModal);

var mute=doc.createElement('button');
mute.id='ctc-mute-btn';
mute.type='button';
mute.className='ctc-bar-btn';
mute.textContent='MUTE [M]';
mute.addEventListener('click',toggleMute);

var fs=doc.createElement('button');
fs.type='button';
fs.className='ctc-bar-btn';
fs.textContent='FULLSCREEN';
fs.addEventListener('click',toggleFullscreen);

bar.appendChild(inst);
bar.appendChild(keys);
bar.appendChild(mute);
if(doc.fullscreenEnabled)bar.appendChild(fs);
doc.body.appendChild(bar);
setTimeout(syncMuteBtn,1200);
}

doc.addEventListener('keydown',function(ev){
if(ev.ctrlKey||ev.metaKey||ev.altKey)return;
var tag=ev.target&&ev.target.tagName;
if(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA')return;
if(ev.key==='?'||(ev.shiftKey&&ev.key==='/')){
ev.preventDefault();
showControlsModal();
}else if(ev.key==='m'||ev.key==='M'){
setTimeout(syncMuteBtn,20);
}
},false);

function mountTapHint(){
if(!doc.body||doc.getElementById('ctc-tap-hint'))return;
if(!(root.matchMedia&&root.matchMedia('(pointer: fine)').matches))return;
var hint=doc.createElement('div');
hint.id='ctc-tap-hint';
hint.className='ctc-tap-straight-hint';
hint.setAttribute('aria-hidden','true');
hint.textContent='W / ↑ STRAIGHT · A / ← LEG · D / → OFF · S / ↓ BLOCK';
doc.body.appendChild(hint);
setInterval(function(){
try{
var G=root.TC&&root.TC.Game;
var UI=root.TC&&root.TC.UI;
var scr=UI&&typeof UI.currentScreen==='function'?UI.currentScreen():'';
var st=G&&typeof G.getState==='function'?G.getState():'';
var batCtl=G&&typeof G.getSettings==='function'?(G.getSettings()||{}).batControls:'normal';
var inMatch=!!st&&st!=='title'&&st!=='loading'&&st!=='menu'&&st!=='result'&&st!=='INNINGS_END';
var show=scr==='none'&&inMatch&&(batCtl==='normal'||!batCtl)&&!doc.documentElement.classList.contains('rc-studio-open');
hint.classList.toggle('is-on',!!show);
}catch(e){}
},400);
}

if(doc.readyState==='loading'){
doc.addEventListener('DOMContentLoaded',function(){mountBar();mountTapHint();});
}else{
mountBar();mountTapHint();
}

if('serviceWorker'in navigator){
root.addEventListener('load',function(){
navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(function(){});
});
}
})(typeof window!=='undefined'?window:this);
