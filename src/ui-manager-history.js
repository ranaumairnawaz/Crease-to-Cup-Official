
















(function(TC){
'use strict';
var MUI=TC.ManagerUI,X=MUI&&MUI.kit;
if(!X)return;
var h=X.h,upper=X.upper,str=X.str,num=X.num,arr=X.arr,K=X.K,icon=X.icon,act=X.act,safe=X.safe,M=X.M,mgr=X.mgr,marks=X.marks,plural=X.plural;
function HX(){return TC.ManagerHistory||null;}
var KIND_WORD={club:'CLUB',domestic:'PROVINCE',franchise:'FRANCHISE',national:'NATION'};
var S={ui:{ref:null,tab:'history',side:'for'},hint:0};


function sidesOf(m){var H=HX();return H?safe(function(){return H.sides(m);},[]):[];}
function defaultRef(m){
var ps=X.postsOf(m),rank={club:0,domestic:1,franchise:2,national:3};
if(ps.length)return ps.slice().sort(function(a,b){return(rank[a.kind]||0)-(rank[b.kind]||0);})[0].ref;
var s=sidesOf(m)[0];
return s?s.ref:'nat:'+m.nation;
}
function pickSide(m){
var list=sidesOf(m),cur=S.ui.ref;
var group=function(x){return x.now?'YOURS NOW':x.managed?'YOURS BEFORE':x.home?'YOUR NATION':(KIND_WORD[x.kind]||'SIDES')+(x.kind==='club'?'S':x.kind==='national'?'S':x.kind==='franchise'?'S':'S');};
var kids=[],last=null;
list.forEach(function(x){
var g=group(x);
if(g!==last){kids.push(h('h4','mgh-opt-h',{text:g}));last=g;}
var on=x.ref===cur;
kids.push(K.tap('mgl-opt'+(on?' is-on':''),{'data-fid':'hs-'+String(x.ref).replace(/[^a-z0-9]/gi,'-'),'aria-pressed':on?'true':'false','aria-label':x.team},[
X.crestOf(x.ref,'mgl-badge'),h('span','mgl-opt-t',null,[h('b',null,{text:upper(x.team)}),h('small',null,{text:(KIND_WORD[x.kind]||'')+(x.boardN?' · '+x.boardN+' ON THE BOARD':'')})]),on?icon('check','mgl-opt-on'):null
],function(){X.closeSheet(true);S.ui.ref=x.ref;X.refresh();}));
});
X.sheet(h('div','mgl-sheet',null,[X.sheetTitle('THE SIDES','Every side of your world: yours first, then the ones you have met.'),h('div','mgl-opts',{'data-scroll':'mgh-opts'},kids)]),{label:'The sides',key:'mgh-pick',cls:'mgl-sheet-card'});
}
MUI.historyOpen=function(ref,tab){if(ref)S.ui.ref=ref;if(tab)S.ui.tab=tab;X.show('clubhistory',{ref:ref||null,tab:tab||null});};
MUI.define('clubhistory',function(d){
var m=mgr(),H=HX(),U=S.ui;
if(d.ref){U.ref=d.ref;d.ref=null;}
if(d.tab){U.tab=d.tab;d.tab=null;}
if(!m|| !H)return X.panel({title:'HISTORY',body:[K.empty('Something went wrong opening this screen. Go back and try again.','calendar')]});
if(!U.ref)U.ref=defaultRef(m);
var tabs=K.segmented([{id:'history',label:'HISTORY'},{id:'board',label:'HONOURS BOARD'}],U.tab,function(t){U.tab=t;X.refresh();},'History','pui-tabs mgh-tabs');
var t=X.teamOf(U.ref),kind={club:'club',dom:'domestic',tpl:'franchise',nat:'national'}[str(U.ref).split(':')[0]]||'';
var head=K.tap('mgl-pick mgh-side',{'data-fid':'hs-change','aria-label':(t.name||'')+'. Change the side'},[
X.crestOf(U.ref,'mgl-badge'),h('span','mgl-pick-t',null,[h('small',null,{text:KIND_WORD[kind]||'SIDE'}),h('b','mgl-pick-n',{text:upper(t.name||'')})]),
h('span','mgl-pick-go',null,[icon('next')])],function(){pickSide(m);});
var out=U.tab==='board'?boardBody(m,H,U):historyBody(m,H,U);
var all=[head].concat(out.kids),n=1+(out.nHead||0);
return X.panel({title:U.tab==='board'?'HONOURS BOARD':'HISTORY',cls:'mgh-panel panel--wide',sub:[tabs],cols:{a:all.slice(0,n),b:all.slice(n)},scrollKey:'mgh-'+U.tab+'-'+U.ref});
},'Club history');
function recText(r){return r?'W'+num(r.w,0)+' L'+num(r.l,0)+(num(r.d,0)?' D'+r.d:'')+(num(r.t,0)?' T'+r.t:''):'\u2013';}
function seasonsSpan(x){return x.from===x.to?'SEASON '+x.from:'SEASONS '+x.from+'-'+x.to;}
function historyBody(m,H,U){
var Hy=safe(function(){return H.history(m,U.ref);},null);
if(!Hy)return{kids:[K.empty('No history kept for this side yet. It starts with the next season.','calendar')]};
var kids=[],nS=arr(Hy.seasons).length;
kids.push(h('div','mg-sumstrip mg-sumstrip--3',null,[X.kv('TITLES',String(arr(Hy.trophies).length)),X.kv('SEASONS',String(nS)),
Hy.record?X.kv('RECORD',recText(Hy.record)):Hy.under?X.kv('UNDER YOU',recText(Hy.under)):X.kv('ON THE BOARD',String(num(Hy.board&&Hy.board.n,0)))]));
if(Hy.record&&Hy.under&&recText(Hy.record)!==recText(Hy.under))kids.push(h('p','mgh-under',null,[h('small',null,{text:'UNDER YOU '}),h('b','num',{text:recText(Hy.under)})]));
var nHead=kids.length;

kids.push(X.card('SEASON BY SEASON',nS?h('span','num',{text:String(nS)}):null,[nS?h('ol','mgh-seasons',null,Hy.seasons.slice(0,20).map(function(s){
return h('li','mgh-season',null,[h('b','mgh-season-n num',{text:'S'+s.season}),
h('span','mgh-season-t',null,arr(s.finishes).map(function(f){
return h('span','mgh-fin'+(f.champion?' is-champ':f.final?' is-final':''),null,[f.champion?icon('trophy','mgh-fin-ic'):null,h('small',null,{text:f.comp}),h('b',null,{text:f.text})]);
}).concat(s.coach?[h('small','mgh-coach',null,[h('span',null,{text:'COACH '}),X.nameEl('b',null,upper(s.coach.name)+(s.coach.you?' (YOU)':''))])]:[]))]);
})):X.note('The first season is still being played. The scorebook is open at page one.')]));
if(arr(Hy.trophies).length)kids.push(X.card('TROPHIES',h('span','num',{text:String(Hy.trophies.length)}),[h('ul','mgc-trophies',null,Hy.trophies.map(function(x){
return h('li',null,[icon('trophy'),h('span',null,[h('b',null,{text:upper(x.name||'')}),h('small',null,{text:'SEASON '+x.season})])]);
}))]));
if(arr(Hy.managers).length)kids.push(X.card('THE MANAGERS',null,[h('ol','mg-rows mgh-mgrs',null,Hy.managers.map(function(x){
return h('li','mgh-mgr'+(x.you?' is-you':''),null,[h('span','mg-prow-txt',null,[h('b','tc-fit mg-prow-n',null,X.nameEl('span',null,upper(x.name)+(x.you?' (YOU)':''))),h('small','mg-prow-m',{text:seasonsSpan(x)})]),
h('b','mgh-mgr-n num',{text:x.seasons+' '+plural(x.seasons,'SEASON')})]);
}))]));
var lead=function(title,rows,k,unit){
if(!arr(rows).length)return null;
var src={world:'ALL INTERNATIONALS','world-fc':'FIRST-CLASS','world-t10':'T10'}[Hy.leaders];
return X.card(title,src?h('small',null,{text:src}):null,[h('div','mgb-rows',null,rows.map(function(r){
return K.tap('mgb-row mgb-row--tot',{'data-fid':'hl-'+k+'-'+r.id,'aria-label':r.name+', '+r[k]+' '+unit},[
h('span','mgb-what',null,[h('b','tc-fit mgb-who',null,X.nameEl('span',null,upper(r.name))),r.retired?h('small','mgb-meta',{text:'RETIRED'}):null]),
h('b','mgb-fig mgb-fig--r num',{text:X.fmtInt(r[k])})],function(){X.playerCard(r.id);});
}))],'mgb-card');
};
kids.push(lead('MOST RUNS',Hy.bat,'runs','runs'));
kids.push(lead('MOST WICKETS',Hy.bowl,'wkts','wickets'));
var big=function(title,rows){
if(!arr(rows).length)return null;
return X.card(title,null,[h('div','mgb-rows',null,rows.map(function(r,i){
var kids2=[h('span','mgb-what',null,[h('b','mgb-fig',{text:marks(r.text)}),h('small','mgb-meta',{text:marks('V '+upper(r.oppShort||r.opp||'')+' · S'+r.season+(r.format?' · '+r.format:''))})])];
if(!r.match)return h('div','mgb-row is-static',null,kids2);
return K.tap('mgb-row',{'data-fid':'hb-'+i+'-'+r.match,'aria-label':r.text+' v '+(r.opp||'')+'. Open the match'},kids2.concat([icon('next','mgb-go')]),function(){openMatch(m,r.match);});
}))],'mgb-card');
};
kids.push(big('THE BIGGEST WINS',Hy.wins));
kids.push(big('THE HEAVIEST DEFEATS',Hy.losses));
kids.push(K.btn('btn-secondary btn-block mgh-to-board',[icon('trophy'),h('span',null,{text:'THE HONOURS BOARD · '+num(Hy.board&&Hy.board.n,0)})],function(){S.ui.tab='board';X.refresh();},{fid:'mgh-to-board'}));
return{nHead:nHead,kids:kids.filter(Boolean)};
}

function holdRow(cls,attrs,kids,match,m){
var el=h('button',cls,attrs,kids),t=0,fired=false;
el.type='button';
var clear=function(){clearTimeout(t);t=0;el.classList.remove('is-holding');};

var noHold=function(){var F=TC.UI&&TC.UI.fx;return!!(F&&typeof F.noHolds==='function'&&F.noHolds());};
el.addEventListener('pointerdown',function(){fired=false;clear();if(noHold())return;el.classList.add('is-holding');t=setTimeout(function(){t=0;fired=true;el.classList.remove('is-holding');X.sfx&&X.sfx('ui_tap');openMatch(m,match);},480);});
['pointerup','pointerleave','pointercancel'].forEach(function(ev){el.addEventListener(ev,clear);});
el.addEventListener('contextmenu',function(ev){ev.preventDefault();});
el.addEventListener('click',function(ev){
ev.stopPropagation();
if(fired){fired=false;return;}
if(!match){X.toast({text:'A world match: the line is all the scorers sent.'});return;}
if(noHold()){if(X.sfx)X.sfx('ui_tap');openMatch(m,match);return;}
if(Date.now()-S.hint>2500){S.hint=Date.now();X.toast({text:'Hold a line for its scorecard.'});}
});
return el;
}
function openMatch(m,id){
var B=M()&&M().book;
if(!B||typeof B.match!=='function'|| !id)return;
B.match(m,id).then(function(x){
if(!x){X.toast({text:'No record of that match.'});return;}
X.show('bookmatch',{x:x});
},function(){X.toast({text:'Couldn\u2019t open that match. Try again.'});});
}
function boardBody(m,H,U){
var B=safe(function(){return H.board(m,U.ref);},null);
if(!B)return{kids:[K.empty('Something went wrong opening this screen. Go back and try again.','trophy')]};
var side=U.side==='against'?'against':'for',G=B[side]||{hundreds:[],fives:[]};
var nFor=B['for'].hundreds.length+B['for'].fives.length+arr(B['for'].records).length,nAg=B.against.hundreds.length+B.against.fives.length+arr(B.against.records).length;
var chips=K.chipRow([{id:'for',label:'FOR · '+nFor},{id:'against',label:'VISITORS · '+nAg}],side,function(v){U.side=v;X.refresh();},'Board');
var line=function(r,i){

var parts=[(side==='for'?'V '+upper(r.oppShort||r.opp||''):'FOR '+upper(X.teamOf(r.ref).shortName||r.ref||'')),r.format,r.balls?r.balls+' BALLS':null].filter(Boolean),meta=[];
parts.forEach(function(p,j){meta.push(h('span','mgh-nw',{text:p+(j<parts.length-1?' ·':'')}));if(j<parts.length-1)meta.push(' ');});
var kids=[h('b','mgh-hb-s num',{text:'S'+r.season}),h('span','mgh-hb-who',null,[h('b','tc-fit mgh-hb-name',null,X.nameEl('span',null,upper(r.name))),
r.label?h('small','mgh-hb-lab',{text:marks(r.label)}):null,
h('small','mgh-hb-m',null,meta)]),
h('b','mgh-hb-fig num',{text:r.fig})];
return holdRow('mgh-hb-row'+(r.match?'':' is-world'),{'data-fid':'hb-'+side+'-'+r.kind+'-'+i,'aria-label':r.name+' '+r.fig+(r.match?'. Hold for the scorecard':'')},kids,r.match,m);
};
var section=function(title,rows){
return h('section','mgh-hb-sec',null,[h('h4','mgh-hb-h',{text:title}),rows.length?h('div','mgh-hb-rows',null,rows.map(line))
:h('p','mgh-hb-empty',{text:side==='for'?'No one yet.':'No visitor has managed it yet.'})]);
};

var ban=side==='for'&&typeof MUI.charterBanners==='function'?safe(function(){return MUI.charterBanners(m,U.ref);},null):null;
var board=h('div','mgh-hb',{style:{'--kit':(B.kit&&B.kit.shirt)||'#1E3563','--kit2':(B.kit&&B.kit.accent)||'#E2B23A'}},[
h('div','mgh-hb-top',null,[h('small',null,{text:side==='for'?'HONOURS':'VISITORS'}),h('b','mgh-hb-club',{text:upper(B.team)})]),

ban,arr(G.records).length?section('RECORDS',G.records):null,section('HUNDREDS',G.hundreds),section('FIVE WICKETS IN AN INNINGS',G.fives)
]);
return{nHead:1,kids:[chips,board,X.note('Every hundred and five-for in the side\'s matches: yours as they happen, and the world\'s for the sides you keep. Hold a line for its scorecard.','mg-note--quiet')]};
}


var CW=1080,CH=1350;
var VCOL={extend:'#C8F03C',keep:'#F4ECD8',warning:'#F5A524',sacked:'#D23446'};
function fontsReady(){
var F=document.fonts;
if(!F||typeof F.load!=='function')return Promise.resolve();
return Promise.all(['400 80px "Lilita One"','800 40px "Barlow Condensed"','700 40px "Barlow Condensed"','italic 600 34px "Barlow"','600 34px "Barlow"'].map(function(f){return F.load(f).catch(function(){return null;});})).then(function(){return null;},function(){return null;});
}
function svgImage(markup){
return new Promise(function(res){
if(!markup||markup.indexOf('<svg')<0){res(null);return;}
var s=markup.indexOf('xmlns=')<0?markup.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'):markup,img=new Image();
img.onload=function(){res(img);};img.onerror=function(){res(null);};
img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
});
}

function crestImage(st){
var C=TC.Crests,mk=null;
try{if(C&&typeof C.svg==='function')mk=C.svg(st.ref,{size:240});}catch(e){mk=null;}
if(typeof mk==='string'&&mk.indexOf('<svg')>=0)return svgImage(mk);
if(st.kind==='national'&&TC.Flags&&typeof TC.Flags.svg==='function'){try{return svgImage(TC.Flags.svg(st.nation||st.code,{w:360,h:240,border:false})).then(function(im){return im?{flag:im}:null;});}catch(e){}}

try{
var el=X.crestOf(st.ref,''),sv=el&&el.querySelector?el.querySelector('svg'):null;
if(sv&&sv.outerHTML)return svgImage(sv.outerHTML);
}catch(e2){}
return Promise.resolve(null);
}
function shield(ctx,x,y,w,kit,code){
var s=w/40;
ctx.save();ctx.translate(x,y);ctx.scale(s,s);
var p=new Path2D('M20 2.2L37.2 7v14.6c0 11-7.6 18.2-17.2 22.2C10.4 39.8 2.8 32.6 2.8 21.6V7z');
ctx.fillStyle=kit.shirt||'#1E3563';ctx.fill(p);ctx.lineWidth=2.6;ctx.strokeStyle='#0E1210';ctx.lineJoin='round';ctx.stroke(p);
ctx.fillStyle=kit.accent||'#E2B23A';ctx.fill(new Path2D('M4.6 17.6L35.4 10.2v5.4L4.6 23z'));
ctx.fillStyle='rgba(255,255,255,0.14)';ctx.fill(new Path2D('M20 5.4L34 9.3v2l-28 6.7V9.3z'));
ctx.fillStyle=inkOn(kit.shirt||'#1E3563');ctx.font='800 '+(String(code).length>3?10.5:12.5)+'px "Barlow Condensed", "Arial Narrow", sans-serif';ctx.textAlign='center';
ctx.fillText(String(code||'').slice(0,4),20,33.6,25);
ctx.restore();
}
function inkOn(hex){var c=String(hex||'#000').replace('#','');if(c.length===3)c=c.replace(/./g,'$&$&');var r=parseInt(c.slice(0,2),16),g=parseInt(c.slice(2,4),16),b=parseInt(c.slice(4,6),16);return(r*299+g*587+b*114)/1000>150?'#0E1210':'#F4ECD8';}
function fit(ctx,text,maxW,size,font){var s=size;ctx.font=font.replace('{s}',s);while(s>18&&ctx.measureText(text).width>maxW){s-=2;ctx.font=font.replace('{s}',s);}return s;}
function slab(ctx,x,y,text,color){
ctx.save();
ctx.font='800 30px "Barlow Condensed", "Arial Narrow", sans-serif';
var w=ctx.measureText(text).width+44;
ctx.translate(x,y);ctx.transform(1,0,-0.21,1,0,0);
ctx.fillStyle=color||'#B81E2A';ctx.fillRect(0,0,w,44);
ctx.fillStyle='rgba(0,0,0,0.25)';ctx.fillRect(0,40,w,4);
ctx.restore();
ctx.fillStyle='#F4ECD8';ctx.textBaseline='middle';ctx.textAlign='left';
ctx.font='800 30px "Barlow Condensed", "Arial Narrow", sans-serif';
ctx.fillText(text,x+18,y+23);
ctx.textBaseline='alphabetic';
}
function wrap(ctx,text,x,y,maxW,lh,maxLines){

var words=String(TC.Lang&&TC.Lang.on&&TC.Lang.on()?TC.Lang.t(text||''):text||'').split(/\s+/),line='',n=0;
for(var i=0;i<words.length;i++){
var t=line?line+' '+words[i]:words[i];
if(ctx.measureText(t).width>maxW&&line){ctx.fillText(line,x,y+n*lh);n++;line=words[i];if(n>=maxLines)return n;}
else line=t;
}
if(line&&n<maxLines){ctx.fillText(line,x,y+n*lh);n++;}
return n;
}

function render(st){
var cv=document.createElement('canvas');
cv.width=CW;cv.height=CH;
var ctx=typeof cv.getContext==='function'?cv.getContext('2d'):null,kit=st.kit||{};
if(!ctx||typeof Path2D==='undefined')return Promise.reject(new Error('no canvas'));
return fontsReady().then(function(){return crestImage(st);}).then(function(cimg){

var g=ctx.createLinearGradient(0,0,0,CH);g.addColorStop(0,'#14264A');g.addColorStop(1,'#0B1733');
ctx.fillStyle=g;ctx.fillRect(0,0,CW,CH);
ctx.strokeStyle='rgba(244,236,216,0.07)';ctx.lineWidth=3;
for(var yy=300;yy<CH;yy+=210){ctx.beginPath();ctx.moveTo(60,yy);ctx.lineTo(CW-60,yy);ctx.stroke();}
ctx.fillStyle=kit.shirt||'#1E3563';ctx.fillRect(0,0,30,CH);
ctx.fillStyle=kit.accent||'#E2B23A';ctx.fillRect(30,0,10,CH);
ctx.strokeStyle='#0E1210';ctx.lineWidth=10;ctx.strokeRect(5,5,CW-10,CH-10);

ctx.fillStyle='#CFC6B0';ctx.font='800 30px "Barlow Condensed", "Arial Narrow", sans-serif';ctx.textAlign='left';
ctx.fillText('MATCHDAY CRICKET · MANAGER CAREER',90,92);
ctx.fillStyle='#C8F03C';ctx.font='400 78px "Lilita One", "Arial Black", sans-serif';
ctx.fillText('SEASON '+st.season,90,180);
if(cimg&&cimg.flag){ctx.save();ctx.fillStyle='#0E1210';ctx.fillRect(CW-300,70,210,140);ctx.drawImage(cimg.flag,CW-294,76,198,128);ctx.restore();}
else if(cimg)ctx.drawImage(cimg,CW-290,50,200,230);
else shield(ctx,CW-290,50,200,kit,st.code||st.short);
ctx.fillStyle='#F4ECD8';
var ts=fit(ctx,upper(st.team),CW-180,74,'400 {s}px "Lilita One", "Arial Black", sans-serif');
ctx.fillText(upper(st.team),90,330);
ctx.fillStyle='#CFC6B0';ctx.font='800 32px "Barlow Condensed", "Arial Narrow", sans-serif';
ctx.fillText('COACH '+upper(st.coach||'')+' · W'+st.record.w+' L'+st.record.l+(st.record.d?' D'+st.record.d:'')+(st.record.t?' T'+st.record.t:''),90,330+Math.max(44,ts*0.7));

var fy=470;
slab(ctx,90,fy,st.finish.trophy?'THE TROPHY':'THE FINISH',st.finish.trophy?'#B8860B':'#B81E2A');
ctx.fillStyle=st.finish.trophy?'#F2C230':'#F4ECD8';
fit(ctx,st.finish.word,CW-180,96,'400 {s}px "Lilita One", "Arial Black", sans-serif');
ctx.fillText(st.finish.word,90,fy+140);
ctx.fillStyle='#CFC6B0';ctx.font='800 32px "Barlow Condensed", "Arial Narrow", sans-serif';
wrap(ctx,st.finish.line+(st.trophies.length>1?' · AND '+(st.trophies.length-1)+' MORE':''),90,fy+190,CW-180,38,2);

var py=750;
slab(ctx,90,py,'PLAYER OF THE SEASON');
if(st.best){
ctx.fillStyle='#F4ECD8';fit(ctx,upper(st.best.name),620,60,'400 {s}px "Lilita One", "Arial Black", sans-serif');
ctx.fillText(upper(st.best.name),90,py+112);
ctx.fillStyle='#C8F03C';ctx.font='400 76px "Lilita One", "Arial Black", sans-serif';ctx.textAlign='right';
ctx.fillText(st.best.fig,CW-150,py+116);
ctx.font='800 28px "Barlow Condensed", "Arial Narrow", sans-serif';ctx.fillText(st.best.unit,CW-150,py+150);
ctx.textAlign='left';ctx.fillStyle='#CFC6B0';ctx.font='700 30px "Barlow Condensed", "Arial Narrow", sans-serif';
ctx.fillText(st.best.line,90,py+156,CW-380);
}else{ctx.fillStyle='#CFC6B0';ctx.font='italic 600 34px "Barlow", "Arial Narrow", sans-serif';ctx.fillText('No one stood out.',90,py+110);}

var my=960;
slab(ctx,90,my,st.moment?st.moment.kicker:'THE BIG MOMENT','#1E3563');
ctx.fillStyle='#F4ECD8';
if(st.moment){fit(ctx,st.moment.text,CW-180,52,'400 {s}px "Lilita One", "Arial Black", sans-serif');ctx.fillText(st.moment.text,90,my+104);}
else{ctx.fillStyle='#CFC6B0';ctx.font='italic 600 34px "Barlow", "Arial Narrow", sans-serif';ctx.fillText('A quiet one. The scorer brought a book.',90,my+100);}

var by=1120;
slab(ctx,90,by,'THE BOARD');
ctx.fillStyle=VCOL[st.verdict.id]||'#F4ECD8';ctx.font='400 54px "Lilita One", "Arial Black", sans-serif';
ctx.fillText(st.verdict.word,90,by+104);
ctx.fillStyle='#F4ECD8';ctx.font='italic 600 30px "Barlow", "Arial Narrow", sans-serif';
var vx=90+ctx.measureText(' ').width;
ctx.font='400 54px "Lilita One", "Arial Black", sans-serif';
vx=90+ctx.measureText(st.verdict.word+'  ').width;
ctx.font='italic 600 30px "Barlow", "Arial Narrow", sans-serif';
wrap(ctx,st.verdict.line,vx,by+78,CW-vx-90,34,3);
return cv;
});
}
function shareText(st){
var bits=['Season '+st.season+', '+st.team+': '+(st.finish.raw||st.finish.word.toLowerCase())+'.'];
if(st.best)bits.push('Player of the season: '+st.best.name+', '+st.best.fig+' '+st.best.unit.toLowerCase()+'.');
if(st.moment)bits.push((st.moment.raw||st.moment.text)+'.');
bits.push('The board: '+st.verdict.word.toLowerCase()+'. #CreaseToCap');
var S=TC.Share,t=bits.join(' ');
return S&&typeof S.withLink==='function'?S.withLink(t,'season'):t;
}
function share(st,cv){
var Sh=TC.Share,text=shareText(st),words=function(){var SU=TC.ProStoriesUI;if(SU&&typeof SU.share==='function')SU.share(text);else if(Sh&&Sh.message)Sh.message(text,'Matchday Cricket');};
if(!Sh||typeof Sh.file!=='function'|| !cv||typeof cv.toBlob!=='function'){words();return;}
try{
cv.toBlob(function(blob){
if(!blob){words();return;}
Sh.file(blob,'tonk-season-'+st.season+'.png','image/png',text).then(function(how){
if(how==='downloaded')X.toast({title:'SAVED',text:'The card is in your downloads.'});
else if(how==='failed')words();
},function(){words();});
},'image/png');
}catch(e){words();}
}
MUI.define('story',function(d){
var m=mgr(),H=HX(),st=m&&H?safe(function(){return H.story(m);},null):null;
if(!st)return X.panel({title:'THE SEASON\'S CARD',body:[K.empty('The season is not over yet. The card comes with the review.','calendar')]});
var img=h('img','mgh-story-img',{alt:'Season '+st.season+', '+st.team+': '+st.finish.word+'. Player of the season: '+(st.best?st.best.name:'nobody')+'. The board: '+st.verdict.word+'.'});
var holder=h('div','mgh-story',null,[img]),cvRef={cv:null};
render(st).then(function(cv){cvRef.cv=cv;try{img.src=cv.toDataURL('image/png');holder.classList.add('is-in');}catch(e){}},function(){});
var body=[holder,X.note('One card for the whole season. Share it, or keep it for the dressing room wall.','mg-note--quiet')];
var foot=[X.primary(K.btn('btn-primary btn-block',[icon('share'),h('span',null,{text:'SHARE'})],function(){share(st,cvRef.cv);},{fid:'story-share'}))];
return X.panel({title:'THE SEASON\'S CARD',cls:'mgh-panel mgh-panel--story',body:body,foot:foot,scrollKey:'story'});
},'The season\'s card');

MUI.storyCardRow=function(m){
var H=HX(),st=m&&H?safe(function(){return H.story(m);},null):null;
if(!st)return null;
return X.card('THE SEASON IN ONE CARD',null,[
h('div','mgh-sc',null,[X.crestOf(st.ref,'mgl-badge'),h('span','mgh-sc-t',null,[h('b',null,{text:st.finish.word}),
h('small',null,{text:marks(upper(st.team)+(st.best?' · '+upper(st.best.short||st.best.name)+' '+st.best.fig+' '+st.best.unit:''))})])]),
h('div','mgh-sc-acts',null,[K.btn('btn-secondary btn-sm',[icon('share'),h('span',null,{text:'THE CARD'})],function(){X.show('story',{});},{fid:'rev-story'})])
],'mgh-card--sc');
};


function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
function qa(state){
var F=TC.ManagerFlow;
if(!F||typeof F._qa!=='function')return Promise.resolve('SKIP: no manager flow');
var pre=state==='story'||state==='review-story'?F._qa('review'):F._qa('hub');
return pre.then(function(r){
if(/^SKIP/.test(String(r)))return r;
var m=mgr();
if(!m)return'SKIP: no career';

if(state==='history'||state==='history-board'||state==='history-nation'||state==='history-pick'){
if(!(m.hx&&m.hx.h&&m.hx.h.length>=3)){
for(var i=0;i<10&& !(m.hx&&m.hx.h&&m.hx.h.length>=3);i++){var s0=M().summary(m);if(!s0.next||s0.seasonOver||s0.next.kind==='auction')break;try{M().simMatch(m,{auction:'auto'});}catch(e){break;}}
act('save');
}
S.ui.side='for';
if(state==='history-nation')MUI.historyOpen('nat:'+m.nation,'history');
else MUI.historyOpen(defaultRef(m),state==='history-board'?'board':'history');
if(state==='history-pick')return wait(300).then(function(){var b=document.querySelector('[data-fid="hs-change"]');if(b)b.click();return wait(400);}).then(function(){return'the sides sheet';});
return wait(400).then(function(){return'history '+state;});
}

var calm=function(){return wait(1800).then(function(){MUI.stage.clear();return wait(200);}).then(function(){MUI.stage.clear();});};
if(state==='story')return calm().then(function(){X.show('story',{});return wait(1600);}).then(function(){return document.querySelector('.mgh-story.is-in')?'the season\'s card':'ERROR: the card did not draw';});
if(state==='review-story')return calm().then(function(){var c=document.querySelector('.mgh-card--sc');if(!c)return'ERROR: no card on the review';c.scrollIntoView({block:'center'});return wait(300).then(function(){return'the review\'s card';});});
return'SKIP: unknown state '+state;
});
}
TC.ManagerHistoryUI={render:render,share:share,shareText:shareText,open:MUI.historyOpen,_qa:qa,_state:S};
})(window.TC=window.TC||{});
