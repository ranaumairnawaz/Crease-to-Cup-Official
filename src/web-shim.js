(function(root){
'use strict';

if(root.TonkNative)return;

function triggerDownload(name,text){
try{
var blob=new Blob([String(text||'')],{type:'application/json'});
var url=URL.createObjectURL(blob);
var a=document.createElement('a');
a.href=url;
a.download=name||'matchday-cricket-backup.json';
a.style.display='none';
(document.body||document.documentElement).appendChild(a);
a.click();
setTimeout(function(){
try{if(a.parentNode)a.parentNode.removeChild(a);}catch(e){}
try{URL.revokeObjectURL(url);}catch(e){}
},1000);
return true;
}catch(e){return false;}
}

root.TonkNative={
appVersion:function(){return'1.0.4';},
installInfo:function(){return JSON.stringify({installer:'web',source:'browser'});},
setLang:function(){},
thermalStatus:function(){return 0;},
thermalHeadroom:function(){return 1;},
saveTextFile:function(cbId,name,text){
var ok=triggerDownload(name,text);
setTimeout(function(){
try{
if(root.TC&&root.TC.Native&&typeof root.TC.Native._cb==='function'){
root.TC.Native._cb(cbId,JSON.stringify(ok?{ok:true}:{error:'failed'}));
}
}catch(e){}
},0);
}
};
})(typeof window!=='undefined'?window:this);
