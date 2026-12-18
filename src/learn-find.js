





















(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='how_to_bat_url',MAX=200;
var OK= /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\/[^\s"'<>\\]+$/;
var SOURCES={title:1,settings_controls:1,settings_learn:1};
var qa=null;


function check(s){
if(typeof s!=='string')return'';
s=s.replace(/^\s+|\s+$/g,'');
if(!s||s.length>MAX|| !OK.test(s))return'';
return s;
}

function url(){
if(qa!==null)return check(qa);
var t=null;
try{t=TC.Remote&&typeof TC.Remote.text==='function'?TC.Remote.text(KEY):null;}catch(e){t=null;}
return check(t);
}
function emit(name,o){
try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit(name,o);}catch(e){}
}

TC.LearnFind={
KEY:KEY,
MAX:MAX,
check:check,
url:url,

open:function(source){emit('learn:open',{source:SOURCES[source]?source:'title'});},

video:function(source){emit('learn:video',{source:SOURCES[source]?source:'title'});},

_set:function(s){if(TC.RELEASE)return false;qa=s===null||s===undefined?null:String(s);return true;}
};
})(typeof window!=='undefined'?window:globalThis);
