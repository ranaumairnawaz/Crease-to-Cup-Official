















(function(TC){
'use strict';
var S={};
function Pro(){return TC.Pro||null;}
function arr(v){return Array.isArray(v)?v:[];}
function ord(n){var t=n%100,u=n%10;return n+(t>10&&t<14?'th':u===1?'st':u===2?'nd':u===3?'rd':'th');}
function comp(p,key){return p.cur.comps?p.cur.comps[key]||null:null;}
function inLine(p){return!!(p&&p.cur&& !p.cur.ended&& !p.retired&&p.cur.queue&&p.cur.queue[0]);}



function mine(p,w){
var P=Pro(),L=TC.ProLeagues;
if(w.status!=='pending')return!!w.involved&& !w.left;
if(w.ret)return false;
if(w.px)return!!P._xr.activeContract(p,'domestic');
if(/^(dom1|dom2|fc)$/.test(w.id)&&L&&typeof L.busy==='function'&&L.busy(p,w))return false;
return!!P._pw.windowLikely(p,w);
}

function nameOf(p,w){
var n=String(Pro()._pw.windowName(p,w)||'').split(' · ')[0],nat=Pro()._pw.nationOf(p).name+' ';
if(/^(dom1|dom2|odc|school)$/.test(w.id)&&n.indexOf(nat)===0)n=n.slice(nat.length);
return n.replace(/^The /,'');
}

function monthOf(p,w){
var C=TC.ProCal,r=C?C.weekRange(w.id,p.cur.order===2?2:1):null,m=r?C.dateOf(r[0]).month:'';
return m?m.charAt(0)+m.slice(1).toLowerCase():'';
}
function stops(p,last,fx){
var c=comp(p,last.ck),ws=p.cur.windows,i,at= -1,next= -1,now=ws[p.cur.wi];
if(!c||c.type!=='league'||c.done)return null;
for(i=0;i<ws.length;i++){
if(!ws[i]||ws[i].comp!==last.ck)continue;
if(ws[i].id===last.window)at=i;
else if(at>=0&&next<0&&ws[i].status==='pending'&&arr(ws[i].rounds).length)next=i;
}
if(next<0||ws[at].left|| !mine(p,ws[next])|| !now||now.comp!==fx.comp)return null;
var m=monthOf(p,ws[next]);
return m?{kind:'stops',comp:last.ck,text:'The '+nameOf(p,ws[next])+' stops here for now. It carries on in '+m+', and the '+nameOf(p,now)+' is next.'}:null;
}
function back(p,fx){
var c=comp(p,fx.comp),w=p.cur.windows[p.cur.wi];
if(!c||c.type!=='league'||fx.ko|| !w||w.comp!==fx.comp|| !arr(c.schedule).length)return null;
if(!p.cur.played.some(function(x){return x&&x.ck===fx.comp&&x.window!==fx.window;}))return null;
var left=c.schedule.length-arr(c.played).filter(Boolean).length,pos=0;
arr(Pro().standings(p,fx.comp)).forEach(function(r,i){if(r.ref===fx.team)pos=i+1;});
if(left<1|| !pos)return null;
return{kind:'back',comp:fx.comp,text:'The '+nameOf(p,w)+' is back. Your side is '+ord(pos)+', with '+left+(left===1?' round':' rounds')+' left.'};
}
S.note=function(p){
if(!inLine(p))return null;
var pl=arr(p.cur.played),last=pl[pl.length-1],fx=p.cur.queue[0];
if(!last|| !last.ck||last.ck===fx.comp)return null;
return back(p,fx)||stops(p,last,fx);
};
S.line=function(p){
if(!inLine(p))return null;
var out=['Match '+(arr(p.cur.played).length+1)+' of the season.'];
if(p.age>0&& !Pro()._xr.retiringNow(p))out.push('You turn '+(p.age+1)+' when it ends.');
return out;
};
TC.ProSeason=S;
})(window.TC=window.TC||{});
