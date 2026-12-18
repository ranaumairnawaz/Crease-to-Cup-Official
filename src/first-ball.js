



















(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var FB=TC.FirstBall={};
var KEY='tonk.firstball.v1',INFO_AFTER=3,CHEEKY_READ=3600,said=0;
FB.INFO_AFTER=INFO_AFTER;
FB.READY='TAP WHEN YOU ARE READY';
FB.READY_SUB='The bowler waits for your first ball only.';
FB.DIFF={hard:"Our hardest setting. If you're new here, start on TIDY.",normal:'Hard for a first career. TIDY is the usual start.'};
FB.CHEEKY={advanced:'CHEEKY: a risky trick shot, this ball only. The stick picks which one.',swipe:'CHEEKY: a risky trick shot, this ball only. Your swipe picks which one.'};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}

function mark(){try{var r=TC.Util.store.get(KEY,null);return isObj(r)?r:{};}catch(e){return{};}}
function put(k,v){try{var r=mark();r[k]=v;TC.Util.store.set(KEY,r);}catch(e){}}




FB.want=function(p,env){
var m=mark();
if(!p|| !p.id||m.used)return false;
if(m.id)return m.id===p.id;
try{return!!(TC.CallBack&&TC.CallBack.first(p,env));}catch(e){return false;}
};

FB.arm=function(fm,p,env){
if(!fm||fm.firstBall||fm.result||fm.so||fm.exhibition|| !FB.want(p,env))return false;
if(mark().id!==p.id)put('id',p.id);
fm.firstBall=1;
return true;
};
FB.due=function(fm){return!!(fm&&fm.firstBall)&& !mark().used;};

FB.spent=function(fm){if(fm)delete fm.firstBall;put('used',1);};


var el=null;
FB.show=function(host){
FB.hide();
if(!host|| !host.appendChild||typeof document==='undefined')return false;
el=document.createElement('div');
el.className='tc-coach tc-coach--ready';
el.setAttribute('role','status');
var b=document.createElement('b'),s=document.createElement('small');
b.textContent=FB.READY;s.textContent=FB.READY_SUB;
el.appendChild(b);el.appendChild(s);
host.appendChild(el);
host.classList.add('has-coach');
void el.offsetWidth;
el.classList.add('is-on');
return true;
};
FB.hide=function(){
var e=el,host=e&&e.parentNode;
el=null;
if(!host)return;
host.removeChild(e);
if(!host.querySelector('.tc-coach.is-on')&& !host.querySelector('.bsw-coach.is-on'))host.classList.remove('has-coach');
};
FB.isUp=function(){return!!(el&&el.parentNode);};



FB.faced=function(){var n=num(mark().n,0);if(n<INFO_AFTER)put('n',n+1);};
FB.infoOk=function(){return num(mark().n,0)>=INFO_AFTER;};



FB.seasonDone=function(env){
env=env||{};
var past=function(c){return!!c&&(num(c.season,1)>1|| !!c.retired);},slots=env.slots,seen=env.seen,i,j,k;
if(!slots){try{slots=TC.Pro.slots();}catch(e){slots=[];}}
for(i=0;slots&&i<slots.length;i++){
var s=slots[i];
if(!s)continue;
if(past(s.card))return true;
for(j=0;s.backups&&j<s.backups.length;j++)if(past(s.backups[j]))return true;
}
if(seen===undefined){try{seen=JSON.parse((TC.Saves&&TC.Saves.getItem?TC.Saves:root.localStorage).getItem('tonk.analytics.v1')||'null');}catch(e2){seen=null;}}
if(isObj(seen))for(k in seen)if(k.indexOf('pro:')===0&&isObj(seen[k])&&(num(seen[k].s,1)>1|| !!seen[k].ret))return true;
return false;
};




FB.cheeky=function(scheme){
var G=TC.Game,UI=TC.UI,t=FB.CHEEKY[scheme],s=null;
if(!t||mark().ch|| !G|| !UI)return false;
try{
s=G.getState();
if((s!=='PRE_BALL'&&s!=='RUNUP')||document.querySelector('.tc-mid.has-coach'))return false;
UI.commentaryNow(t);
}catch(e){return false;}
said=Date.now();
put('ch',1);
return true;
};




FB.noBat=function(fm){
var T=fm&&fm.teams,pid=fm&&fm.playerId,inns=[],side=null,j;
if(!T|| !Array.isArray(fm.innings)||(fm.result&&(fm.result.noResult||fm.result.abandoned)))return null;
function his(r){return!!r&&((pid!==undefined&&pid!==null&&(r.id===pid||(r.player&&r.player.id===pid)))|| !!r.isPlayer|| !!(r.player&&r.player.isPlayer));}
['A','B'].forEach(function(s){if(T[s]&&(T[s].players||[]).some(his))side=s;});
inns=fm.innings.filter(function(x){return x&&x.battingSide===side;});
if(!side||inns.length!==1||inns[0].status==='in_progress'||typeof inns[0].nextBatIdx!=='number')return null;
var I=inns[0],B=I.batters||[],w=num(I.wickets,0),why;
for(j=0;j<B.length&& !his(B[j]);j++){}
if(j>=B.length||j<I.nextBatIdx||B[j].batted===true||B[j].balls>0||B[j].out)return null;
why='ou were at No. '+(j+1)+' and your side lost '+(w>1?'only '+w+' wickets.':w?'only 1 wicket.':'no wickets.');
return{pos:j+1,wkts:w,why:'Y'+why,text:"You didn't bat: y"+why};
};
FB.readLeft=function(){return said?Math.max(0,CHEEKY_READ-Math.abs(Date.now()-said)):0;};
})(typeof window!=='undefined'?window:globalThis);
