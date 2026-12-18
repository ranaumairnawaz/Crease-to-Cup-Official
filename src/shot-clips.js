








(function(TC){
'use strict';
var AUTHORED={
};

var applied=[];
var CH=TC.Characters;
if(CH&&typeof CH.defineClip==='function'){
for(var name in AUTHORED){
if(!Object.prototype.hasOwnProperty.call(AUTHORED,name))continue;
var a=AUTHORED[name];
try{
if(CH.defineClip(name,{dur:a.dur,base:a.base,events:a.events,keys:a.keys}))applied.push(name);
else if(window.console)console.warn('[ShotClips] "'+name+'" did not compile: the game keeps its own');
}catch(e){if(window.console)console.error('[ShotClips] '+name,e);}
}
}
TC.ShotClips={

names:applied,

info:function(){
var out={};
for(var n in AUTHORED)if(Object.prototype.hasOwnProperty.call(AUTHORED,n))out[n]=AUTHORED[n].info||null;
return out;
}
};
})(window.TC=window.TC||{});
