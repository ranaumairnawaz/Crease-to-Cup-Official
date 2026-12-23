/* Representative / All-Star Teams & Scalable Regional Player Pools (TC.RepTeams)
 * Adds: World XI, Asia XI, Africa XI, Europe XI, Oceania XI, Americas XI
 * Default 20-player balanced squads referencing real existing player IDs from TC.RealData.
 * Persists custom 20-player squad edits to localStorage ('ctc.repSquads.v1').
 */
(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='ctc.repSquads.v1';
var MAX_SQUAD=20;

/* Scalable country -> region mapping (covers all 22 RD nations + associate expansion) */
var REGION_MAP={
  /* Asia */
  IND:'ASIA',PAK:'ASIA',SRI:'ASIA',SL:'ASIA',BAN:'ASIA',AFG:'ASIA',NEP:'ASIA',UAE:'ASIA',OMA:'ASIA',HKG:'ASIA',MAL:'ASIA',BHR:'ASIA',KWT:'ASIA',QAT:'ASIA',
  /* Africa */
  RSA:'AFRICA',SA:'AFRICA',ZIM:'AFRICA',NAM:'AFRICA',UGA:'AFRICA',KEN:'AFRICA',TAN:'AFRICA',NGA:'AFRICA',
  /* Europe */
  ENG:'EUROPE',IRE:'EUROPE',SCO:'EUROPE',NED:'EUROPE',ITA:'EUROPE',JER:'EUROPE',GER:'EUROPE',DEN:'EUROPE',
  /* Oceania */
  AUS:'OCEANIA',NZL:'OCEANIA',NZ:'OCEANIA',PNG:'OCEANIA',FIJ:'OCEANIA',VAN:'OCEANIA',
  /* Americas */
  WIN:'AMERICAS',WI:'AMERICAS',USA:'AMERICAS',CAN:'AMERICAS',BER:'AMERICAS',ARG:'AMERICAS',BRA:'AMERICAS',CAY:'AMERICAS'
};

var REGION_LABEL={
  WORLD:'All Nations',
  ASIA:'Asia',
  AFRICA:'Africa',
  EUROPE:'Europe',
  OCEANIA:'Oceania',
  AMERICAS:'Americas'
};

/* Distinct kits, codes, colors, and home grounds for the 6 Representative Teams */
var REP_DEFS=[
  {
    id:'REP-WLD',code:'WLD',abbr:'WLD',name:'World XI',short:'WORLD XI',region:'WORLD',
    stadium:'lords',ground:'Lord\'s Cricket Ground',city:'Global',strength:94,
    kit:{primary:'#0F172A',secondary:'#F5C430',trim:'#2CE0D4',pants:'#0F172A',cap:'#F5C430',pattern:'diagonal',badgeBg:'#0F172A',badgeFg:'#F5C430'},
    badge:{bg:'#0F172A',fg:'#F5C430',ring:'#2CE0D4',motif:'globe'}
  },
  {
    id:'REP-ASI',code:'ASI',abbr:'ASI',name:'Asia XI',short:'ASIA XI',region:'ASIA',
    stadium:'colombo',ground:'Dubai / Asia Neutral',city:'Asia',strength:92,
    kit:{primary:'#D9480F',secondary:'#0E5A68',trim:'#FFD43B',pants:'#0B323A',cap:'#D9480F',pattern:'stripes',badgeBg:'#0E5A68',badgeFg:'#FFD43B'},
    badge:{bg:'#D9480F',fg:'#FFD43B',ring:'#0E5A68',motif:'sun'}
  },
  {
    id:'REP-AFR',code:'AFR',abbr:'AFR',name:'Africa XI',short:'AFRICA XI',region:'AFRICA',
    stadium:'capetown',ground:'Newlands, Cape Town',city:'Africa',strength:88,
    kit:{primary:'#0B6E4F',secondary:'#F5C430',trim:'#161D22',pants:'#084C37',cap:'#F5C430',pattern:'chevron',badgeBg:'#0B6E4F',badgeFg:'#F5C430'},
    badge:{bg:'#0B6E4F',fg:'#F5C430',ring:'#2CE0D4',motif:'shield'}
  },
  {
    id:'REP-EUR',code:'EUR',abbr:'EUR',name:'Europe XI',short:'EUROPE XI',region:'EUROPE',
    stadium:'lords',ground:'The Oval, London',city:'Europe',strength:89,
    kit:{primary:'#1E3A8A',secondary:'#38BDF8',trim:'#E2E8F0',pants:'#0F1E4A',cap:'#1E3A8A',pattern:'sash',badgeBg:'#1E3A8A',badgeFg:'#38BDF8'},
    badge:{bg:'#1E3A8A',fg:'#E2E8F0',ring:'#38BDF8',motif:'stars'}
  },
  {
    id:'REP-OCE',code:'OCE',abbr:'OCE',name:'Oceania XI',short:'OCEANIA XI',region:'OCEANIA',
    stadium:'melbourne',ground:'MCG, Melbourne',city:'Oceania',strength:91,
    kit:{primary:'#0B5D6B',secondary:'#F2C230',trim:'#FFFFFF',pants:'#083E47',cap:'#F2C230',pattern:'split',badgeBg:'#0B5D6B',badgeFg:'#F2C230'},
    badge:{bg:'#0B5D6B',fg:'#F2C230',ring:'#FFFFFF',motif:'wave'}
  },
  {
    id:'REP-AME',code:'AME',abbr:'AME',name:'Americas XI',short:'AMERICAS XI',region:'AMERICAS',
    stadium:'bridgetown',ground:'Kensington Oval',city:'Americas',strength:87,
    kit:{primary:'#7F1D3A',secondary:'#38BDF8',trim:'#F5C430',pants:'#4C1023',cap:'#7F1D3A',pattern:'band',badgeBg:'#7F1D3A',badgeFg:'#F5C430'},
    badge:{bg:'#7F1D3A',fg:'#F5C430',ring:'#38BDF8',motif:'diamond'}
  }
];

var DEF_MAP={};
REP_DEFS.forEach(function(d){DEF_MAP[d.id]=d;});

function normId(id){
  if(!id)return'';
  var s=String(id).trim().toUpperCase();
  if(s.indexOf('PS:')===0)s=s.slice(3);
  if(s.indexOf('REP:')===0)s='REP-'+s.slice(4);
  if(s==='WLD'||s==='WORLD'||s==='WORLD-XI'||s==='REP-WORLD')return'REP-WLD';
  if(s==='ASI'||s==='ASIA'||s==='ASIA-XI'||s==='REP-ASIA')return'REP-ASI';
  if(s==='AFR'||s==='AFRICA'||s==='AFRICA-XI')return'REP-AFR';
  if(s==='EUR'||s==='EUROPE'||s==='EUROPE-XI')return'REP-EUR';
  if(s==='OCE'||s==='OCEANIA'||s==='OCEANIA-XI')return'REP-OCE';
  if(s==='AME'||s==='AMERICAS'||s==='AMERICAS-XI')return'REP-AME';
  return s;
}

function isRep(id){
  return!!DEF_MAP[normId(id)];
}

function defOf(id){
  return DEF_MAP[normId(id)]||null;
}

function regionOf(code){
  var c=String(code||'').toUpperCase().replace(/^NAT:/,'');
  return REGION_MAP[c]||'WORLD';
}

/* Attach .region property cleanly onto TC.RealData & TC.Data countries */
function annotateRegions(){
  try{
    var RD=TC.RealData;
    if(RD&&RD.nations){
      Object.keys(RD.nations).forEach(function(code){
        var n=RD.nations[code];
        if(n&&typeof n==='object'&&!n.region)n.region=regionOf(code);
      });
    }
    var D=TC.Data;
    if(D&&typeof D.nationalTeams==='function'){
      (D.nationalTeams()||[]).forEach(function(t){
        if(t&&!t.region)t.region=regionOf(t.code||t.id);
      });
    }
  }catch(e){}
}

function nationsInRegion(region){
  var RD=TC.RealData;
  var r=String(region||'WORLD').toUpperCase();
  var codes=RD&&RD.nations?Object.keys(RD.nations):Object.keys(REGION_MAP);
  var out=[];
  var seen={};
  codes.forEach(function(c){
    var u=String(c).toUpperCase();
    if(seen[u])return;
    seen[u]=true;
    if(r==='WORLD'||regionOf(u)===r)out.push(u);
  });
  out.sort();
  return out;
}

function storage(){
  try{if(root.localStorage)return root.localStorage;}catch(e){}
  return null;
}

function readStore(){
  try{
    var st=storage();
    var raw=st?st.getItem(KEY):null;
    var o=raw?JSON.parse(raw):null;
    return o&&typeof o==='object'&&o.squads?o:{v:1,squads:{}};
  }catch(e){return{v:1,squads:{}};}
}

function writeStore(o){
  try{
    var st=storage();
    if(!st)return false;
    st.setItem(KEY,JSON.stringify({v:1,squads:o.squads||{}}));
    return true;
  }catch(e){return false;}
}

function batRating(p){
  var b=p&&p.ratings&&p.ratings.bat;
  if(!b)return 50;
  return ((b.timing||50)+(b.power||50)+(b.placement||50)+(b.vsPace||50)+(b.vsSpin||50))/5;
}
function bowlRating(p){
  var b=p&&p.ratings&&p.ratings.bowl;
  if(!b)return 30;
  return ((b.accuracy||30)+(b.pace||30)+(b.movement||30)+(b.variation||30))/4;
}
function playerOvr(p){
  var bt=batRating(p),bl=bowlRating(p),r=String((p&&p.role)||'').toLowerCase();
  if(r==='allrounder')return Math.round(bt*0.56+bl*0.44+(p.star?4:0));
  if(r==='bowler'||r==='bowl')return Math.round(bl*0.78+bt*0.22+(p.star?4:0));
  if(r==='keeper'||r==='wk')return Math.round(bt*0.86+((p.ratings&&p.ratings.field&&p.ratings.field.catching)||65)*0.14+(p.star?4:0));
  return Math.round(bt*0.9+bl*0.1+(p.star?4:0));
}
function roleGroup(p){
  var r=String((p&&p.role)||'').toLowerCase();
  if(r==='keeper'||r==='wk'||p&&p.keeper)return'WK';
  if(r==='allrounder'||r==='ar')return'AR';
  if(r==='bowler'||r==='bowl')return'BOWL';
  return'BAT';
}
function isSpinner(p){
  var b=String((p&&p.bowl)||'').toLowerCase();
  var t=String((p&&p.bowlType)||'').toUpperCase();
  return b.indexOf('spin')>=0||t==='OB'||t==='LB'||t==='SLA'||t==='SLC'||t==='OFF'||t==='LEG';
}

/* Index every real current international player by exact ID (no duplicate entities) */
var _idxCache=null;
function playerIndex(){
  var RD=TC.RealData;
  if(!RD||!RD.nations)return{byId:{},list:[]};
  if(_idxCache)return _idxCache;
  annotateRegions();
  var byId={},list=[];
  Object.keys(RD.nations).forEach(function(code){
    var nat=RD.nations[code];
    var arr=nat&&Array.isArray(nat.players)?nat.players:[];
    var reg=regionOf(code);
    arr.forEach(function(raw){
      if(!raw||!raw.id)return;
      if(byId[raw.id])return;
      /* Keep direct reference to original stats/ratings/id, annotate nation/region metadata only */
      var entry={
        id:raw.id,
        raw:raw,
        nation:raw.nation||code,
        region:reg,
        role:roleGroup(raw),
        spin:isSpinner(raw),
        bat:Math.round(batRating(raw)),
        bowl:Math.round(bowlRating(raw)),
        ovr:playerOvr(raw)
      };
      byId[raw.id]=entry;
      list.push(entry);
    });
  });
  list.sort(function(a,b){return b.ovr-a.ovr;});
  _idxCache={byId:byId,list:list};
  return _idxCache;
}

function toGamePlayer(entry){
  if(!entry||!entry.raw)return null;
  var D=TC.Data;
  var raw=entry.raw;
  var pl=null;
  try{
    if(D&&typeof D.realPlayer==='function')pl=D.realPlayer(raw);
  }catch(e){pl=null;}
  if(!pl){
    pl={
      id:raw.id,name:raw.name,short:raw.short||String(raw.name||'').split(/\s+/).pop().toUpperCase(),
      role:raw.role==='keeper'?'keeper':raw.role==='allrounder'?'allrounder':raw.role==='bowler'?'bowler':'batter',
      bat:raw.bat||'R',arm:raw.arm||'R',bowl:raw.bowl||null,bowlType:raw.bowlType||null,
      ratings:raw.ratings,stats:raw.stats,look:raw.look,star:!!raw.star,keeper:raw.role==='keeper'
    };
  }
  /* Always preserve exact canonical ID, role, bowling info, and original stats reference */
  pl.id=raw.id;
  if(raw.role)pl.role=raw.role;
  if(raw.bowl&&!pl.bowl)pl.bowl=raw.bowl;
  if(raw.bowlType&&!pl.bowlType)pl.bowlType=raw.bowlType;
  if(raw.stats&&!pl.stats)pl.stats=raw.stats;
  if(raw.ratings&&!pl.ratings)pl.ratings=raw.ratings;
  if(raw.role==='keeper')pl.keeper=true;
  pl.nation=entry.nation;
  pl._nation=entry.nation;
  pl.region=entry.region;
  return pl;
}

/* Pick a balanced 20-player default squad from real players in the region */
function defaultSquadIds(id){
  var def=defOf(id);
  if(!def)return[];
  var idx=playerIndex();
  var pool=idx.list.filter(function(e){
    return def.region==='WORLD'||e.region===def.region;
  });
  if(!pool.length)return[];

  var picked={},out=[];
  function take(pred,need,capPerNation){
    var added=0;
    for(var i=0;i<pool.length&&out.length<MAX_SQUAD&&added<need;i++){
      var e=pool[i];
      if(picked[e.id])continue;
      if(!pred(e))continue;
      if(capPerNation){
        var cnt=0;
        for(var j=0;j<out.length;j++){if(idx.byId[out[j]]&&idx.byId[out[j]].nation===e.nation)cnt++;}
        if(cnt>=capPerNation)continue;
      }
      picked[e.id]=true;
      out.push(e.id);
      added++;
    }
  }

  /* Encourage multi-nation representation (especially for World XI & Asia XI) */
  var natCap=def.region==='WORLD'?3:(def.region==='ASIA'?6:(def.region==='EUROPE'?8:10));

  take(function(e){return e.role==='WK';},2,natCap);
  take(function(e){return e.role==='BOWL'&&!e.spin;},4,natCap);
  take(function(e){return e.role==='BOWL'&&e.spin;},3,natCap);
  take(function(e){return e.role==='AR';},4,natCap);
  take(function(e){return e.role==='BAT';},7,natCap);
  /* Fill any remaining slots (up to 20) with best available players regardless of nation cap */
  take(function(){return true;},MAX_SQUAD-out.length,0);
  /* Final safety pass if region pool has < 20 */
  return out.slice(0,MAX_SQUAD);
}

function getSquadIds(id){
  var nid=normId(id);
  if(!DEF_MAP[nid])return[];
  var st=readStore();
  var saved=st.squads[nid];
  var idx=playerIndex();
  if(Array.isArray(saved)&&saved.length>=11){
    var valid=[];
    var seen={};
    saved.forEach(function(pid){
      var e=idx.byId[pid];
      var def=DEF_MAP[nid];
      if(e&&!seen[pid]&&(def.region==='WORLD'||e.region===def.region)){
        seen[pid]=true;
        valid.push(pid);
      }
    });
    if(valid.length>=11)return valid.slice(0,MAX_SQUAD);
  }
  return defaultSquadIds(nid);
}

function setSquadIds(id,ids){
  var nid=normId(id);
  var def=DEF_MAP[nid];
  if(!def||!Array.isArray(ids))return false;
  var idx=playerIndex();
  var clean=[],seen={};
  ids.forEach(function(pid){
    var e=idx.byId[pid];
    if(e&&!seen[pid]&&(def.region==='WORLD'||e.region===def.region)&&clean.length<MAX_SQUAD){
      seen[pid]=true;
      clean.push(pid);
    }
  });
  if(clean.length<11)return false;
  var st=readStore();
  st.squads[nid]=clean;
  var ok=writeStore(st);
  /* Keep TC.QPMatch cache fresh */
  try{if(TC.QPMatch&&typeof TC.QPMatch.refresh==='function')TC.QPMatch.refresh();}catch(e){}
  return ok;
}

function swapSquadPlayer(id,outId,inId){
  var nid=normId(id);
  var def=DEF_MAP[nid];
  if(!def||!outId||!inId||outId===inId)return false;
  var idx=playerIndex();
  var inE=idx.byId[inId];
  if(!inE||(def.region!=='WORLD'&&inE.region!==def.region))return false;
  var ids=getSquadIds(nid);
  var pos=ids.indexOf(outId);
  if(pos<0||ids.indexOf(inId)>=0)return false;
  ids[pos]=inId;
  return setSquadIds(nid,ids);
}

function resetSquad(id){
  var nid=normId(id);
  if(!DEF_MAP[nid])return false;
  var st=readStore();
  delete st.squads[nid];
  var ok=writeStore(st);
  /* Also clear any saved SquadXI order for this rep team so fresh default XI is built */
  try{
    if(TC.SquadXI&&typeof TC.SquadXI.resetTeam==='function')TC.SquadXI.resetTeam(nid);
  }catch(e){}
  try{if(TC.QPMatch&&typeof TC.QPMatch.refresh==='function')TC.QPMatch.refresh();}catch(e){}
  return ok;
}

function isCustomSquad(id){
  var nid=normId(id);
  var st=readStore();
  return!!(Array.isArray(st.squads[nid])&&st.squads[nid].length>=11);
}

/* Query eligible players from database filtered by region, countries, role, and search text */
function eligiblePlayers(id,filters){
  var def=defOf(id);
  if(!def)return[];
  filters=filters||{};
  var idx=playerIndex();
  var countries=Array.isArray(filters.countries)&&filters.countries.length?filters.countries.map(function(c){return String(c).toUpperCase();}):null;
  var role=filters.role?String(filters.role).toUpperCase():'ALL';
  var q=String(filters.search||'').toLowerCase().trim();
  var squadSet={};
  if(filters.excludeIds){
    filters.excludeIds.forEach(function(pid){squadSet[pid]=true;});
  }
  return idx.list.filter(function(e){
    if(def.region!=='WORLD'&&e.region!==def.region)return false;
    if(countries&&countries.indexOf(e.nation)<0)return false;
    if(role!=='ALL'&&e.role!==role)return false;
    if(q){
      var hay=(e.raw.name+' '+e.nation+' '+e.role+' '+(e.raw.bowl||'')).toLowerCase();
      if(hay.indexOf(q)<0)return false;
    }
    if(filters.excludeInSquad&&squadSet[e.id])return false;
    return true;
  }).map(function(e){
    return{
      id:e.id,
      name:e.raw.name,
      short:e.raw.short,
      nation:e.nation,
      region:e.region,
      role:e.role,
      spin:e.spin,
      bat:e.bat,
      bowl:e.bowl,
      ovr:e.ovr,
      star:!!e.raw.star,
      bowlStyle:e.raw.bowl||'',
      inSquad:!!squadSet[e.id],
      player:toGamePlayer(e)
    };
  });
}

function buildTeam(id){
  var nid=normId(id);
  var def=DEF_MAP[nid];
  if(!def)return null;
  var idx=playerIndex();
  var ids=getSquadIds(nid);
  var players=ids.map(function(pid){return idx.byId[pid]?toGamePlayer(idx.byId[pid]):null;}).filter(Boolean);
  if(!players.length)return null;
  return{
    id:def.id,
    code:def.code,
    abbr:def.abbr,
    name:def.name,
    short:def.short,
    region:def.region,
    regionLabel:REGION_LABEL[def.region]||def.region,
    isRep:true,
    rep:true,
    maxSquad:MAX_SQUAD,
    intl:false,
    franchise:false,
    stadium:def.stadium,
    ground:def.ground,
    city:def.city,
    strength:def.strength,
    kit:{primary:def.kit.primary,secondary:def.kit.secondary,trim:def.kit.trim,pants:def.kit.pants,cap:def.kit.cap,pattern:def.kit.pattern},
    badge:{bg:def.badge.bg,fg:def.badge.fg,ring:def.badge.ring,motif:def.badge.motif},
    players:players,
    squadIds:ids.slice()
  };
}

function repSides(){
  return REP_DEFS.map(function(d){
    return{
      id:d.id,
      code:d.code,
      abbr:d.abbr,
      name:d.name,
      short:d.short,
      flag:null,
      region:d.region,
      isRep:true,
      stadium:d.stadium,
      ground:d.ground,
      city:d.city,
      kit:d.kit,
      badge:d.badge,
      set:'rep',
      group:'rep',
      groupLabel:'ALL-STARS · REPRESENTATIVE XI',
      tag:d.region==='WORLD'?'WORLD ALL-STARS':d.region+' ALL-STARS'
    };
  });
}

function emblemSvg(id,size){
  var def=defOf(id);
  if(!def)return'';
  var s=size||32,b=def.badge;
  var inner='';
  if(b.motif==='globe'){
    inner='<circle cx="20" cy="20" r="10" fill="none" stroke="'+b.fg+'" stroke-width="1.8"/>'+
          '<ellipse cx="20" cy="20" rx="4.5" ry="10" fill="none" stroke="'+b.ring+'" stroke-width="1.5"/>'+
          '<line x1="10" y1="20" x2="30" y2="20" stroke="'+b.fg+'" stroke-width="1.4"/>';
  }else if(b.motif==='sun'){
    inner='<circle cx="20" cy="20" r="6" fill="'+b.fg+'"/>'+
          '<g stroke="'+b.fg+'" stroke-width="1.8" stroke-linecap="round">'+
          '<line x1="20" y1="8" x2="20" y2="11.5"/><line x1="20" y1="28.5" x2="20" y2="32"/>'+
          '<line x1="8" y1="20" x2="11.5" y2="20"/><line x1="28.5" y1="20" x2="32" y2="20"/>'+
          '<line x1="11.5" y1="11.5" x2="14" y2="14"/><line x1="26" y1="26" x2="28.5" y2="28.5"/>'+
          '<line x1="28.5" y1="11.5" x2="26" y2="14"/><line x1="14" y1="26" x2="11.5" y2="28.5"/></g>';
  }else if(b.motif==='shield'){
    inner='<path d="M20 9l9 4v7c0 6-4 9.5-9 11-5-1.5-9-5-9-11v-7l9-4z" fill="none" stroke="'+b.fg+'" stroke-width="2"/>'+
          '<path d="M20 13l4 8h-8l4-8z" fill="'+b.ring+'"/>';
  }else if(b.motif==='stars'){
    inner='<polygon points="20,9 22.2,15.2 29,15.4 23.6,19.4 25.5,25.8 20,22 14.5,25.8 16.4,19.4 11,15.4 17.8,15.2" fill="'+b.ring+'" stroke="'+b.fg+'" stroke-width="1"/>';
  }else if(b.motif==='wave'){
    inner='<path d="M9 19c3-4 6 4 11 0s6 4 11 0" fill="none" stroke="'+b.fg+'" stroke-width="2.2" stroke-linecap="round"/>'+
          '<path d="M10 25c3-3 6 3 10 0s6 3 10 0" fill="none" stroke="'+b.ring+'" stroke-width="2" stroke-linecap="round"/>'+
          '<circle cx="20" cy="12" r="2.4" fill="'+b.fg+'"/>';
  }else{
    inner='<polygon points="20,9 30,20 20,31 10,20" fill="none" stroke="'+b.fg+'" stroke-width="2"/>'+
          '<polygon points="20,14 25,20 20,26 15,20" fill="'+b.ring+'"/>';
  }
  return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
         '<rect x="2" y="2" width="36" height="36" rx="8" fill="'+b.bg+'" stroke="'+b.ring+'" stroke-width="2.2"/>'+
         inner+'</svg>';
}

function registerAll(){
  annotateRegions();
  try{
    if(TC.PlaySides&&typeof TC.PlaySides.register==='function'){
      TC.PlaySides.register({
        id:'rep',
        label:'ALL-STARS',
        order:12,
        sides:repSides,
        team:buildTeam
      });
    }else if(TC.Data&&typeof TC.Data.addTeamSource==='function'){
      TC.Data.addTeamSource(buildTeam);
    }
  }catch(e){}
}

registerAll();
if(root.setTimeout)root.setTimeout(registerAll,0);

TC.RepTeams={
  KEY:KEY,
  MAX_SQUAD:MAX_SQUAD,
  REGION_MAP:REGION_MAP,
  REGION_LABEL:REGION_LABEL,
  defs:function(){return REP_DEFS.slice();},
  all:repSides,
  isRep:isRep,
  normId:normId,
  defOf:defOf,
  regionOf:regionOf,
  nationsInRegion:nationsInRegion,
  annotateRegions:annotateRegions,
  defaultSquadIds:defaultSquadIds,
  getSquadIds:getSquadIds,
  setSquadIds:setSquadIds,
  swapSquadPlayer:swapSquadPlayer,
  resetSquad:resetSquad,
  isCustomSquad:isCustomSquad,
  eligiblePlayers:eligiblePlayers,
  buildTeam:buildTeam,
  emblemSvg:emblemSvg,
  registerAll:registerAll
};
})(typeof window!=='undefined'?window:globalThis);
