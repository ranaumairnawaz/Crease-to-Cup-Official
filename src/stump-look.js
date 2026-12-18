






















(function(root){
'use strict';
var TC=root.TC=root.TC||{};


function dims(){
var P=TC.Config&&TC.Config.PITCH||{};
var H=P.STUMP_HEIGHT||0.711,R=(P.STUMP_RADIUS||0.019)*1.2;

var body=0.47+0.035+0.05+0.035+(H-0.47-0.07-0.014);
return{H:H,HL:H/2,R:R,SPIKE:0.09,BODY:body,CAP:0.014,TOT:body+0.014,BANDS:[[0.47,0.505],[0.555,0.59]]};
}



var CREAM='#F1E6CC',NAVY='#14264A',RED='#B81E2A',SPIKE='#CDBE98';
var SPECS={
classic:{body:CREAM,bands:[NAVY,RED],bail:CREAM,bailBand:CREAM,lit:true},
navy:{body:'#1C2F5E',bands:[CREAM,CREAM],bail:'#1C2F5E',bailBand:CREAM,lit:true},
lime:{body:'#B6E330',bands:[NAVY,NAVY],bail:'#B6E330',bailBand:NAVY,lit:true},
scarlet:{body:'#C61F2B',bands:[CREAM,NAVY],bail:'#C61F2B',bailBand:CREAM,lit:true},
hoops:{hoops:['#C61F2B',CREAM],hoop:0.0625,bail:'#C61F2B',bailBand:CREAM,lit:true},
walnut:{grain:['#4A2B17','#5C3720','#3B2011','#53311B','#432714','#62402A'],bands:['#C9A14A','#C9A14A'],bail:'#4A2B17',bailBand:'#C9A14A',lit:true},
neon:{body:'#FF5BC9',bands:['#FFE6F7','#FFE6F7'],bail:'#FF5BC9',bailBand:'#FFE6F7',lit:false,bright:1.18,glow:{c:'#FF3AB4',k:0.6},anim:'hum'},
laser:{body:'#5EEBFF',bands:['#FFFFFF','#FFFFFF'],bail:'#5EEBFF',bailBand:'#FFFFFF',lit:false,bright:1.12,glow:{c:'#22D3FF',k:0.62},anim:'pulse'},
flame:{ramp:['#5E0B05','#B8280A','#F2601A','#FFB02E','#FFE07A'],bail:'#FFC23A',bailBand:'#F2601A',lit:false,bright:1.2,glow:{c:'#FF6414',k:0.6},anim:'flame'},


dayone:{body:CREAM,bands:[NAVY,'#B4E02A'],extra:[[0.700,0.712,'#B4E02A']],bail:CREAM,bailBand:'#B4E02A',lit:true},

sky:{body:'#6EC3EE',bands:['#F4F2EC','#F4F2EC'],bail:'#6EC3EE',bailBand:'#F4F2EC',lit:true},
candy:{spiral:['#D7263D','#F7F4EE'],bail:'#F7F4EE',bailBand:'#D7263D',lit:true},
violet:{body:'#B57BFF',bands:['#F1E6FF','#F1E6FF'],bail:'#B57BFF',bailBand:'#F1E6FF',lit:false,bright:1.15,glow:{c:'#9B4DFF',k:0.6},anim:'hum'},
aurora:{ramp:['#1FD08A','#22C7B8','#2E9BE0','#7A4FD0','#B04FD0'],bail:'#7A4FD0',bailBand:'#1FD08A',lit:false,bright:1.12,glow:{c:'#3FE0B0',k:0.5},anim:'pulse'},
gold:{body:'#D8A83C',bands:['#8A6114','#8A6114'],cap:'#FFE7A0',bail:'#E2B54A',bailBand:'#8A6114',lit:true,emi:'#3C2A06',glow:{c:'#FFCF5A',k:0.32},anim:'glint'},



stumps_e_tons25:{ramp:['#7E8892','#B8C0C8','#E6EAEE','#B8C0C8','#8E98A2'],bands:['#1C2F5E','#1C2F5E'],cap:'#1C2F5E',bail:'#D9DEE4',bailBand:'#1C2F5E',lit:true,emi:'#14181C'},
stumps_e_150:{hoops:['#6EC3EE','#F4F2EC'],hoop:0.07,bail:'#6EC3EE',bailBand:'#F4F2EC',lit:true},
stumps_e_power:{spiral:['#C61F2B','#17191D'],bail:'#C61F2B',bailBand:'#17191D',lit:true},
stumps_e_1000:{body:'#1F5A36',bands:[CREAM,CREAM],extra:[[0.62,0.66,'#B6E330']],bail:'#1F5A36',bailBand:'#B6E330',lit:true},
stumps_e_fivefor:{body:'#F4F2EC',extra:[[0.08,0.1,RED],[0.18,0.2,RED],[0.28,0.3,RED],[0.38,0.4,RED],[0.48,0.5,RED]],bail:'#F4F2EC',bailBand:RED,lit:true},
stumps_e_100w:{body:'#7A1F2B',bands:['#C9CFD6','#C9CFD6'],bail:'#7A1F2B',bailBand:'#C9CFD6',lit:true},
stumps_e_hattrick:{body:'#F4F2EC',extra:[[0.2,0.26,RED],[0.32,0.38,RED],[0.44,0.5,RED]],bail:RED,bailBand:'#F4F2EC',lit:true},
stumps_e_bowled3:{vstripes:[CREAM,NAVY],bail:CREAM,bailBand:NAVY,lit:true},
stumps_e_catches:{hoops:['#F07A1E','#F4F2EC'],hoop:0.09,bail:'#F07A1E',bailBand:'#F4F2EC',lit:true},
stumps_e_direct:{ramp:['#2B4A6E','#5A82B0','#A9C4E2','#5A82B0','#2B4A6E'],bands:['#E6EAEE','#E6EAEE'],bail:'#E6F2FF',bailBand:'#5A82B0',lit:true,emi:'#0A1420'},
stumps_e_pots:{vstripes:['#1C2F5E','#C9CFD6'],bail:'#1C2F5E',bailBand:'#C9CFD6',lit:true},
stumps_e_rival:{halves:['#C61F2B','#1E4FC2'],bail:'#C61F2B',bailBand:'#1E4FC2',lit:true},
stumps_e_rivallost:{body:'#9A9C9E',bands:['#2A2C2E','#9A9C9E'],bail:'#8A8C8E',bailBand:'#2A2C2E',lit:true},
stumps_e_mgr100:{ramp:['#7A4A24','#B87A47','#E3AE7C','#B87A47','#8A5730'],bands:['#5A3518','#5A3518'],bail:'#C98A55',bailBand:'#5A3518',lit:true,emi:'#140A04'},
stumps_e_title:{ramp:['#9AA3AD','#D9DEE4','#F4F6F8'],bands:['#6EC3EE','#6EC3EE'],extra:[[0.2,0.25,'#6EC3EE'],[0.3,0.35,'#6EC3EE']],bail:'#D9DEE4',bailBand:'#6EC3EE',lit:true},
stumps_e_promo:{spiral:['#2E8A3E','#F4F2EC'],bail:'#2E8A3E',bailBand:'#F4F2EC',lit:true},
stumps_e_academy:{vstripes:['#2E8A3E',CREAM],bail:'#2E8A3E',bailBand:CREAM,lit:true},
stumps_e_stars:{checks:['#17191D','#F4F2EC'],bail:'#F4F2EC',bailBand:'#17191D',lit:true},
stumps_e_cup:{body:'#1E4FC2',extra:[[0.22,0.26,'#F4F2EC'],[0.34,0.38,'#F4F2EC'],[0.46,0.5,'#F4F2EC']],bail:'#1E4FC2',bailBand:'#F4F2EC',lit:true},
stumps_e_long6:{body:'#B6F23C',bands:['#F4FFE0','#F4FFE0'],bail:'#B6F23C',bailBand:'#F4FFE0',lit:false,bright:1.12,glow:{c:'#9BEA2A',k:0.55},anim:'pulse'},
stumps_e_pnp:{ramp:['#E2452C','#FF9A2E','#FFD23A','#5FC24A','#2E9BE0','#7A4FD0'],bail:'#FFD23A',bailBand:'#2E9BE0',lit:true},
stumps_cheater:{hoops:['#16181C','#F4F2EC'],hoop:0.045,bail:'#16181C',bailBand:'#F4F2EC',lit:true},
stumps_e_duck:{body:'#FFD12E',cap:'#F7891E',extra:[[0.64,0.7,'#F7891E']],bail:'#FFD12E',bailBand:'#F7891E',lit:true},
stumps_e_hitwkt:{body:CREAM,crack:'#2A1E14',bands:[NAVY,RED],bail:CREAM,bailBand:'#2A1E14',lit:true},

stumps_e_carry:{body:CREAM,extra:[[0,0.24,'#1C2F5E']],bail:CREAM,bailBand:'#1C2F5E',lit:true},
stumps_e_streak7:{body:CREAM,extra:[[0.1,0.118,'#F07A1E'],[0.18,0.198,'#F07A1E'],[0.26,0.278,'#F07A1E'],[0.34,0.358,'#F07A1E'],[0.42,0.438,'#F07A1E'],[0.5,0.518,'#F07A1E'],[0.58,0.598,'#F07A1E']],bail:CREAM,bailBand:'#F07A1E',lit:true},
stumps_e_100m:{zigzag:['#6EC3EE','#1C2F5E'],bail:'#6EC3EE',bailBand:'#1C2F5E',lit:true},

stumps_c_eleven:{body:CREAM,extra:[[0.06,0.1,NAVY],[0.13,0.17,NAVY]],bail:CREAM,bailBand:NAVY,lit:true},
stumps_c_recall:{ramp:['#8A8C8E','#9A8686','#B85A5A','#C9343A','#C61F2B'],bail:'#C61F2B',bailBand:'#8A8C8E',lit:true},
stumps_c_province:{vstripes:['#1F5A36','#E4DCC3'],bail:'#1F5A36',bailBand:'#E4DCC3',lit:true},
stumps_c_late:{ramp:['#2B2350','#5A3A78','#A04A6A','#D9704A','#F2B25A'],bail:'#F2B25A',bailBand:'#2B2350',lit:true},




home_bricks:{prop:'bricks',body:'#A4472F',alt:'#8E3B26',mortar:'#B9B2A4',bail:'#A4472F',bailBand:'#8E3B26',lit:true,chips:['#A4472F','#8E3B26','#B9B2A4']},
home_crate:{prop:'crate',body:'#2F6FC0',alt:'#1E4A86',bail:'#2F6FC0',bailBand:'#1E4A86',lit:true,d:0.28},
home_crateR:{prop:'crate',body:'#C8343A',alt:'#8A1F26',bail:'#C8343A',bailBand:'#8A1F26',lit:true,d:0.28},
home_box:{prop:'box',body:'#B98A55',alt:'#D9C49A',mark:'#2A2C30',bail:'#B98A55',bailBand:'#A27646',lit:true,d:0.22},
home_bin:{prop:'bin',body:'#2E6B3A',alt:'#1F4A28',bail:'#245A2F',bailBand:'#245A2F',lit:true,d:0.34},
home_bucket:{prop:'bucket',body:'#B9BEC4',alt:'#8C9298',bail:'#9AA0A6',bailBand:'#9AA0A6',lit:true,d:0.26}
};

function rgb(hex){var n=parseInt(String(hex).slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];}
function mix(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
function spec(id){return SPECS[id]||SPECS.classic;}

function colAt(id,t,a){
var S=spec(id),D=dims(),y=t*D.TOT,i;
if(S.cap&&y>D.BODY)return rgb(S.cap);
if(S.bands)for(i=0;i<D.BANDS.length;i++)if(y>=D.BANDS[i][0]&&y<D.BANDS[i][1])return rgb(S.bands[i]);
if(S.extra)for(i=0;i<S.extra.length;i++)if(y>=S.extra[i][0]&&y<S.extra[i][1])return rgb(S.extra[i][2]);
if(S.hoops)return rgb(S.hoops[Math.floor(y/S.hoop)%2]);

var aa=((a%1)+1)%1;
if(S.vstripes)return rgb(S.vstripes[Math.floor(aa*6)%2]);
if(S.spiral)return rgb(S.spiral[Math.floor(y/0.06+aa*2)%2]);
if(S.checks)return rgb(S.checks[(Math.floor(y/0.06)+Math.floor(aa*6))%2]);
if(S.halves)return rgb(S.halves[aa<0.5?0:1]);
if(S.zigzag)return rgb(S.zigzag[Math.floor(y/0.07+Math.abs(((aa*8)%2)-1)*0.6)%2]);
if(S.crack&&Math.abs(aa-0.5-0.035*Math.sin(y*70))<0.045&&y>0.06&&y<0.6)return rgb(S.crack);
if(S.grain){

var col=Math.floor(((a%1)+1)%1*12),g=S.grain[(col*7+Math.floor(y*9+(col%3)))%S.grain.length];
return rgb(g);
}
if(S.ramp){
var x=Math.max(0,Math.min(0.9999,t))*(S.ramp.length-1),k=Math.floor(x);
return mix(rgb(S.ramp[k]),rgb(S.ramp[k+1]),x-k);
}
return rgb(S.body);
}

function bailCol(id,part){var S=spec(id);return rgb(part==='collar'?S.bailBand:S.bail);}

function rings(id){
var S=spec(id),D=dims(),out=[0,D.BODY],i;
if(S.bands)D.BANDS.forEach(function(b){out.push(b[0],b[1]);});
if(S.extra)S.extra.forEach(function(b){if(b[1]<=D.BODY)out.push(b[0],b[1]);});
if(S.hoops)for(i=S.hoop;i<D.BODY;i+=S.hoop)out.push(i);
if(S.grain)for(i=0;i<9;i++)out.push(D.BODY*i/9);
if(S.ramp)for(i=1;i<14;i++)out.push(D.BODY*i/14);
if(S.spiral||S.checks||S.crack||S.zigzag)for(i=0.02;i<D.BODY;i+=0.02)out.push(i);
out.sort(function(x,y){return x-y;});
return out.filter(function(v,j){return j===0||v-out[j-1]>1e-5;});
}
function equippedId(){var C=TC.Coins;try{return C&&typeof C.equipped==='function'?C.equipped():'classic';}catch(e){return'classic';}}


function T(){return root.THREE||null;}
function lin(c,k){var TH=T(),col=new TH.Color(c[0]/255,c[1]/255,c[2]/255).convertSRGBToLinear();k=k||1;return[col.r*k,col.g*k,col.b*k];}


function tube(P,N,C,y0,y1,r0,r1,seg,fn,axis,capTop,capCol){
var sl=(r0-r1)/(y1-y0||1),i;
function put(x,y,z,nx,ny,nz,c){
if(axis==='x'){P.push(y,-x,z);N.push(ny,-nx,nz);}else{P.push(x,y,z);N.push(nx,ny,nz);}
C.push(c[0],c[1],c[2]);
}
for(i=0;i<seg;i++){
var a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2,s0=Math.sin(a0),c0=Math.cos(a0),s1=Math.sin(a1),c1=Math.cos(a1);
var col=fn((i+0.5)/seg);
var nl0=Math.sqrt(1+sl*sl);

put(r0*s0,y0,r0*c0,s0/nl0,sl/nl0,c0/nl0,col);put(r0*s1,y0,r0*c1,s1/nl0,sl/nl0,c1/nl0,col);put(r1*s1,y1,r1*c1,s1/nl0,sl/nl0,c1/nl0,col);
if(r1>0){put(r0*s0,y0,r0*c0,s0/nl0,sl/nl0,c0/nl0,col);put(r1*s1,y1,r1*c1,s1/nl0,sl/nl0,c1/nl0,col);put(r1*s0,y1,r1*c0,s0/nl0,sl/nl0,c0/nl0,col);}
if(capTop&&r1>0){var cc=capCol||col;put(0,y1,0,0,1,0,cc);put(r1*s0,y1,r1*c0,0,1,0,cc);put(r1*s1,y1,r1*c1,0,1,0,cc);}
}
}
function geo(P,N,C){
var TH=T(),g=new TH.BufferGeometry();
g.setAttribute('position',new TH.Float32BufferAttribute(P,3));
g.setAttribute('normal',new TH.Float32BufferAttribute(N,3));
g.setAttribute('color',new TH.Float32BufferAttribute(C,3));
g.computeBoundingSphere();
return g;
}

function boxInto(P,N,C,x0,y0,z0,x1,y1,z1,col){
var F=[[[1,0,0],[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[[-1,0,0],[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],
[[0,1,0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[[0,-1,0],[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],
[[0,0,1],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[[0,0,-1],[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]]];
for(var f=0;f<6;f++){
var q=F[f],o=[1,2,3,1,3,4];
for(var i=0;i<6;i++){var v=q[o[i]];P.push(v[0],v[1],v[2]);N.push(q[0][0],q[0][1],q[0][2]);C.push(col[0],col[1],col[2]);}
}
}
function hashK(i,j){var h=Math.sin(i*12.9898+j*78.233)*43758.5453;return h-Math.floor(h);}


function brickBoxes(S,hw,H,dy){
var d=S.d||0.1,hd=d/2,base=lin(rgb(S.body)),alt=lin(rgb(S.alt||S.body)),n=11,rh=H/n,g=0.0035,out=[],i,j;
out.push([-hw+0.004,dy,-hd+0.004,hw-0.004,dy+H-0.002,hd-0.004,lin(rgb(S.mortar)),-1]);
for(i=0;i<n;i++){
var cuts=hw>0.08?(i%2?[-hw,-hw/2,hw/2,hw]:[-hw,0,hw]):(i%2?[-hw,0,hw]:[-hw,hw]);
for(j=0;j+1<cuts.length;j++){
var k=0.86+0.26*hashK(i,j+cuts.length),c=hashK(j,i)>0.7?alt:base;
out.push([cuts[j]+(j?g:0),dy+i*rh+g,-hd,cuts[j+1]-(j+2<cuts.length?g:0),dy+(i+1)*rh-g,hd,[c[0]*k,c[1]*k,c[2]*k],i]);
}
}
return out;
}

function bucketOne(P,N,C,S,hw,b0,hb){
var base=lin(rgb(S.body)),alt=lin(rgb(S.alt||S.body)),fb=function(){return base;},fa=function(){return alt;},seg=hw>0.08?16:8;
tube(P,N,C,b0,b0+0.02,hw,hw,seg,fa);
tube(P,N,C,b0+0.02,b0+hb*0.48,hw-0.004,hw*0.95,seg,fb);
tube(P,N,C,b0+hb*0.48,b0+hb*0.52,hw*0.955,hw*0.95,seg,fa);
tube(P,N,C,b0+hb*0.52,b0+hb-0.002,hw*0.95,hw*0.9,seg,fb,'y',true,alt);
}

function crateOne(P,N,C,S,hw,hd,c0,hh){
var alt=lin(rgb(S.alt||S.body)),inset=0.004,zf=hd+0.0012,sides=[-1,1],j;
var dark=[alt[0]*0.55,alt[1]*0.55,alt[2]*0.55],xs=hw-0.022,zs=hd-0.022;
for(j=0;j<3;j++){
var ys0=c0+0.045+j*0.075,ys1=ys0+0.03;
sides.forEach(function(s){
boxInto(P,N,C,-xs,ys0,s>0?hd: -zf,xs,ys1,s>0?zf: -hd,dark);
boxInto(P,N,C,s>0?hw-inset: -hw+inset-0.0012,ys0,-zs,s>0?hw-inset+0.0012: -hw+inset,ys1,zs,dark);
});
}
var yh=c0+hh-0.07;
sides.forEach(function(s){boxInto(P,N,C,-Math.min(0.05,xs),yh,s>0?hd: -zf,Math.min(0.05,xs),yh+0.028,s>0?zf: -hd,dark);});
boxInto(P,N,C,-hw,c0+hh-0.016,-hd-0.004,hw,c0+hh,hd+0.004,alt);
}


function propInto(P,N,C,S,hw,H,dy,marks){
var d=S.d||0.1,hd=d/2,base=lin(rgb(S.body)),alt=lin(rgb(S.alt||S.body)),i,j,x0,x1;
if(S.prop==='bricks'){

brickBoxes(S,hw,H,dy).forEach(function(b){boxInto(P,N,C,b[0],b[1],b[2],b[3],b[4],b[5],b[6]);});
return;
}
if(S.prop==='bucket'){


for(i=0;i<2;i++)bucketOne(P,N,C,S,hw,dy+i*H/2,H/2);
return;
}
var inset=S.prop==='crate'?0.004:S.prop==='bin'?0.006:0;
boxInto(P,N,C,-hw+inset,dy,-hd+inset,hw-inset,dy+H,hd-inset,base);
var zf=hd+0.0012-inset,sides=[-1,1];
hd-=inset;
if(S.prop==='crate'){


for(i=0;i<2;i++)crateOne(P,N,C,S,hw,hd,dy+i*H/2,H/2);
return;
}
if(S.prop==='box'){

var mk=lin(rgb(S.mark)),PT0=TC.Config&&TC.Config.PITCH||{},MS=(PT0.WICKET_HALF_WIDTH||0.1333)-(PT0.STUMP_RADIUS||0.019);
(marks||[-MS,0,MS]).forEach(function(mx){
sides.forEach(function(s){boxInto(P,N,C,mx-0.011,dy+0.035,s>0?hd: -zf,mx+0.011,dy+H-0.03,s>0?zf: -hd,mk);});
});
sides.forEach(function(s){boxInto(P,N,C,-Math.min(hw,MS),dy+H-0.028,s>0?hd: -zf,Math.min(hw,MS),dy+H-0.018,s>0?zf: -hd,mk);});
boxInto(P,N,C,-Math.min(0.03,hw),dy+H-0.0015,-hd-0.001,Math.min(0.03,hw),dy+H+0.0005,hd+0.001,alt);
sides.forEach(function(s){boxInto(P,N,C,-Math.min(0.03,hw),dy+H-0.09,s>0?hd: -zf-0.0005,Math.min(0.03,hw),dy+H,s>0?zf+0.0005: -hd,alt);});
return;
}
if(S.prop==='bin'){

boxInto(P,N,C,-hw,dy+H-0.05,-hd-0.006,hw,dy+H-0.03,hd+0.006,alt);
if(hw>0.08){
boxInto(P,N,C,-hw+0.02,dy+H-0.075,-hd-0.035,hw-0.02,dy+H-0.05,-hd-0.01,alt);
sides.forEach(function(s){boxInto(P,N,C,s*(hw-0.03)-0.017,dy,-hd-0.02,s*(hw-0.03)+0.017,dy+0.085,-hd+0.065,[0.03,0.03,0.035]);});
}
}
}
function propGeo(id){
var D=dims(),S=spec(id),P=[],N=[],C=[],PT=TC.Config&&TC.Config.PITCH||{};
propInto(P,N,C,S,PT.WICKET_HALF_WIDTH||0.1333,D.H,0);
return geo(P,N,C);
}
function propPieceGeo(id){
var D=dims(),S=spec(id),P=[],N=[],C=[];
propInto(P,N,C,S,0.04,D.H,-D.HL,[0]);
return geo(P,N,C);
}
function propBailGeo(id){
var S=spec(id),P=[],N=[],C=[],d=(S.d||0.1)/2,c=lin(rgb(S.bail)),k=S.prop;
if(k==='bin')boxInto(P,N,C,-0.068,-0.007,-d-0.015,0.068,0.02,d+0.015,c);
else if(k==='box')boxInto(P,N,C,-0.058,-0.007,-d*0.9,0.058,-0.004,d*0.9,c);
else if(k==='crate')boxInto(P,N,C,-0.06,-0.007,-d,0.06,0.006,d,lin(rgb(S.bailBand)));
else boxInto(P,N,C,-0.055,-0.007,-0.04,0.055,0.025,0.04,c);
return geo(P,N,C);
}

function stumpGeo(id){
if(spec(id).prop)return propPieceGeo(id);
var D=dims(),S=spec(id),P=[],N=[],C=[],r=rings(id),seg=S.grain?12:12,k=S.lit?1:(S.bright||1);
var y0= -D.HL,R=D.R;
tube(P,N,C,y0-D.SPIKE,y0,0.003,R*0.85,10,function(){return lin(rgb(S.lit?SPIKE:(S.body||S.bail||SPIKE)),S.lit?1:0.7);});
for(var i=0;i<r.length-1;i++){
(function(a,b){tube(P,N,C,y0+a,y0+b,R,R,seg,function(ang){return lin(colAt(id,((a+b)/2)/D.TOT,ang),k);});})(r[i],r[i+1]);
}
var capC=lin(colAt(id,0.999,0),k);
tube(P,N,C,y0+D.BODY,y0+D.TOT,R,R*0.72,seg,function(){return capC;},'y',true,capC);
return geo(P,N,C);
}
function bailGeo(id){
if(spec(id).prop)return propBailGeo(id);
var S=spec(id),P=[],N=[],C=[],k=S.lit?1:(S.bright||1);
var b=lin(bailCol(id,'barrel'),k),c=lin(bailCol(id,'collar'),k);
var f=function(col){return function(){return col;};};

tube(P,N,C,-0.055,-0.035,0.0045,0.0045,8,f(b),'x');
tube(P,N,C,-0.035,-0.028,0.0075,0.0075,8,f(c),'x');
tube(P,N,C,-0.028,0.028,0.0095,0.0095,10,f(b),'x');
tube(P,N,C,0.028,0.035,0.0075,0.0075,8,f(c),'x');
tube(P,N,C,0.035,0.055,0.0045,0.0045,8,f(b),'x',true,b);
return geo(P,N,C);
}

function shellGeo(kind){
var TH=T(),D=dims(),P=[],N=[],C=[],W=[];
var layers=kind==='bail'?[[1.9,0.55],[3.0,0.28]]:[[1.7,0.55],[2.6,0.26]];
layers.forEach(function(L){
var n0=C.length;
if(kind==='bail')tube(P,N,C,-0.06,0.06,0.0095*L[0],0.0095*L[0],10,function(){return[0,0,0];},'x');
else tube(P,N,C,-D.HL,-D.HL+D.TOT+D.R,D.R*L[0],D.R*L[0],12,function(){return[0,0,0];},'y');
for(var i=n0;i<C.length;i+=3)W.push(L[1]);
});
var g=new TH.BufferGeometry();
g.setAttribute('position',new TH.Float32BufferAttribute(P,3));
g.setAttribute('normal',new TH.Float32BufferAttribute(N,3));
g.setAttribute('aW',new TH.Float32BufferAttribute(W,1));
g.computeBoundingSphere();
return g;
}
var SHELL_VS=[
'attribute float aW;',
'varying float vI;',
'void main() {',
'  vec4 p = vec4(position, 1.0);',
'  vec3 n = normal;',
'#ifdef USE_INSTANCING',
'  p = instanceMatrix * p;',
'  n = mat3(instanceMatrix) * n;',
'#endif',
'  vec4 mv = modelViewMatrix * p;',
'  vec3 N = normalize(normalMatrix * n);',
'  vec3 V = normalize(-mv.xyz);',
'  float f = abs(dot(N, V));',
'  vI = aW * f * f;',
'  gl_Position = projectionMatrix * mv;',
'}'
].join('\n');
var SHELL_FS=[
'uniform vec3 uC;',
'uniform float uK;',
'varying float vI;',
'void main() { gl_FragColor = vec4(uC * (vI * uK), 1.0); }'
].join('\n');
function shellMat(c,k){
var TH=T(),col=rgb(c);
return new TH.ShaderMaterial({
uniforms:{uC:{value:new TH.Vector3(col[0]/255,col[1]/255,col[2]/255)},uK:{value:k}},
vertexShader:SHELL_VS,fragmentShader:SHELL_FS,
transparent:true,depthWrite:false,blending:TH.AdditiveBlending,fog:false
});
}
var BUILT={};
function built(id){
if(BUILT[id])return BUILT[id];
var TH=T(),S=spec(id),B={id:id,spec:S};
B.sg=stumpGeo(id);B.bg=bailGeo(id);
if(S.prop)B.pg=propGeo(id);
if(S.lit){
B.sm=new TH.MeshLambertMaterial({vertexColors:true});
if(S.emi)B.sm.emissive.set(S.emi).convertSRGBToLinear();
}else B.sm=new TH.MeshBasicMaterial({vertexColors:true});
B.sm.name='stumps:'+id;
B.bm=B.sm.clone();
if(S.glow){B.sh=shellGeo('stump');B.bsh=shellGeo('bail');}
BUILT[id]=B;
return B;
}


function flick(t){return 0.5+0.22*Math.sin(t*13.1)+0.17*Math.sin(t*7.3+1.7)+0.11*Math.sin(t*23.7+0.4);}

function animate(B,L){
var S=B.spec,t=(root.performance&&root.performance.now?root.performance.now():Date.now())/1000,k=1,g=1,i;
if(S.anim==='flame'){var f=flick(t);k=0.78+0.3*f;g=0.7+0.55*f;}
else if(S.anim==='hum'){k=0.96+0.04*Math.sin(t*50);g=0.92+0.08*Math.sin(t*1.3);}
else if(S.anim==='pulse'){var p=0.5+0.5*Math.sin(t*2.4);k=0.9+0.1*p;g=0.8+0.35*p;}
else if(S.anim==='glint'){
var ph=(t%2.8)/2.8,gl=ph<0.16?Math.sin(ph/0.16*Math.PI):0;
if(S.emi&&B.sm.emissive){var e=B.emiBase||(B.emiBase=B.sm.emissive.clone());B.sm.emissive.setRGB(e.r+0.42*gl,e.g+0.3*gl,e.b+0.08*gl);}
g=1+1.6*gl;
}
if(!S.lit)B.sm.color.setScalar(k);
for(i=0;i<L.mats.length;i++)if(!L.mats[i].__zing){if(!S.lit)L.mats[i].color.setScalar(k);else if(S.emi&&L.mats[i].emissive)L.mats[i].emissive.copy(B.sm.emissive);}
for(i=0;i<L.shells.length;i++)L.shells[i].material.uniforms.uK.value=L.shells[i].__k*g;
}
function zingWatch(set,m,B){

var base=m.emissive?m.emissive.clone():null;
return function(){
var z=set.bailMat&&set.bailMat.emissive,on= !!z&&(z.r>0.05||z.g>0.05);
m.__zing=on;
if(m.emissive){if(on)m.emissive.copy(z);else if(!B.spec.anim)m.emissive.copy(base);}
else if(on)m.color.setRGB(1.4,0.35,0.3);
else if(!B.spec.anim)m.color.setScalar(1);
};
}
function noop(){}
function addShell(L,mesh,geom,n,S,k){
var TH=T(),sh=new TH.InstancedMesh(geom,shellMat(S.glow.c,k),n);
sh.instanceMatrix=mesh.instanceMatrix;
sh.count=mesh.count;
sh.frustumCulled=false;sh.castShadow=false;sh.receiveShadow=false;
sh.renderOrder=2;
sh.name='stump-glow';
sh.__k=k;
sh.matrixAutoUpdate=false;
sh.matrix.copy(mesh.matrix);
var parent=mesh.parent;
if(parent)parent.add(sh);
sh.matrixWorld.copy(mesh.matrixWorld);
L.shells.push(sh);
return sh;
}


function propOn(L,set,B){
var TH=T(),mesh=new TH.Mesh(B.pg,B.sm),sm=set.stumpMesh,base=set.stumpBase|0,w0=set._write;
var zero=new TH.Matrix4().makeScale(0,0,0);
mesh.name='stump-prop';
mesh.castShadow= !!sm.castShadow;mesh.receiveShadow=false;
mesh.matrixAutoUpdate=false;
set.group.add(mesh);
mesh.matrixWorld.multiplyMatrices(set.group.matrixWorld,mesh.matrix);
var pr=set.__prop={mesh:mesh,w0:w0,B:B,wr:[],rg:{},rig:null};
set._write=function(){
w0.apply(this,arguments);
var down= !!this.down;
mesh.visible= !down;

if(!down||pr.rig){for(var i=0;i<3;i++)sm.setMatrixAt(base+i,zero);sm.instanceMatrix.needsUpdate=true;}
};

wrapOn(set,pr,'shatter',function(sh0){
return function(dir,power,o){
var was=this.down&& !(o&&o.force),r=sh0.apply(this,arguments);
if(!was&&this.down){try{rigStart(this,B,dir,power,o);}catch(e){rigOff(this);}this._write();}
return r;
};
});
wrapOn(set,pr,'reset',function(r0){return function(){rigOff(this);return r0.apply(this,arguments);};});
wrapOn(set,pr,'_advance',function(a0){return function(dt){var r=a0.apply(this,arguments);rigStep(this,dt);return r;};});
L.props.push(set);
set._write();
}

function wrapOn(set,pr,name,make){
var f=set[name];
if(typeof f!=='function')return;
pr.wr.push({name:name,own:Object.prototype.hasOwnProperty.call(set,name),f:f});
set[name]=make(f);
}
function propsOff(L){
(L.props||[]).forEach(function(set){
var p=set.__prop;
if(!p)return;
if(p.mesh.parent)p.mesh.parent.remove(p.mesh);
Object.keys(p.rg||{}).forEach(function(k){var m=p.rg[k];if(m.parent)m.parent.remove(m);try{m.geometry.dispose();}catch(e){}});
(p.wr||[]).forEach(function(w){if(w.own)set[w.name]=w.f;else delete set[w.name];});
set._write=p.w0;
delete set.__prop;
try{set._write();}catch(e){}
});
L.props=[];
}










var BRK={
KINDS:{bricks:'topple',crate:'tip',bucket:'tip',bin:'rock',box:'rock'},
TIP:{bricks:[1.4,2.2],crateBase:[0.5,0.7],crateTop:[4.0,1.6],bucketBase:[0.5,0.7],bucketTop:[3.9,1.6],bin:[0.9,1.45],box:[1.1,1.6]},
SLIDE:{crate:[0.02,0.03],bucket:[0.02,0.03],bin:[0.02,0.03],box:[0.04,0.05]},
REL:0.3,
BOUNCE:0.35,
STOP:0.25,
HIT_Y:0.3,
CAP:6
};

function brickCut(y,H){var k=Math.round((isFinite(y)?y:BRK.HIT_Y)/(H/11))-1;return Math.max(2,Math.min(7,k));}




function rigParts(B,k){
var key='rig'+(k|0);
if(B[key])return B[key];
var S=B.spec,D=dims(),PT=TC.Config&&TC.Config.PITCH||{},hw=PT.WICKET_HALF_WIDTH||0.1333,H=D.H,d=S.d||0.1,hd=d/2;
var parts=[],base=lin(rgb(S.body));
function part(o,fill){
var P=[],N=[],C=[],i;
if(fill)fill(P,N,C);
for(i=0;i<P.length;i+=3){P[i]-=o.c0[0];P[i+1]-=o.c0[1];P[i+2]-=o.c0[2];}
o.lp=P;o.ln=N;o.lc=C;
parts.push(o);
return parts.length-1;
}
if(S.prop==='bricks'){
var all=brickBoxes(S,hw,H,0),yk=k*H/11;
part({kind:'still',parent: -1,c0:[0,0,0],he:[hw,yk/2,hd]},function(P,N,C){
all.forEach(function(b){
if(b[7]<0)boxInto(P,N,C,b[0],b[1],b[2],b[3],yk-0.002,b[5],b[6]);
else if(b[7]<k)boxInto(P,N,C,b[0],b[1],b[2],b[3],b[4],b[5],b[6]);
});
});
var blk=part({kind:'pivot',parent: -1,c0:[0,(yk+H)/2,0],he:[hw,(H-yk)/2,hd],a:hd,hc:(H-yk)/2,py:yk,tip:'bricks',rel:true});
all.forEach(function(b){
if(b[7]<k)return;
part({kind:'ride',parent:blk,c0:[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2],he:[(b[3]-b[0])/2,(b[4]-b[1])/2,(b[5]-b[2])/2]},
function(P,N,C){boxInto(P,N,C,b[0],b[1],b[2],b[3],b[4],b[5],b[6]);});
});
parts.floors=[{y:yk,hx:hw,hz:hd,slide:false}];
}else if(S.prop==='crate'||S.prop==='bucket'){
var cr=S.prop==='crate',a=cr?hd:hw*0.95,ins=0.004,hh=H/2;
var one=function(c0){
return function(P,N,C){
if(cr){boxInto(P,N,C,-hw+ins,c0,-hd+ins,hw-ins,c0+hh,hd-ins,base);crateOne(P,N,C,S,hw,hd-ins,c0,hh);}
else{

bucketOne(P,N,C,S,hw,c0,hh);
var n0=P.length,t,v,o;
for(t=0;t<n0;t+=9)for(v=0;v<3;v++){
o=t+[0,6,3][v];
P.push(P[o],P[o+1],P[o+2]);N.push(-N[o],-N[o+1],-N[o+2]);C.push(C[o]*0.55,C[o+1]*0.55,C[o+2]*0.55);
}
}
};
};
var bot=part({kind:'pivot',parent: -1,c0:[0,hh/2,0],he:[hw,hh/2,a],a:a,hc:hh/2,py:0,tip:S.prop+'Base',rel:true,slide:S.prop},one(0));
part({kind:'pivot',parent:bot,c0:[0,hh*1.5,0],he:[hw,hh/2,a],a:a,hc:hh/2,py:hh,tip:S.prop+'Top',rel:true},one(hh));
parts.floors=[{y:hh,hx:hw,hz:a,slide:true}];
}else{
part({kind:'pivot',parent: -1,c0:[0,H/2,0],he:[hw,H/2,hd],a:hd,hc:H/2,py:0,tip:S.prop,rel:true,slide:S.prop},
function(P,N,C){propInto(P,N,C,S,hw,H,0);});
parts.floors=[];
}
var off=0;
parts.forEach(function(q){q.off=off;off+=q.lp.length;});
parts.size=off;
B[key]=parts;
return parts;
}
function kickOf(t,p){var k=BRK.TIP[t]||[1,1];return k[0]+k[1]*p;}

function rigMesh(set,B,parts,k){
var TH=T(),pr=set.__prop;
if(pr.rg[k])return pr.rg[k];
var n=parts.size,pos=new Float32Array(n),nor=new Float32Array(n),col=new Float32Array(n);
parts.forEach(function(q){col.set(q.lc,q.off);pos.set(q.lp,q.off);nor.set(q.ln,q.off);});
var g=new TH.BufferGeometry();
g.setAttribute('position',new TH.BufferAttribute(pos,3).setUsage(TH.DynamicDrawUsage));
g.setAttribute('normal',new TH.BufferAttribute(nor,3).setUsage(TH.DynamicDrawUsage));
g.setAttribute('color',new TH.BufferAttribute(col,3));
var mesh=new TH.Mesh(g,B.sm);
mesh.name='stump-prop-break';
mesh.castShadow= !!(set.stumpMesh&&set.stumpMesh.castShadow);mesh.receiveShadow=false;
mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.visible=false;
set.group.add(mesh);
mesh.matrixWorld.copy(set.group.matrixWorld);
pr.rg[k]=mesh;
return mesh;
}

function freeBody(TH,he,pos,q,v,w){
var r=0.006,cs=[],i,j,l;
for(i= -1;i<=1;i+=2)for(j= -1;j<=1;j+=2)for(l= -1;l<=1;l+=2)cs.push({p:new TH.Vector3(i*Math.max(0.001,he[0]-r),j*Math.max(0.001,he[1]-r),l*Math.max(0.001,he[2]-r)),r:r});
var I=4*(he[0]*he[0]+he[1]*he[1]+he[2]*he[2])/9;
return{kind:'piece',pos:pos,q:q,v:v,w:w,contacts:cs,invI:1/Math.max(1e-4,I),rest:0.18,mu:0.6,free:true,sleeping:false,still:0,spikeFree:true};
}

function rigStart(set,B,dir,power,opts){
var TH=T(),S=B.spec;
if(!TH|| !set.__prop|| !BRK.KINDS[S.prop])return null;
var k=S.prop==='bricks'?brickCut(opts&&opts.hitY,dims().H):0,parts=rigParts(B,k);
var dz=dir? +dir.z||0:0,sg=Math.abs(dz)>1e-3?(dz>0?1: -1):(set.z>=0?1: -1);
var p=Math.max(0.05,Math.min(1.5,power===undefined||power===null?0.85: +power||0));
var rng=typeof set.rng==='function'?set.rng:Math.random;
rigOff(set);
var mesh=rigMesh(set,B,parts,k);
var R={on:true,t:0,s:sg,p:p,rng:rng,slide:0,slideTo:0,awake:true,kind:S.prop,k:k,mesh:mesh,floors:parts.floors,
parts:parts.map(function(q){return{q:q,mode:q.kind,th:0,om:q.kind==='pivot'?kickOf(q.tip,p)*(0.9+0.2*rng()):0,rest:false,body:null,F:new TH.Matrix4(),M:new TH.Matrix4()};})};
parts.forEach(function(q){if(q.slide){var sl=BRK.SLIDE[q.slide]||[0,0];R.slideTo=sl[0]+sl[1]*p;}});
mesh.visible=true;
set.__prop.rig=R;
rigFrames(R);
rigWrite(R);
return R;
}
var TMP=null;
function tmp(){var TH=T();if(!TMP)TMP={m:new TH.Matrix4(),one:new TH.Vector3(1,1,1)};return TMP;}

function rigFrames(R){
var X=tmp(),m=X.m,s=R.s;
R.parts.forEach(function(x){
var q=x.q,par=q.parent>=0?R.parts[q.parent]:null;
if(x.mode==='free'){x.M.compose(x.body.pos,x.body.q,X.one);return;}
if(x.mode==='gone')return;
if(par&&par.mode==='free')x.F.copy(par.M).multiply(m.makeTranslation(-par.q.c0[0],-par.q.c0[1],-par.q.c0[2]));
else if(par)x.F.copy(par.F);
else x.F.makeTranslation(0,0,q.slide?s*R.slide:0);
if(x.mode==='pivot'){
var pz=s*q.a;
x.F.multiply(m.makeTranslation(0,q.py,pz)).multiply(m.makeRotationX(s*x.th)).multiply(m.makeTranslation(0,-q.py,-pz));
}
x.M.copy(x.F).multiply(m.makeTranslation(q.c0[0],q.c0[1],q.c0[2]));
});
}

function rigRelease(R,i){
var TH=T(),x=R.parts[i],s=R.s,om=0,j;
for(j=i;j>=0;j=R.parts[j].q.parent)om+=R.parts[j].mode==='pivot'?R.parts[j].om:0;
var piv=new TH.Vector3(0,x.q.py,s*x.q.a).applyMatrix4(x.F);
var wv=new TH.Vector3(s*om,0,0);
R.parts.forEach(function(y,n){
if(n!==i&& !(y.q.parent===i&&y.mode==='ride'))return;
var pos=new TH.Vector3(),q=new TH.Quaternion(),sc=new TH.Vector3();
y.M.decompose(pos,q,sc);
var v=new TH.Vector3().crossVectors(wv,new TH.Vector3().subVectors(pos,piv)),w=wv.clone();
if(n!==i){
var sp=0.35+0.5*R.p;
v.x+=(pos.x*3+(R.rng()-0.5)*0.8)*sp;v.y+=R.rng()*0.5*sp;v.z+=s*R.rng()*0.9*sp;
w.x+=(R.rng()-0.5)*6;w.y+=(R.rng()-0.5)*7;w.z+=(R.rng()-0.5)*6;
}else if(x.q.parent>=0)v.z+=s*(0.5+0.4*R.p);
y.mode='free';
y.body=freeBody(TH,y.q.he,pos,q,v,w);
});
if(!x.q.lp.length)x.mode='gone';
}

function floorAt(R,pos){
for(var i=0;i<R.floors.length;i++){
var f=R.floors[i],z=pos.z-(f.slide?R.s*R.slide:0);
if(Math.abs(pos.x)<f.hx&&Math.abs(z)<f.hz&&pos.y>f.y-0.03)return f.y;
}
return 0;
}

function rigStep(set,dt){
var R=set.__prop&&set.__prop.rig;
if(!R|| !R.on|| !R.awake|| !(dt>0))return;
if(dt>0.1)dt=0.1;
R.t+=dt;
var g=TC.Config&&TC.Config.GRAVITY||9.81,n=Math.max(1,Math.ceil(dt/(1/240))),h=dt/n,awake=R.t<0.3,i,j;
R.slide=R.slideTo*(1-Math.exp(-R.t/0.05));
for(j=0;j<n;j++){
for(i=0;i<R.parts.length;i++){
var x=R.parts[i],q=x.q;
if(x.mode==='pivot'){
if(x.rest)continue;
x.om+=g*(q.hc*Math.sin(x.th)-q.a*Math.cos(x.th))/(4*(q.a*q.a+q.hc*q.hc)/3)*h;
x.th+=x.om*h;
if(x.th<=0){x.th=0;if(x.om<0)x.om= -x.om*BRK.BOUNCE;if(Math.abs(x.om)<BRK.STOP){x.om=0;x.rest=true;}}
if(q.rel&&x.th>Math.atan2(q.a,q.hc)+BRK.REL){rigFrames(R);rigRelease(R,i);}
}else if(x.mode==='free'&& !x.body.sleeping&&typeof set._stepFree==='function'){
var fy=floorAt(R,x.body.pos);
x.body.pos.y-=fy;set._stepFree(x.body,h);x.body.pos.y+=fy;
}
}
}
for(i=0;i<R.parts.length;i++){
var y=R.parts[i];
if((y.mode==='pivot'&& !y.rest)||(y.mode==='free'&& !y.body.sleeping))awake=true;
}
if(R.t>BRK.CAP)awake=false;
rigFrames(R);
rigWrite(R);
R.awake=awake;
}

function rigWrite(R){
var g=R.mesh.geometry,pos=g.attributes.position.array,nor=g.attributes.normal.array,i,v;
for(i=0;i<R.parts.length;i++){
var x=R.parts[i],lp=x.q.lp,ln=x.q.ln,o=x.q.off,e=x.M.elements;
if(!lp.length)continue;
if(x.mode==='gone'){for(v=0;v<lp.length;v++)pos[o+v]=0;continue;}
for(v=0;v<lp.length;v+=3){
var px=lp[v],py=lp[v+1],pz=lp[v+2],nx=ln[v],ny=ln[v+1],nz=ln[v+2];
pos[o+v]=e[0]*px+e[4]*py+e[8]*pz+e[12];
pos[o+v+1]=e[1]*px+e[5]*py+e[9]*pz+e[13];
pos[o+v+2]=e[2]*px+e[6]*py+e[10]*pz+e[14];
nor[o+v]=e[0]*nx+e[4]*ny+e[8]*nz;
nor[o+v+1]=e[1]*nx+e[5]*ny+e[9]*nz;
nor[o+v+2]=e[2]*nx+e[6]*ny+e[10]*nz;
}
}
g.attributes.position.needsUpdate=true;
g.attributes.normal.needsUpdate=true;
}

function rigOff(set){
var pr=set&&set.__prop;
if(!pr)return;
if(pr.rig)pr.rig.on=false;
pr.rig=null;
Object.keys(pr.rg||{}).forEach(function(k){pr.rg[k].visible=false;});
}


function breakState(set){
var R=set&&set.__prop&&set.__prop.rig;
if(!R)return null;
return{kind:R.kind,how:BRK.KINDS[R.kind],t:R.t,k:R.k,awake:R.awake,pieces:R.parts.map(function(x){
var e=x.M.elements;
return{mode:x.mode,x:e[12],y:e[13],z:e[14],th:x.th,n:x.q.lp.length/3,up:e[5]};
})};
}


function hitFx(pos){
var St=TC.Stadium,s=null,best=null;
try{s=St&&typeof St.live==='function'?St.live():null;}catch(e){s=null;}
var ST=s&&s.stumps;
if(!ST)return null;
[ST.striker,ST.bowler].forEach(function(set){
if(!set|| !set.__prop|| !isFinite(set.z))return;
var dz=Math.abs((pos&&isFinite(pos.z)?pos.z:0)-set.z);
if(dz<1.5&&(!best||dz<best.dz))best={dz:dz,set:set};
});
var S=best&&best.set.__prop.B?best.set.__prop.B.spec:null;
return S&&S.prop?{chips:S.chips||[]}:null;
}
function strip(L,ST){
var ss=ST.striker,sb=ST.bowler,O=L.orig;
propsOff(L);
L.shells.forEach(function(sh){if(sh.parent)sh.parent.remove(sh);try{sh.material.dispose();}catch(e){}});
L.shells=[];
L.mats.forEach(function(m){try{m.dispose();}catch(e){}});
L.mats=[];
var meshes=ss.stumpMesh===sb.stumpMesh?[ss.stumpMesh]:[ss.stumpMesh,sb.stumpMesh];
meshes.forEach(function(m){m.geometry=O.sg;m.material=O.sm;m.onBeforeRender=O.obr;});
[ss,sb].forEach(function(set,i){set.bailMesh.geometry=O.bg;set.bailMesh.material=O.bm[i];set.bailMesh.onBeforeRender=O.bobr[i];});
}

function apply(stadium,id,opts){
if(!T()|| !stadium|| !stadium.stumps)return null;
var ST=stadium.stumps,ss=ST.striker,sb=ST.bowler;
if(!ss|| !sb|| !ss.stumpMesh|| !ss.bailMesh|| !sb.bailMesh)return null;
if(id===undefined||id===null){id=equippedId();if(!coinsReady())waitReady();}
if(!SPECS[id])id='classic';
var L=ST.__look;
if(!L){
L=ST.__look={id:'classic',shells:[],mats:[],props:[],orig:{
sg:ss.stumpMesh.geometry,sm:ss.stumpMesh.material,obr:ss.stumpMesh.onBeforeRender||noop,
bg:ss.bailMesh.geometry,bm:[ss.bailMesh.material,sb.bailMesh.material],bobr:[ss.bailMesh.onBeforeRender||noop,sb.bailMesh.onBeforeRender||noop]}};


var d0=stadium.dispose;
if(typeof d0==='function')stadium.dispose=function(){try{strip(L,ST);L.id='classic';}catch(e){}return d0.apply(this,arguments);};
}
if(L.id===id)return id;
strip(L,ST);
L.id='classic';
if(id==='classic')return'classic';
var B=built(id),S=B.spec;
var meshes=ss.stumpMesh===sb.stumpMesh?[ss.stumpMesh]:[ss.stumpMesh,sb.stumpMesh];
meshes.forEach(function(m){m.geometry=B.sg;m.material=B.sm;});
[ss,sb].forEach(function(set){
var m=B.bm.clone();
L.mats.push(m);
set.bailMesh.geometry=B.bg;set.bailMesh.material=m;
set.bailMesh.onBeforeRender=zingWatch(set,m,B);
});
if(S.glow){
meshes.forEach(function(m){addShell(L,m,B.sh,m.count,S,S.glow.k);});
[ss,sb].forEach(function(set){addShell(L,set.bailMesh,B.bsh,set.bailMesh.count,S,S.glow.k*0.8);});
}
if(S.anim)meshes.forEach(function(m){m.onBeforeRender=function(){animate(B,L);};});

if(S.prop&&B.pg)[ss,sb].forEach(function(set){if(!opts|| !opts.whole||opts.whole.indexOf(set.end)>=0)propOn(L,set,B);});
L.id=id;
return id;
}
function current(stadium){var L=stadium&&stadium.stumps&&stadium.stumps.__look;return L?L.id:'classic';}

function coinsReady(){var C=TC.Coins;try{return!C||typeof C.ready!=='function'||C.ready();}catch(e){return true;}}

var WAIT={t:0,n:0};
function waitReady(){
if(WAIT.t||WAIT.n>40)return;
WAIT.t=setTimeout(function(){WAIT.t=0;WAIT.n++;if(coinsReady())refresh();else waitReady();},1500);
}
function refresh(){
var St=TC.Stadium,s=null;
try{s=St&&typeof St.live==='function'?St.live():null;}catch(e){s=null;}
return s?apply(s):null;
}


var BOWLED_S=1.6;
function css(c,k){k=k===undefined?1:k;return'rgb('+Math.round(Math.min(255,c[0]*k))+','+Math.round(Math.min(255,c[1]*k))+','+Math.round(Math.min(255,c[2]*k))+')';}

function drawStump(g,id,w,hgt,S,glowK){
var D=dims(),r=rings(id),i;
if(S.glow&&glowK>0){
g.save();
g.shadowColor=S.glow.c;g.shadowBlur=Math.max(4,w*2.4*glowK);
g.fillStyle=css(colAt(id,0.5,0.3));g.fillRect(-w/2,-hgt,w,hgt);
g.restore();
}
for(i=0;i<r.length-1;i++){
var y0=r[i]/D.TOT*hgt,y1=r[i+1]/D.TOT*hgt,cols=S.grain?4:S.vstripes||S.spiral||S.checks||S.halves||S.crack?12:1;
for(var c=0;c<cols;c++){
g.fillStyle=css(colAt(id,((r[i]+r[i+1])/2)/D.TOT,(c+0.5)/cols*0.5+0.25));
g.fillRect(-w/2+w*c/cols,-y1-0.4,w/cols+0.6,y1-y0+0.8);
}
}

g.fillStyle=css(colAt(id,0.999,0));
g.beginPath();g.moveTo(-w/2,-D.BODY/D.TOT*hgt);g.lineTo(w/2,-D.BODY/D.TOT*hgt);g.lineTo(w*0.36,-hgt);g.lineTo(-w*0.36,-hgt);g.closePath();g.fill();

var sh=g.createLinearGradient(-w/2,0,w/2,0),dk=S.lit?0.5:0.22,hi=S.lit?0.3:0.45;
sh.addColorStop(0,'rgba(0,0,0,'+dk+')');sh.addColorStop(0.32,'rgba(255,255,255,'+hi+')');sh.addColorStop(0.5,'rgba(255,255,255,0)');
sh.addColorStop(1,'rgba(0,0,0,'+(dk+0.08)+')');
g.fillStyle=sh;g.fillRect(-w/2,-hgt,w,hgt);
}
function drawBail(g,id,len,th,S,glowK){
var b=bailCol(id,'barrel'),c=bailCol(id,'collar');
g.save();
if(S.glow&&glowK>0){g.shadowColor=S.glow.c;g.shadowBlur=Math.max(3,th*2.2*glowK);}
g.fillStyle=css(b);g.fillRect(-len/2,-th*0.32,len,th*0.64);
g.shadowBlur=0;
g.fillStyle=css(b);g.fillRect(-len*0.27,-th/2,len*0.54,th);
g.fillStyle=css(c);g.fillRect(-len*0.34,-th*0.4,len*0.07,th*0.8);g.fillRect(len*0.27,-th*0.4,len*0.07,th*0.8);
var sh=g.createLinearGradient(0,-th/2,0,th/2);
sh.addColorStop(0,'rgba(255,255,255,'+(S.lit?0.3:0.4)+')');sh.addColorStop(0.45,'rgba(255,255,255,0)');sh.addColorStop(1,'rgba(0,0,0,'+(S.lit?0.45:0.2)+')');
g.fillStyle=sh;g.fillRect(-len/2,-th/2,len,th);
g.restore();
}


function draw(cv,id,o){
o=o||{};
if(!cv||typeof cv.getContext!=='function')return false;
var g=null;
try{g=cv.getContext('2d');}catch(e){g=null;}
if(!g)return false;
var S=spec(id),W=cv.width,Hh=cv.height,t=typeof o.t==='number'?o.t: -1;
g.setTransform(1,0,0,1,0,0);
g.clearRect(0,0,W,Hh);
var ground=Hh*0.9,hgt=Hh*0.7,w=Math.max(3,W*0.072),gap=W*0.19,cx=W/2,tm=(root.performance&&root.performance.now?root.performance.now():0)/1000;
var glowK=S.anim==='flame'&&t>=0?0.7+0.5*flick(tm):1;

g.fillStyle='rgba(0,0,0,0.28)';g.beginPath();g.ellipse(cx,ground+1,gap*1.6,Math.max(2,Hh*0.025),0,0,Math.PI*2);g.fill();
var k=t>=0?Math.min(1,t/0.45):0,ease=1-Math.pow(1-k,3);
var leans=[-0.1*ease,-0.42*ease,0.16*ease];
for(var i=0;i<3;i++){
g.save();g.translate(cx+(i-1)*gap,ground);g.rotate(leans[i]);
drawStump(g,id,w,hgt,S,glowK);g.restore();
}
var th=Math.max(2.5,w*0.55),len=gap*0.98;
for(var b=0;b<2;b++){
var bx=cx+(b-0.5)*gap,by=ground-hgt-th*0.45,rot=0;
if(t>=0){
var tt=Math.max(0,t-0.04),vx=(b?1: -1)*W*(0.55+0.25*b),vy= -Hh*(1.9+0.5*(1-b)),gy=Hh*5.2;
bx+=vx*tt;by+=vy*tt+0.5*gy*tt*tt;rot=(b?1: -1)*tt*11;
if(by>ground-th*0.5)by=ground-th*0.5;
}
g.save();g.translate(bx,by);g.rotate(rot);drawBail(g,id,len,th,S,glowK);g.restore();
}
return true;
}

function play(cv,id){
if(!cv||cv.__playing)return false;
var raf=root.requestAnimationFrame;
if(typeof raf!=='function')return false;
cv.__playing=true;
var t0=null;
function step(ts){
if(t0===null)t0=ts;
var t=(ts-t0)/1000;
if(!cv.isConnected||t>BOWLED_S+0.6){cv.__playing=false;draw(cv,id,{});return;}
draw(cv,id,{t:Math.min(t,BOWLED_S)});
raf(step);
}
raf(step);
return true;
}


(function(){
var C=TC.Coins;
if(!C||typeof C.listen!=='function')return;
C.listen(function(e){if(e&&(e.what==='equip'||e.what==='buy'||e.what==='reload')){try{refresh();}catch(x){}}});
})();
TC.StumpLook={
SPECS:SPECS,BOWLED_S:BOWLED_S,
colAt:colAt,bailCol:bailCol,rings:rings,dims:dims,
apply:apply,refresh:refresh,current:current,
draw:draw,play:play,
BRK:BRK,brickCut:brickCut,hitFx:hitFx,breakState:breakState,
_built:function(){return Object.keys(BUILT);}
};
})(typeof window!=='undefined'?window:globalThis);
