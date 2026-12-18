






(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit)return;
var K=PUI.kit,h=K.h,icon=K.icon,tap=K.tap;
function ST(){return TC.ProStanding||null;}
function f1(v){return(Math.round(v*10)/10).toFixed(1);}
function view(p){try{return ST()?ST().view(p):null;}catch(e){return null;}}
function row(p){try{return ST()?ST().reviewRow(p):null;}catch(e){return null;}}
function matches(n){return n+(n===1?' match':' matches');}

function hubCard(p){
var v=view(p);
if(!v||v.target===null&& !v.notice)return null;
if(!v.notice&&(v.safe||v.ok||v.n<4))return null;
var text=v.avg===null?'Average a match rating of '+f1(v.target)+' this season':'Average match rating '+f1(v.avg)+', you need '+f1(v.target);
var foot= !v.judged?v.n+' OF '+v.min+' MATCHES':v.ok?'ON TARGET':'BELOW TARGET';
var pct=v.avg===null?0:Math.max(0,Math.min(100,Math.round(100*(v.avg-3)/Math.max(1,v.target-3))));
return tap('pui-next-goal pui-coachgoal pui-standcard'+(v.ok?'':' is-low'),{'data-goal':'standing','data-fid':'hub-standing','aria-label':'Your place at '+v.name+'. '+text+'. Open contracts'},[
h('span','pui-coachgoal-top',null,[h('b','pui-coachgoal-k',{text:'YOUR PLACE'}),h('span','pui-coachgoal-n num',{text:text}),icon('next','pui-coachgoal-go')]),
h('span','pui-coachgoal-foot',null,[h('span','pui-coachgoal-bar',{'aria-hidden':'true'},h('i',null,{style:{width:pct+'%'}})),
h('small','pui-coachgoal-r num',{text:foot})])
],function(){K.open('offers',{});});
}

function callout(p){
if(!p|| !p.cur)return null;
var label,text,bad,r,v;
if(p.cur.ended){
r=row(p);
if(!r||r.k==='word')return null;
label=r.label;text=r.text;bad=r.k==='warn'||r.k==='out'||r.k==='carry';
}else{
v=view(p);
if(!v||v.target===null||(!v.notice&&(v.safe||v.ok||v.n<4)))return null;
bad= !v.ok;
label='YOUR PLACE AT '+K.upper(v.name);
text=(v.notice?'Average a match rating of '+f1(v.target)+' or better this season and you stay. If not, they let you go.'
:'Your season is poor so far. They want an average match rating of '+f1(v.target)+' or better. A poor season means a one-season deal with no raise.')+
(v.avg===null?'':' You average '+f1(v.avg)+' after '+matches(v.n)+'.')+' Only matches you play yourself count, and it takes '+v.min+' of them.';
}
return h('div','pui-callout pui-central pui-central--'+(bad?'not':'retained'),{'data-fid':'offers-standing'},[icon('contract'),
h('span',null,[h('b',null,{text:label}),h('span',null,{text:' '+text})])]);
}

function sideLine(p){
var v=view(p),t;
if(!v||(p.cur&&p.cur.ended)||v.target===null)return null;
if(v.avg===null)t=v.notice?'They want an average match rating of '+f1(v.target)+' or better this season, or they let you go.':null;
else if(v.notice)t='Your average match rating is '+f1(v.avg)+'. You need '+f1(v.target)+' or better this season, or they let you go.';
else t='Your average match rating is '+f1(v.avg)+'. Under '+f1(v.target)+' is a poor season.'+(v.safe?' From season '+ST().TUNE.from+', that means a one-season deal with no raise.':'');
return t?h('span','pfm-side-standing num',{'data-fid':'side-standing',text:t}):null;
}

function reviewRow(p){
var r=row(p);
if(!r)return null;
var bad=r.k==='word'||r.k==='warn'||r.k==='out'||r.k==='carry';
return h('div','srv-row srv-central'+(bad?' srv-central--not':''),{'data-srv':'standing','data-k':r.k},[
h('b','srv-k',{text:r.label}),h('span','srv-t',{text:r.text})]);
}

TC.ProStandingUI={hubCard:hubCard,callout:callout,sideLine:sideLine,reviewRow:reviewRow};
})(window.TC=window.TC||{});
