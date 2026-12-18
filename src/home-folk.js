


























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var F=TC.HomeFolk={};

var SKINS=[['porcelain','#F3D7C2'],['fair','#F1C9A5'],['tan','#E0AC80'],['olive','#C68A5E'],['brown','#8D5A3B'],['deep','#5C3A26']];
var HAIR={dark:'#3B2A1E',black:'#1A1A1A',ginger:'#B5532A',blond:'#D8B26A',grey:'#9C9C9C',mid:'#5A3A22'};
var BROW={'#3B2A1E':'#2A1C12','#1A1A1A':'#121212'};
var SA={IND:1,PAK:1,BAN:1,SRI:1};
F.SKINS=SKINS;
F.SA=SA;

function hash(s){s=String(s);var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function clone(o){return o===undefined||o===null?o:JSON.parse(JSON.stringify(o));}
function rngOf(seed){var s=(seed>>>0)||1;return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function PD(){return TC.ProData||null;}
F.southAsian=function(code){return!!SA[code];};
F.nation=function(code){var P=PD();try{return code&&P&&typeof P.nation==='function'?P.nation(code):null;}catch(e){return null;}};

F.region=function(){
var R=TC.Region;
try{
if(R&&typeof R.nation==='function')return R.nation()||null;
if(R&&typeof R.code==='function')return R.code()||null;
if(R&&typeof R.nation==='string')return R.nation||null;
}catch(e){}
return null;
};


function rgb(hex){var n=parseInt(String(hex).replace('#',''),16);return[(n>>16)&255,(n>>8)&255,n&255];}

F.skinIndex=function(hex){
if(typeof hex!=='string'|| !/^#?[0-9a-f]{6}$/i.test(hex))return-1;
var c=rgb(hex),best= -1,bd=1e9;
for(var i=0;i<SKINS.length;i++){var s=rgb(SKINS[i][1]),d=(c[0]-s[0])*(c[0]-s[0])+(c[1]-s[1])*(c[1]-s[1])+(c[2]-s[2])*(c[2]-s[2]);if(d<bd){bd=d;best=i;}}
return best;
};

F.near=function(hex,key){
var i=F.skinIndex(hex);
if(i<0)return null;
var r=hash('folk:'+key)%10,j=r<6?i:r<8?i-1:i+1;
return SKINS[Math.max(0,Math.min(SKINS.length-1,j))][1];
};

F.fromNation=function(code,key){
var n=F.nation(code),w=n&&n.skin,tot=0,k,i;
if(!w)return null;
for(i=0;i<SKINS.length;i++)tot+= +w[SKINS[i][0]]||0;
if(!(tot>0))return null;
var x=(hash('folk:n:'+key)%100000)/100000*tot;
for(i=0;i<SKINS.length;i++){k= +w[SKINS[i][0]]||0;if(x<k)return SKINS[i][1];x-=k;}
return SKINS[SKINS.length-1][1];
};

F.skinOf=function(o,key){
var lk=o&&o.look;
var h=lk&&lk.skin?F.near(lk.skin,key):null;
return h||(o&&o.nation?F.fromNation(o.nation,key):null);
};

F.recolor=function(look,hex,key){
var lk=clone(look||{});
if(!hex)return lk;
lk.skin=hex;
var i=F.skinIndex(hex),hc=String(lk.hairColor||'').toUpperCase();
if(i>=3&&(hc===HAIR.blond||hc===HAIR.ginger||hc===HAIR.mid)){
lk.hairColor=hash('folk:h:'+key)%5?HAIR.black:HAIR.dark;
lk.browColor=BROW[lk.hairColor];
}
return lk;
};

F.paint=function(players,o,key){
if(!players|| !o)return players;
return players.map(function(p,i){
if(!p|| !p.look)return p;
var q={},k;
for(k in p)if(Object.prototype.hasOwnProperty.call(p,k))q[k]=p[k];
var kk=key+':'+i+':'+(p.name||'');
q.look=F.recolor(p.look,F.skinOf(o,kk),kk);
return q;
});
};



var KIDS={m:['Rohan','Aman','Kabir','Ishaan','Zaid','Ayaan','Sahil','Kunal','Hamza','Bilal','Dev','Neel','Faizan','Pranav',
'Aditya','Varun','Yash','Parth','Omar','Tanmay','Arnav','Danish'],
f:['Riya','Zara','Tanvi','Meera','Anaya','Isha','Noor','Sana','Aisha','Pari','Simran','Kiran']};
F.KIDS=KIDS;

F.laneNames=function(n,seed,nation,girls,avoid){
var P=PD(),N=F.nation(nation),pool=N&&P&&P.NAMES?P.NAMES[N.names]:null,wpool=N&&P&&P.NAMES_W?P.NAMES_W[N.names]:null;
var m=pool&&pool.first&&pool.first.length>=12?pool.first:KIDS.m,f=wpool&&wpool.first&&wpool.first.length>=6?wpool.first:KIDS.f;
var r=rngOf(seed),used={},out=[],k;
if(avoid)for(k in avoid)if(Object.prototype.hasOwnProperty.call(avoid,k))used[k]=1;
for(var i=0;i<n;i++){
var list=girls&&girls[i]?f:m,nm=null;
for(var t=0;t<40&&(!nm||used[nm]);t++)nm=list[Math.floor(r()*list.length)];
used[nm]=1;
out.push(nm);
}
return out;
};

F.kidLook=function(key,nation,girl,base){
var hp=TC.Pro&&TC.Pro._u19h,N=F.nation(nation),U=TC.Util,lk=null;
if(hp&&typeof hp.genLook==='function'&&U&&U.makeRng&&N&&N.skin){
try{lk=hp.genLook(U.makeRng(hash('folk:kid:'+key)||1),N.skin,12,!!girl);}catch(e){lk=null;}
}
if(!lk){
lk=F.recolor(base||{},F.fromNation(nation,key),key);
if(String(lk.hairColor||'').toUpperCase()===HAIR.grey){lk.hairColor=HAIR.black;lk.browColor=BROW[HAIR.black];}
if(lk.hair==='bald')lk.hair='buzz';
}

var hc=String(lk.hairColor||'').toUpperCase();
if(SA[nation]&&(hc===HAIR.blond||hc===HAIR.ginger||hc===HAIR.grey)){lk.hairColor=hash('folk:kh:'+key)%5?HAIR.black:HAIR.dark;lk.browColor=BROW[lk.hairColor];}
lk.facialHair='none';
if(lk.glasses==='shades')lk.glasses='none';
lk.height=Math.max(0.94,Math.min(1.0,typeof lk.height==='number'?lk.height:0.96));
lk.age=12;
return lk;
};




F.lane=function(players,o){
if(!players|| !players.length)return players;
o=o||{};
var nat=o.nation||'IND',seed=(o.seed>>>0)^hash('lane:'+(o.side||'')),skip=o.skip||0;
var girls=players.map(function(p){return!!(p&&p.g==='f');});
var names=F.laneNames(players.length,seed,o.pool?nat:null,girls,o.avoid);
if(o.avoid)names.forEach(function(nm){o.avoid[nm]=1;});
return players.map(function(p,i){
if(!p||i<skip)return p;
var q={},k;
for(k in p)if(Object.prototype.hasOwnProperty.call(p,k))q[k]=p[k];
q.name=names[i];q.short=String(names[i]).toUpperCase();
q.look=F.kidLook(nat+':'+seed+':'+i,nat,girls[i],p.look);
return q;
});
};



var SIBS={
IND:{m:['Rohan','Kabir','Aryan','Ishaan','Dev','Neel'],f:['Anika','Diya','Isha','Meera','Tara','Riya']},
PAK:{m:['Hamza','Zain','Ayaan','Saad','Rayan','Bilal'],f:['Zara','Hira','Aleena','Noor','Maham','Iqra']},
BAN:{m:['Rafi','Tanvir','Arif','Nayeem','Fahim','Sami'],f:['Nusrat','Tania','Mim','Riya','Sadia','Ishrat']},
SRI:{m:['Kasun','Nimal','Dilan','Sahan','Ravi','Chamod'],f:['Nethmi','Sanduni','Dilini','Hiruni','Kavya','Tharushi']}
};
F.SIBS=SIBS;
F.sibs=function(code){return SIBS[code]||null;};

var HEIR={IND:{m:'Aarav',f:'Anaya'},PAK:{m:'Ayaan',f:'Zara'},BAN:{m:'Rafi',f:'Mim'},SRI:{m:'Sahan',f:'Nethmi'}};
F.HEIR=HEIR;
F.HEIR_FROM=Date.UTC(2026,10,27);
F.heirName=function(p){
if(!p)return null;
if(typeof p._kn==='string'&&p._kn)return p._kn;
var e=HEIR[p.nation];
if(!e|| !(typeof p.createdAt==='number'&&p.createdAt>=F.HEIR_FROM))return null;
return p.g==='f'?e.f:e.m;
};


var HOSTS={
IND:{m:{name:'Vicky Lamba',nick:'Lofty'},f:{name:'Pinky Lamba',nick:'Pinky'}},
PAK:{m:{name:'Faraz Lamba',nick:'Lofty'},f:{name:'Hina Lamba',nick:'Hina'}},
BAN:{m:{name:'Rony Lomba',nick:'Lofty'},f:{name:'Mitu Lomba',nick:'Mitu'}},
SRI:{m:{name:'Nuwan Udugama',nick:'Lofty'},f:{name:'Dilu Udugama',nick:'Dilu'}}
};
F.HOSTS=HOSTS;
F.host=function(code,g){var e=HOSTS[code];return e?e[g==='f'?'f':'m']:null;};


try{
var L=TC.Lang;
if(L&&typeof L.alias==='function')for(var c in HEIR)if(Object.prototype.hasOwnProperty.call(HEIR,c)){L.alias(HEIR[c].m,'Alfie');L.alias(HEIR[c].f,'Millie');}
}catch(eL){}
})(typeof window!=='undefined'?window:globalThis);
