














































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var OVER_MIN={white:4,test:4.2};
var BREAK_MIN={T20:20,T10:10,ODI:45};
var LUNCH_MIN=40,TEA_MIN=20,DRINKS_MIN=4;

var BREAKS={day:[{kind:'lunch',word:'LUNCH',min:LUNCH_MIN},{kind:'tea',word:'TEA',min:TEA_MIN}],
dn:[{kind:'tea',word:'TEA',min:TEA_MIN},{kind:'dinner',word:'DINNER',min:LUNCH_MIN}]};
var OVERS={T20:20,T10:10,ODI:50};
var KIND_WORD={day:'DAY',dn:'DAY/NIGHT',night:'NIGHT'};
var KIND_TIME={day:'day',dn:'dusk',night:'night'};
var DOW=['SUN','MON','TUE','WED','THU','FRI','SAT'];
var SEP=' · ';

var DAY_TESTS={boxing:1,nytest:1,histtest:1,redday:1};

var NIGHTS= /DIWALI|BURNS NIGHT|CARNIVAL/;


var TRACK=[[0,'night'],[5.4,'night'],[6.6,'dusk'],[7.8,'morning'],[9.6,'morning'],[11.6,'day'],[14.4,'day'],
[16.2,'afternoon'],[17.35,'golden'],[18.45,'dusk'],[19.3,'night'],[24,'night']];
var LAMPS_ON=[17.85,18.35];

function hash(s){
s=String(s);
var h=2166136261;
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
return h>>>0;
}
function r01(key){return(hash(key)%100000)/100000;}
function pick(list,key){return list[hash(key)%list.length];}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function smooth(t){t=clamp(t,0,1);return t*t*(3-2*t);}


function fmtOf(f){
f=String(f||'').toUpperCase();
if(f==='TEST'||f==='FC'||f==='FIRST-CLASS'||f==='FIRSTCLASS')return'TEST';
if(f==='ODI'||f==='T10')return f;
return'T20';
}

function venueOf(v){
if(v&&typeof v==='object')return v;
var S=TC.Stadium,L=S&&S.VENUES;
if(typeof v==='string'&&L)for(var i=0;i<L.length;i++)if(L[i]&&L[i].id===v)return L[i];
return null;
}


function marked(v){
v=venueOf(v);
var m=v&& !v.lit&&v.id?venueOf(String(v.id)):v;
return!!(m&&m.lit);
}



function floodlit(v){
v=venueOf(v);
if(!v)return true;
if(v.time==='night'||marked(v))return true;
return v.kind==='stadium'||v.kind==='arena'|| !v.kind;
}



function begunUnlit(v,cond){
return!!(marked(v)&&cond&&typeof cond==='object'&& !cond.lights);
}




function testStart(country,level,key){
if(level==='school')return 600;
if(level!=='international')return pick([600,630,630,660],key+':fc');
if(country==='IND'||country==='PAK'||country==='BAN'||country==='SRI'||country==='AFG')return 570;
if(country==='ENG'||country==='IRE'||country==='SCO')return 660;
return pick([600,630],key+':t');
}







function plan(o){
o=o||{};
var f=fmtOf(o.format),v=venueOf(o.venue),lit= !o.unlit&&floodlit(v),key=String(o.key!==undefined&&o.key!==null?o.key:'match');
var lvl=o.level||null,comp=String(o.compId||o.competition||''),own=v&&(v.time==='night'||v.time==='dusk')?v.time:'day';
var sp=o.special&&typeof o.special==='object'?o.special:null,spId=sp?sp.id:typeof o.special==='string'?o.special:null;
var spName=sp?String(sp.short||sp.name||''):'';
var country=o.country?String(o.country).toUpperCase():v&&v.country?v.country:null;
var r=r01('clock:'+key),kind='day',start=840;
var ask=o.time==='day'||o.time==='dusk'||o.time==='night'?o.time:null;
if(f==='TEST'){

var dn=lit&&lvl==='international'&&(spId==='pinktest'||(!DAY_TESTS[spId]&&r<1/6));
if(ask==='night'||ask==='dusk')dn=lit;
kind=dn?'dn':'day';
start=dn?pick([840,840,810],key+':dn'):testStart(country,lvl,key);
}else if(o.quick||lvl==='quick'){

var want=ask||own,ov=num(o.overs,OVERS[f]||20),first=ov*OVER_MIN.white+(BREAK_MIN[f]||20);
if(!lit&&want==='night')want='dusk';
var at=want==='night'?20*60+10:want==='dusk'?18*60+25:14*60+30;
start=Math.round((at-first)/5)*5;
kind=want==='day'?'day':at-first<17*60?'dn':'night';
}else{
var nightP,dayStarts,dnStarts,nightStarts;
if(f==='ODI'){
nightP=lvl==='international'?0.65:lvl==='domestic'?0.3:0;
dayStarts=[600,630,600];dnStarts=[840,810,870,840];nightStarts=dnStarts;
}else{
nightP=comp==='tpl'?0.72:comp==='t20wc'?0.7:lvl==='international'?0.68:lvl==='domestic'?0.5:0;
dayStarts=f==='T10'?[840,900,930]:[810,840,870,900,930,960];
dnStarts=[1080,1110];nightStarts=f==='T10'?[1110,1170,1200]:[1140,1170,1170,1200];
}
if(spId==='tplopen'||spId==='pinkodi'||NIGHTS.test(spName))nightP=1;
if(spId==='opening'&&lvl!=='international'&&comp!=='tpl')nightP=Math.min(nightP,0.3);
if(own==='night')nightP=1;
else if(own==='dusk'&&lit)nightP=Math.max(nightP,0.8);
if(ask)nightP=ask==='day'?0:1;
if(!lit)nightP=0;
if(r<nightP){
if(f==='ODI'){kind='dn';start=pick(dnStarts,key+':s');}
else{
var late=r01('late:'+key)<(ask==='dusk'?0:own==='dusk'?0.2:0.75);
start=late?pick(nightStarts,key+':s'):pick(dnStarts,key+':s');
kind=start>=18*60?'night':'dn';
}
}else{
kind='day';
start=pick(dayStarts,key+':s');
if(f==='ODI'&&lvl!=='international'&& !lit)start=pick([600,630],key+':s');
}
}
var ball=f==='TEST'?(kind==='dn'?'pink':'red'):'white';
var days=f==='TEST'?(o.days===3||o.days===4?o.days:5):1;
return{v:1,format:f,kind:kind,start:start,ball:ball,lights:lit,overs:f==='TEST'?null:num(o.overs,OVERS[f]),
days:days,time:KIND_TIME[kind],word:KIND_WORD[kind]};
}



function forMatch(fm,o){
if(!fm||typeof fm!=='object')return null;
o=o||{};
return plan({format:fm.format,level:fm.level,compId:fm.competition,key:fm.eventKey||'fm:'+((fm.seed>>>0)||0),special:fm.special||null,
venue:fm.venue||o.venue||null,country:fm.conditions&&fm.conditions.country,days:fm.days,overs:fm.overs,
unlit:begunUnlit(fm.venue||o.venue||null,fm.conditions),
time:o.time||(fm.time==='day'||fm.time==='night'?fm.time:undefined)});
}

function valid(p){
return!!(p&&typeof p==='object'&&typeof p.start==='number'&&isFinite(p.start)&&KIND_WORD[p.kind]&&(p.ball==='red'||p.ball==='pink'||p.ball==='white'));
}


function hhmm(min){
var m=Math.round(num(min,0))%1440;
if(m<0)m+=1440;
var h=Math.floor(m/60),mm=m%60;
return(h<10?'0':'')+h+':'+(mm<10?'0':'')+mm;
}
function partOf(min){
var h=(num(min,0)%1440)/60;
return h<12?'MORNING':h<17?'AFTERNOON':h<19.25?'EVENING':'NIGHT';
}
var SESSIONS={day:['MORNING','AFTERNOON','EVENING'],dn:['AFTERNOON','EVENING','NIGHT']};


function sessionName(p,session){
var L=SESSIONS[p&&p.kind==='dn'?'dn':'day'];
return L[clamp((session|0)||1,1,3)-1];
}


function breakOf(p,session){
var s=session|0;
if(s!==1&&s!==2)return null;
var b=BREAKS[p&&p.kind==='dn'?'dn':'day'][s-1];
return{kind:b.kind,word:b.word,min:b.min};
}

function inningsMin(f,balls){
var ov=Math.max(0,num(balls,0))/6,m=ov*OVER_MIN.white;
if(f==='ODI'){if(ov>=17)m+=DRINKS_MIN;if(ov>=34)m+=DRINKS_MIN;}
return m;
}




function at(p,pos){
if(!valid(p))return null;
pos=pos||{};
var min,day=1,ses=null,T=pos.test;
if(p.format==='TEST'&&T&&typeof T==='object'){
day=clamp(num(T.day,1)|0,1,p.days||5);
ses=clamp(num(T.session,1)|0,1,3);
var used=Math.max(0,num(T.ballsToday,0))+Math.max(0,num(T.lost,0));
used=Math.min(used,90*6);
var BK=BREAKS[p.kind==='dn'?'dn':'day'];
min=p.start+used/6*OVER_MIN.test+(ses>=2?BK[0].min:0)+(ses>=3?BK[1].min:0);
}else{
var f=p.format==='TEST'?'ODI':p.format,lim=num(p.overs,OVERS[f]||20)*6,inn=Math.max(0,num(pos.innings,0)|0);
min=p.start;
if(inn>=1){
var prev=num(pos.prev,lim);
min+=inningsMin(f,Math.min(lim,Math.max(0,prev)))+(BREAK_MIN[f]||20);
}
if(inn>=2)min+=inningsMin(f,lim)+10;
min+=inningsMin(f,Math.min(lim+6,Math.max(0,num(pos.balls,0))));
}
min=Math.round(min);
var text=hhmm(min),part=partOf(min),lit=p.lights&&(min/60>=LAMPS_ON[0]);
var sName=ses?sessionName(p,ses):null;
return{
min:min,day:day,h:(min%1440)/60,text:text,part:part,session:sName,
label:ses?'DAY '+day+SEP+sName+SEP+text:text,
long:ses?'DAY '+day+SEP+sName+' SESSION'+SEP+text:text+(lit?SEP+'UNDER LIGHTS':part==='EVENING'?SEP+'EVENING':'')
};
}


function fromMatch(p,m,opts){
if(!valid(p)|| !m||typeof m!=='object')return null;
opts=opts||{};
if(Array.isArray(m.innings)){
var idx=num(m.current,0)|0,inn=m.innings[idx]||null;
var first=m.innings[0]||null;
return at(p,{innings:idx,balls:inn?num(inn.balls,0):0,prev:first&&idx>=1?num(first.balls,null):null,
test:m.test||(inn&&inn.test)||null});
}
var innNo=opts.innings!==undefined?opts.innings:(m.target!==null&&m.target!==undefined?1:0);
return at(p,{innings:innNo,balls:num(m.balls,0),prev:opts.prev!==undefined?opts.prev:null,test:m.test||null});
}




function light(h,lit){
h=((num(h,12)%24)+24)%24;
var i=0;
while(i<TRACK.length-2&&h>=TRACK[i+1][0])i++;
var A=TRACK[i],B=TRACK[i+1],t=smooth((h-A[0])/Math.max(1e-6,B[0]-A[0]));
var a=A[1],b=B[1];
if(lit===false){if(a==='night')a='evening';if(b==='night')b='evening';}
var lamps=lit===false?0:smooth((h-LAMPS_ON[0])/(LAMPS_ON[1]-LAMPS_ON[0]));
if(h<6.6&&lit!==false)lamps=1;
return{a:a,b:b,t:t,lamps:lamps};
}

function lookWord(h,lit){
var L=light(h,lit),k=L.t<0.5?L.a:L.b;
if(k==='night')return'night';
if(k==='evening')return'evening';
if(k==='dusk'||k==='golden')return L.lamps>=0.5&&lit!==false?'night':'dusk';
return'day';
}


function buildLook(p){
if(!valid(p))return{time:'day',night:false};
if(p.kind==='night')return{time:'night',night:true};
if(p.kind==='dn')return{time:p.lights?'dusk':'day',night: !!p.lights};
return{time:'day',night:false};
}



function dowOf(y,m,d){
var t=[0,3,2,5,0,3,5,1,4,6,2,4];
if(m<3)y-=1;
return(y+Math.floor(y/4)-Math.floor(y/100)+Math.floor(y/400)+t[m-1]+d)%7;
}

function seasonDow0(season){return dowOf(2025+Math.max(1,num(season,1)|0),8,1);}

function dow(season,doy){return DOW[(seasonDow0(season)+Math.max(0,num(doy,0)|0))%7];}


var DAYS={club:[6],school:[6],dom1d:[0],domT20:[5,6,5,0],tpl:[4,5,6,0,3],odi:[0,5,3,0],t20i:[5,2,5,0],t10:[6,5]};


function dayIn(o){
o=o||{};
var f=fmtOf(o.format);
if(o.special||f==='TEST')return 0;
var lvl=o.level,comp=String(o.compId||''),list;
if(lvl==='club')list=DAYS.club;
else if(lvl==='school')list=DAYS.school;
else if(comp==='tpl')list=DAYS.tpl;
else if(f==='T10')list=DAYS.t10;
else if(lvl==='international')list=f==='ODI'?DAYS.odi:DAYS.t20i;
else list=f==='ODI'?DAYS.dom1d:DAYS.domT20;
var want=list[hash('day:'+(o.key||''))%list.length];
return(want-seasonDow0(o.season)+7)%7;
}

function line(w){
if(!w)return'';
var p=w.plan||null,parts=[];
var d=(w.dow?w.dow+' ':'')+(w.date||'');
if(d.trim())parts.push(d.trim());
if(valid(p)){parts.push(hhmm(p.start));parts.push(KIND_WORD[p.kind]);}
return parts.join(SEP);
}

TC.Clock={
OVER_MIN:OVER_MIN,BREAK_MIN:BREAK_MIN,LUNCH_MIN:LUNCH_MIN,TEA_MIN:TEA_MIN,DRINKS_MIN:DRINKS_MIN,KIND_WORD:KIND_WORD,
TRACK:TRACK,LAMPS_ON:LAMPS_ON,DOW:DOW,
plan:plan,forMatch:forMatch,valid:valid,at:at,fromMatch:fromMatch,hhmm:hhmm,partOf:partOf,sessionName:sessionName,breakOf:breakOf,BREAKS:BREAKS,
light:light,lookWord:lookWord,buildLook:buildLook,floodlit:floodlit,marked:marked,begunUnlit:begunUnlit,venueOf:venueOf,fmtOf:fmtOf,
dow:dow,dowOf:dowOf,dayIn:dayIn,line:line
};
})(typeof window!=='undefined'?window:globalThis);
