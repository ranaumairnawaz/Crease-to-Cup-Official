/* Matchday Cricket — Verified Real-World Jersey Numbers & Back-Plate Helpers (TC.JerseyNumbers) */
(function(root){
'use strict';
var TC=root.TC=root.TC||{};

function normName(s){
  var t=String(s||'');
  try{if(t.normalize)t=t.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(e){}
  return t.toLowerCase().replace(/['’`´\-.,]/g,' ').replace(/\s+/g,' ').trim();
}
function normCode(s){
  return String(s||'').toUpperCase().replace(/^(W:|PS:|NAT:|TEAM:|LG:|TPL:)+/,'').replace(/-W$/,'').trim();
}
function isWomenTeam(team,player){
  if(player&&(player.g==='f'||player.gender==='f'||player.women))return true;
  if(!team)return false;
  if(team.women||team.g==='f'||team.gender==='f')return true;
  var id=String(team.ref||team.id||team.code||'').toUpperCase();
  return /^W:/.test(id)||/-W$/.test(id)||/^H100W-/.test(id);
}
function validNo(v){
  if(v===null||v===undefined||v==='')return null;
  var s=String(v).trim();
  if(!/^\d+$/.test(s))return null;
  var n=parseInt(s,10);
  if(!isFinite(n)||n<0||n>99)return null;
  return n;
}
function hash(s){
  var h=2166136261>>>0;
  var t=String(s||'');
  for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619);}
  return h>>>0;
}

/* ==================== VERIFIED MEN'S INTERNATIONAL NUMBERS ==================== */
/* Sourced from ICC / Wikipedia / official board squad sheets. */
var MEN_BY_NATION={
  IND:{
    'virat kohli':18,'rohit sharma':45,'suryakumar yadav':63,'axar patel':20,'arshdeep singh':2,
    'abhishek sharma':4,'varun chakravarthy':29,'varun chakaravarthy':29,'tilak varma':72,'hardik pandya':33,
    'shivam dube':25,'sanju samson':9,'shubman gill':77,'harshit rana':22,'kuldeep yadav':23,
    'jasprit bumrah':93,'shreyas iyer':96,'ishan kishan':32,'rinku singh':35,'washington sundar':5,
    'kl rahul':1,'ravi bishnoi':56,'ravindra jadeja':8,'prasidh krishna':24,'mohammed shami':11,
    'nitish kumar reddy':88,'mohammed siraj':73,'jitesh sharma':6,'mayank yadav':44,
    'yashasvi jaiswal':64,'rishabh pant':17,'dhruv jurel':21,'ruturaj gaikwad':31,'mukesh kumar':49,
    'avesh khan':65,'khaleel ahmed':71,'shardul thakur':54,'deepak chahar':90,'yuzvendra chahal':3
  },
  AUS:{
    'pat cummins':30,'adam zampa':88,'josh inglis':47,'nathan ellis':11,'mitchell marsh':8,
    'matthew short':23,'travis head':62,'glenn maxwell':32,'cameron green':41,'xavier bartlett':18,
    'cooper connolly':5,'tim david':15,'alex carey':4,'matt renshaw':7,'marnus labuschagne':33,
    'aaron hardie':20,'josh hazlewood':38,'ben dwarshuis':77,'marcus stoinis':17,'sean abbott':51,
    'matthew kuhnemann':50,'steve smith':49,'steven smith':49,'spencer johnson':44,'mitchell starc':56,
    'jake fraser mcgurk':22,'josh philippe':2,'tanveer sangha':21,'nathan lyon':67,'scott boland':19,
    'usman khawaja':1,'david warner':31,'matthew wade':13,'ashton agar':46
  },
  ENG:{
    'jos buttler':63,'harry brook':88,'adil rashid':95,'jacob bethell':82,'will jacks':85,
    'phil salt':61,'philip salt':61,'jofra archer':22,'sam curran':58,'jamie overton':8,
    'ben duckett':17,'liam dawson':83,'tom banton':98,'brydon carse':92,'liam livingstone':23,
    'jamie smith':39,'joe root':66,'saqib mahmood':25,'luke wood':76,'rehan ahmed':53,
    'jordan cox':77,'matthew potts':35,'josh tongue':56,'mark wood':33,'gus atkinson':37,
    'reece topley':38,'olly stone':26,'moeen ali':18,'ben stokes':55,'zak crawley':6,
    'jonny bairstow':51,'chris woakes':19,'shoaib bashir':67,'ollie pope':80,'jack leach':77
  },
  PAK:{
    'babar azam':56,'mohammad rizwan':16,'shaheen shah afridi':10,'shaheen afridi':10,'salman ali agha':67,
    'agha salman':67,'saim ayub':63,'abrar ahmed':40,'sahibzada farhan':51,'haris rauf':97,
    'mohammad nawaz':21,'fakhar zaman':39,'shadab khan':7,'naseem shah':71,'kamran ghulam':82,
    'usman khan':78,'mohammad wasim jr':74,'mohammad wasim':74,'abdullah shafique':57,'hasan ali':32,
    'faheem ashraf':41,'shan masood':94,'saud shakeel':59,'sarfaraz ahmed':54,'iftikhar ahmed':95,
    'imam ul haq':26,'mohammad amir':5,'imad wasim':9,'zaman khan':87,'sajid khan':68
  },
  RSA:{
    'aiden markram':4,'temba bavuma':11,'kagiso rabada':25,'quinton de kock':12,'david miller':10,
    'heinrich klaasen':45,'lungi ngidi':22,'keshav maharaj':16,'marco jansen':70,'tristan stubbs':30,
    'ryan rickelton':44,'dewald brevis':17,'tony de zorzi':33,'corbin bosch':37,'matthew breetzke':35,
    'reeza hendricks':17,'ottneil baartman':41,'rassie van der dussen':72,'nandre burger':11,
    'gerald coetzee':62,'anrich nortje':20,'tabraiz shamsi':26,'wayne parnell':7,'kyle verreynne':97
  },
  NZL:{
    'kane williamson':22,'trent boult':18,'mitchell santner':74,'daryl mitchell':75,'michael bracewell':4,
    'rachin ravindra':8,'matt henry':21,'will young':32,'glenn phillips':23,'devon conway':88,
    'kyle jamieson':12,'tim seifert':43,'tom latham':48,'ish sodhi':61,'jimmy neesham':25,
    'james neesham':25,'will o rourke':2,'william o rourke':2,'henry nicholls':86,'ben sears':14,
    'finn allen':5,'lockie ferguson':69,'jacob duffy':26,'mark chapman':80,'nathan smith':10,
    'zak foulkes':58,'zakary foulkes':58,'mitchell hay':50,'bevon jacobs':34,'tim southee':38,
    'tom blundell':66,'ajaz patel':24
  },
  SRI:{
    'pathum nissanka':18,'kusal mendis':13,'charith asalanka':72,'wanindu hasaranga':49,'maheesh theekshana':61,
    'kamindu mendis':21,'matheesha pathirana':81,'dasun shanaka':7,'kusal perera':54,'dushmantha chameera':5,
    'dhananjaya de silva':75,'bhanuka rajapaksa':83,'sadeera samarawickrama':23,'avishka fernando':26,
    'dunith wellalage':25,'asitha fernando':77,'nuwan thushara':99,'dilshan madushanka':97,
    'jeffrey vandersay':46,'janith liyanage':66,'binura fernando':70,'chamika karunaratne':29,
    'angelo mathews':69,'dimuth karunaratne':21,'prabath jayasuriya':92,'dinesh chandimal':17
  },
  WIN:{
    'shai hope':4,'nicholas pooran':29,'andre russell':12,'rovman powell':52,'jason holder':98,
    'alzarri joseph':18,'shimron hetmyer':2,'akeal hosein':21,'gudakesh motie':64,'romario shepherd':16,
    'brandon king':53,'roston chase':10,'sherfane rutherford':68,'jayden seales':32,'shamar joseph':70,
    'evin lewis':16,'johnson charles':25,'obed mccoy':61,'fabian allen':97,'matthew forde':5,
    'alick athanaze':28,'justin greaves':66,'kraigg brathwaite':11,'kemar roach':24,'kyle mayers':71
  },
  BAN:{
    'taskin ahmed':3,'towhid hridoy':7,'nasum ahmed':10,'mushfiqur rahim':15,'litton das':16,
    'afif hossain':19,'mahmudullah':30,'tanzim hasan sakib':41,'shoriful islam':47,'mehidy hasan miraz':53,
    'soumya sarkar':59,'shakib al hasan':75,'nurul hasan':81,'mustafizur rahman':90,'hasan mahmud':91,
    'tanzid hasan':97,'najmul hossain shanto':99,'taijul islam':12,'mominul haque':8
  },
  AFG:{
    'rashid khan':19,'rahmanullah gurbaz':21,'ibrahim zadran':18,'sediqullah atal':26,'rahmat shah':8,
    'hashmatullah shahidi':50,'azmatullah omarzai':9,'mohammad nabi':7,'karim janat':11,'gulbadin naib':14,
    'noor ahmad':15,'naveen ul haq':78,'fazalhaq farooqi':5,'mujeeb ur rahman':88,'fareed ahmad':56,
    'najibullah zadran':1,'ikram alikhil':46
  },
  IRE:{
    'paul stirling':1,'harry tector':13,'george dockrell':50,'lorcan tucker':3,'mark adair':32,
    'curtis campher':85,'gareth delany':64,'barry mccarthy':60,'ross adair':15,'josh little':82,
    'joshua little':82,'craig young':44,'graham hume':41,'andrew balbirnie':63,'andy mcbrine':35,
    'ben white':86,'matthew humphreys':10
  },
  ZIM:{
    'sikandar raza':24,'blessing muzarabani':40,'brian bennett':86,'tadiwanashe marumani':49,'ryan burl':54,
    'richard ngarava':39,'brad evans':42,'dion myers':8,'wellington masakadza':11,'wessly madhevere':17,
    'craig ervine':77,'sean williams':14,'brendan taylor':1,'graeme cremer':30,'clive madande':42,'ben curran':57
  },
  NED:{
    'scott edwards':35,'max o dowd':4,'roelof van der merwe':52,'aryan dutt':88,'bas de leede':5,
    'michael levitt':55,'paul van meekeren':47,'teja nidamanuru':25,'vikramjit singh':7,'colin ackermann':48,
    'logan van beek':17,'timm van der gugten':10,'vivian kingma':23,'shariz ahmad':18,'sybrand engelbrecht':72,
    'fred klaassen':12,'wesley barresi':34
  },
  SCO:{
    'richie berrington':44,'george munsey':93,'matthew cross':9,'brandon mcmullen':21,'mark watt':51,
    'michael leask':29,'safyaan sharif':50,'michael jones':49,'brad wheal':58,'chris greaves':13,
    'josh davey':38,'ollie hairs':14
  },
  NAM:{
    'gerhard erasmus':7,'zane green':48,'jj smit':12,'jan frylinck':49,'ruben trumpelmann':70,
    'jan nicol loftie eaton':19,'bernard scholtz':1,'malan kruger':20,'david wiese':96,'ben shikongo':47
  },
  USA:{
    'monank patel':1,'saurabh netravalkar':20,'aaron jones':85,'andries gous':68,'steven taylor':8,
    'harmeet singh':27,'nosthush kenjige':64,'jasdeep singh':59,'ali khan':23,'milind kumar':14,
    'saiteja mukkamalla':43,'shadley van schalkwyk':89
  },
  NEP:{
    'rohit paudel':17,'dipendra singh airee':45,'sandeep lamichhane':25,'sompal kami':10,'karan kc':33,
    'kushal bhurtel':14,'gulsan jha':15,'lalit rajbanshi':27
  },
  CAN:{'saad bin zafar':20,'nicholas kirton':7,'navneet dhaliwal':33},
  UAE:{'muhammad waseem':10,'aayan afzal khan':29,'junaid siddique':50},
  OMA:{'jatinder singh':12,'aqib ilyas':8,'bilal khan':85},
  PNG:{'assad vala':42,'charles amini':7,'tony ura':21,'norman vanua':77},
  ITA:{'wayne madsen':77,'joe burns':85,'grant stewart':99}
};

/* ==================== VERIFIED WOMEN'S INTERNATIONAL NUMBERS ==================== */
var WOMEN_BY_NATION={
  IND:{
    'harmanpreet kaur':23,'smriti mandhana':18,'deepti sharma':6,'jemimah rodrigues':5,'shafali verma':17,
    'richa ghosh':13,'renuka singh':10,'renuka singh thakur':10,'harleen deol':33,'radha yadav':21,
    'sneh rana':36,'amanjot kaur':30,'arundhati reddy':20,'yastika bhatia':11,'shreyanka patil':31,
    'pratika rawal':64,'pooja vastrakar':34
  },
  AUS:{
    'alyssa healy':77,'ellyse perry':8,'beth mooney':6,'ashleigh gardner':63,'tahlia mcgrath':32,
    'annabel sutherland':14,'megan schutt':3,'alana king':27,'phoebe litchfield':18,'georgia wareham':35,
    'kim garth':34,'sophie molineux':23,'darcie brown':5,'grace harris':48,'nicola carey':16,
    'georgia voll':13,'meg lanning':17
  },
  ENG:{
    'nat sciver brunt':39,'natalie sciver brunt':39,'heather knight':5,'sophie ecclestone':19,
    'danni wyatt hodge':28,'danni wyatt':28,'danielle wyatt':28,'amy jones':40,'charlie dean':24,
    'lauren bell':63,'kate cross':16,'alice capsey':64,'sophia dunkley':47,'freya kemp':73,
    'maia bouchier':14,'sarah glenn':23,'linsey smith':50
  },
  NZL:{
    'sophie devine':77,'suzie bates':23,'amelia kerr':48,'melie kerr':48,'maddy green':5
  },
  RSA:{
    'laura wolvaardt':14,'marizanne kapp':7,'chloe tryon':25,'sune luus':96,'tazmin brits':1,
    'nadine de klerk':32,'nonkululeko mlaba':28,'ayabonga khaka':99,'sinalo jafta':10,
    'anneke bosch':27,'annerie dercksen':77,'masabata klaas':5,'tumi sekhukhune':12
  },
  PAK:{
    'fatima sana':14,'nida dar':8,'muneeba ali':17,'sidra amin':31
  },
  SRI:{
    'chamari athapaththu':58
  },
  WIN:{
    'hayley matthews':50,'deandra dottin':5,'stafanie taylor':7
  },
  BAN:{
    'nigar sultana joty':1,'nigar sultana':1,'marufa akter':90,'nahida akter':32,'fargana hoque':99,'ritu moni':88
  },
  IRE:{
    'gaby lewis':66,'orla prendergast':10
  },
  SCO:{
    'kathryn bryce':17,'sarah bryce':6
  }
};

/* ==================== ICONIC / RETIRED LEGENDS ==================== */
var ICONIC={
  'sachin tendulkar':10,'ms dhoni':7,'mahendra singh dhoni':7,'shane warne':23,
  'muttiah muralitharan':8,'brian lara':9,'ricky ponting':14,'jacques kallis':3,
  'ab de villiers':17,'dale steyn':8,'wasim akram':3,'rahul dravid':19,
  'sourav ganguly':99,'anil kumble':37,'yuvraj singh':12,'virender sehwag':44,
  'kumar sangakkara':11,'mahela jayawardene':27,'chris gayle':45,'brendon mccullum':42,
  'michael hussey':48,'kevin pietersen':24,'andrew flintoff':11,'james anderson':9,
  'stuart broad':8,'adam gilchrist':18,'glenn mcgrath':11,'brett lee':58,
  'mitchell johnson':25,'michael clarke':23,'shoaib akhtar':14,'saeed anwar':19,
  'inzamam ul haq':8,'waqar younis':99,'sanath jayasuriya':7,'lasith malinga':99,
  'graeme smith':15,'shaun pollock':7,'alastair cook':26,'eoin morgan':16,
  'ross taylor':3,'daniel vettori':11,'stephen fleming':7,'zaheer khan':34,
  'harbhajan singh':3,'suresh raina':3,'gautam gambhir':5,'shikhar dhawan':25,
  'ravichandran ashwin':99,'cheteshwar pujara':25,'ajinkya rahane':27,'jhulan goswami':25,
  'mithali raj':3,'elise perry':8,'meg lanning':17,'charlotte edwards':23
};

/* Flat cross-nation maps for franchise leagues / World XI / Draft */
var MEN_FLAT={};
Object.keys(MEN_BY_NATION).forEach(function(nat){
  var m=MEN_BY_NATION[nat];
  Object.keys(m).forEach(function(k){if(MEN_FLAT[k]===undefined)MEN_FLAT[k]=m[k];});
});
var WOMEN_FLAT={};
Object.keys(WOMEN_BY_NATION).forEach(function(nat){
  var m=WOMEN_BY_NATION[nat];
  Object.keys(m).forEach(function(k){if(WOMEN_FLAT[k]===undefined)WOMEN_FLAT[k]=m[k];});
});

function lookupRegistry(player,team){
  if(!player||!player.name)return null;
  var nm=normName(player.name);
  if(!nm)return null;
  var origNm=player._origName?normName(player._origName):'';
  var women=isWomenTeam(team,player);
  var nat=normCode(player._nation||(team&&(team.nation||team.code||team.id))||'');
  var cands=origNm&&origNm!==nm?[nm,origNm]:[nm];
  for(var i=0;i<cands.length;i++){
    var k=cands[i];
    if(women){
      if(nat&&WOMEN_BY_NATION[nat]&&WOMEN_BY_NATION[nat][k]!==undefined)return{no:WOMEN_BY_NATION[nat][k],src:'verified'};
      if(WOMEN_FLAT[k]!==undefined)return{no:WOMEN_FLAT[k],src:'verified'};
    }else{
      if(nat&&MEN_BY_NATION[nat]&&MEN_BY_NATION[nat][k]!==undefined)return{no:MEN_BY_NATION[nat][k],src:'verified'};
      if(MEN_FLAT[k]!==undefined)return{no:MEN_FLAT[k],src:'verified'};
    }
    if(ICONIC[k]!==undefined)return{no:ICONIC[k],src:'iconic'};
  }
  return null;
}

/* ==================== SHIRT NAME FORMATTING ==================== */
var PARTICLES={de:1,du:1,van:1,von:1,la:1,le:1,el:1,al:1,ul:1,ben:1,bin:1,st:1,mc:1,mac:1,o:1};
function shirtNameFor(player){
  if(!player)return'';
  if(typeof player.shirtName==='string'&&player.shirtName.trim()){
    return cleanShirtName(player.shirtName);
  }
  var full=String(player.name||'').trim();
  if(!full){
    return cleanShirtName(player.short||'');
  }
  var parts=full.replace(/\s+/g,' ').split(' ');
  if(parts.length===1)return cleanShirtName(parts[0]);
  var last=parts[parts.length-1];
  // Handle "Jr" / "Sr" / "II" suffix
  if(/^(jr\.?|sr\.?|ii|iii|iv)$/i.test(last)&&parts.length>=2){
    last=parts[parts.length-2];
  }
  // Keep multi-word surname like "de Kock" or "van der Dussen" compactly
  if(parts.length>=3){
    var prev=normName(parts[parts.length-2]);
    if(prev==='der'&&parts.length>=4){
      var prev2=parts[parts.length-3];
      var trio=prev2+' '+parts[parts.length-2]+' '+last;
      if(trio.length<=14)return cleanShirtName(trio);
      var duoDer=parts[parts.length-2]+' '+last;
      if(duoDer.length<=14)return cleanShirtName(duoDer);
    }else if(PARTICLES[prev]){
      var duo=parts[parts.length-2]+' '+last;
      if(duo.length<=14)return cleanShirtName(duo);
    }
  }
  return cleanShirtName(last);
}
function cleanShirtName(s){
  var t=String(s||'');
  try{if(t.normalize)t=t.normalize('NFD').replace(/[\u0300-\u036f]/g,'');}catch(e){}
  return t.toUpperCase().replace(/[^A-Z0-9 '\-]/g,'').replace(/\s+/g,' ').trim().slice(0,14);
}

/* ==================== DETERMINISTIC COLLISION-FREE AUTO NUMBER ==================== */
function deterministicAuto(player,team,taken){
  var nm=normName((player&&(player._origName||player.name))||'player');
  var tk=normCode(team&&(team.id||team.code||team.name)||'');
  var pool=[];
  // Realistic athletic squad numbers (favor 1–99, skip 0 unless custom)
  var seed=hash('jersey|'+tk+'|'+nm);
  var start=(seed%99)+1;
  for(var off=0;off<99;off++){
    var cand=((start-1+off)%99)+1;
    if(!taken||!taken[cand])return cand;
    pool.push(cand);
  }
  return start;
}

function teamTakenMap(team,excludePlayer){
  var taken={};
  if(!team||!Array.isArray(team.players))return taken;
  var exId=excludePlayer&&excludePlayer.id?String(excludePlayer.id):'';
  var exNm=excludePlayer?normName(excludePlayer.name):'';
  for(var i=0;i<team.players.length;i++){
    var p=team.players[i];
    if(!p)continue;
    if((exId&&String(p.id||'')===exId)||(exNm&&normName(p.name)===exNm))continue;
    var cust=validNo(p.shirtNo!==undefined?p.shirtNo:p.jerseyNo!==undefined?p.jerseyNo:p.number);
    if(cust!==null){taken[cust]=true;continue;}
    var reg=lookupRegistry(p,team);
    if(reg)taken[reg.no]=true;
  }
  return taken;
}

function pickUnused(players,team){
  var taken={};
  var list=Array.isArray(players)?players:(team&&Array.isArray(team.players)?team.players:[]);
  for(var i=0;i<list.length;i++){
    var p=list[i];
    if(!p)continue;
    var cust=validNo(p.shirtNo!==undefined?p.shirtNo:p.jerseyNo!==undefined?p.jerseyNo:p.number);
    if(cust!==null){taken[cust]=true;continue;}
    var reg=lookupRegistry(p,team);
    if(reg)taken[reg.no]=true;
  }
  // Prefer classic 1–99 squad numbers
  for(var n=1;n<=99;n++)if(!taken[n])return n;
  return 0;
}

/* ==================== PUBLIC RESOLVER: CUSTOM > VERIFIED > ICONIC > AUTO ==================== */
function resolve(player,team,opts){
  opts=opts||{};
  var customNo=player?validNo(player.shirtNo!==undefined?player.shirtNo:player.jerseyNo!==undefined?player.jerseyNo:player.number):null;
  var sName=shirtNameFor(player);
  if(customNo!==null){
    var cSrc=player._shirtSrc==='verified'?'verified':player._shirtSrc==='iconic'?'iconic':player._shirtSrc==='auto'?'auto':'custom';
    return{shirtNo:customNo,shirtName:sName,src:cSrc};
  }
  var reg=lookupRegistry(player,team);
  if(reg){
    return{shirtNo:reg.no,shirtName:sName,src:reg.src};
  }
  var taken=opts.taken||teamTakenMap(team,player);
  var autoNo=deterministicAuto(player,team,taken);
  return{shirtNo:autoNo,shirtName:sName,src:'auto'};
}

function isVerified(player,team){
  var r=lookupRegistry(player,team);
  return !!r&&r.src==='verified';
}

/* ==================== HIGH-CONTRAST INK SOLVER ==================== */
function hexToRgb(hex){
  var s=String(hex||'').replace('#','').trim();
  if(s.length===3)s=s[0]+s[0]+s[1]+s[1]+s[2]+s[2];
  if(!/^[0-9a-fA-F]{6}$/.test(s))return[46,111,216];
  return[parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16)];
}
function relLum(hex){
  var c=hexToRgb(hex).map(function(v){
    v/=255;
    return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);
  });
  return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];
}
function contrastRatio(a,b){
  var l1=relLum(a),l2=relLum(b);
  var hi=Math.max(l1,l2),lo=Math.min(l1,l2);
  return (hi+0.05)/(lo+0.05);
}
function contrastInk(shirtHex,accentHex,trimHex,design){
  var S=typeof shirtHex==='string'&&shirtHex?shirtHex:'#2E6FD8';
  var A=typeof accentHex==='string'&&accentHex?accentHex:'#F4C430';
  var T=typeof trimHex==='string'&&trimHex?trimHex:'#F7F5EF';
  if(design==='whites'){
    // Classic Test cricket dark ink on cream/white shirt
    var darkCand=['#14213D','#161922',A];
    var best=darkCand[0];
    if(contrastRatio(S,A)>=4.5)best=A;
    else if(contrastRatio(S,'#161922')>contrastRatio(S,best))best='#161922';
    return{fill:best,outline:contrastRatio(best,S)>5?'rgba(255,255,255,0.22)':'#FFFFFF',nameFill:best,isWhites:true};
  }
  var cands=[T,'#FFFFFF','#11151C',A];
  var bestFg='#FFFFFF',bestCr=0;
  for(var i=0;i<cands.length;i++){
    var cr=contrastRatio(S,cands[i]);
    // Slight preference for crisp white/dark over garish mid-tone accent unless accent has strong contrast
    var bonus=(cands[i]==='#FFFFFF'||cands[i]==='#11151C')?0.35:(cands[i]===T?0.2:0);
    if(cr+bonus>bestCr){bestCr=cr+bonus;bestFg=cands[i];}
  }
  // Keyline outline picks contrasting border between trim/accent and dark/light backing
  var fgIsLight=relLum(bestFg)>0.42;
  var outline=fgIsLight?'rgba(10,14,22,0.72)':'rgba(255,255,255,0.68)';
  if(contrastRatio(bestFg,T)>=3.2&&contrastRatio(S,T)>=1.8)outline=T;
  else if(contrastRatio(bestFg,A)>=3.2&&contrastRatio(S,A)>=1.8)outline=A;
  return{fill:bestFg,outline:outline,nameFill:bestFg,isWhites:false};
}

function audit(teams){
  var out={total:0,verified:0,iconic:0,auto:0,custom:0,unnumbered:0};
  var list=Array.isArray(teams)?teams:[];
  for(var ti=0;ti<list.length;ti++){
    var tm=list[ti];
    if(!tm||!Array.isArray(tm.players))continue;
    var taken={};
    for(var pi=0;pi<tm.players.length;pi++){
      var p=tm.players[pi];
      if(!p)continue;
      var r=resolve(p,tm,{taken:taken});
      taken[r.shirtNo]=true;
      out.total++;
      if(r.shirtNo===null||r.shirtNo===undefined||r.shirtNo==='')out.unnumbered++;
      if(out[r.src]!==undefined)out[r.src]++;
    }
  }
  return out;
}

TC.JerseyNumbers={
  MEN_BY_NATION:MEN_BY_NATION,
  WOMEN_BY_NATION:WOMEN_BY_NATION,
  ICONIC:ICONIC,
  resolve:resolve,
  shirtNameFor:shirtNameFor,
  cleanShirtName:cleanShirtName,
  pickUnused:pickUnused,
  contrastInk:contrastInk,
  contrastRatio:contrastRatio,
  isVerified:isVerified,
  validNo:validNo,
  normName:normName,
  audit:audit
};
})(typeof window!=='undefined'?window:globalThis);
