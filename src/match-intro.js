/* TC.MatchIntro — Interactive pre-match Coin Toss + Skippable 3D Intro Walkthrough */
(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var doc=root.document;

var PITCH_REPORTS=[
  {type:'HARD',tag:'PACE & BOUNCE',desc:'Firm surface with true carry. Seamers get early lift; stroke-makers can trust the bounce.'},
  {type:'GREEN',tag:'SEAM EARLY',desc:'Live grass covering promises swing and seam movement in the opening overs. Bowl first weather.'},
  {type:'DRY',tag:'TURN LATE',desc:'Cracks visible on a dry square. Spinners will dominate the middle and late overs with grip and dip.'},
  {type:'BALANCED',tag:'TRUE BOUNCE',desc:'Even contest between bat and ball. Good line and length rewarded, brisk outfield for boundaries.'}
];

var activeToss=null;
var activeIntro=null;
var introKeyHandler=null;

function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g,function(ch){
    return ch==='&'?'&amp;':ch==='<'?'&lt;':ch==='>'?'&gt;':ch==='"'?'&quot;':'&#39;';
  });
}

function teamLabel(t,fallback){
  if(!t)return fallback||'SIDE';
  if(typeof t==='string')return t;
  return String(t.name||t.short||t.id||fallback||'SIDE');
}

function pickPitch(seed,venueId){
  var h=Math.abs((seed|0)*2654435761);
  if(venueId){
    for(var i=0;i<venueId.length;i++)h=((h<<5)-h+venueId.charCodeAt(i))|0;
  }
  return PITCH_REPORTS[Math.abs(h)%PITCH_REPORTS.length];
}

function closeToss(){
  if(activeToss&&activeToss.parentNode){
    activeToss.parentNode.removeChild(activeToss);
  }
  activeToss=null;
}

function shouldPromptToss(raw,settings){
  if(!raw||!doc||!doc.body)return false;
  if(settings&&settings.toss===false)return false;
  if(raw.tutorial||raw.resume||raw._tossDone||raw.skipToss)return false;
  if(raw.mode==='nets'||raw.mode==='superover'||raw.mode==='catch'||raw.mode==='runout')return false;
  if(raw.meta&&raw.meta.tieSO)return false;
  if(raw.full){
    if(raw.full.watch||raw.full.mgr)return false;
    var fm=raw.full.fm;
    if(fm&&(fm.current>0||(fm.balls&&fm.balls>0)||fm.so))return false;
  }
  if(root.TC_HEADLESS||root.__TC_SKIP_TOSS__)return false;
  return true;
}

function lookupTeam(idOrObj){
  if(!idOrObj)return null;
  if(typeof idOrObj==='object')return idOrObj;
  var key=String(idOrObj).toLowerCase().trim();
  try{
    if(TC.Data&&typeof TC.Data.nationalTeams==='function'){
      var nats=TC.Data.nationalTeams()||[];
      for(var i=0;i<nats.length;i++){
        var t=nats[i];
        if(!t)continue;
        if(String(t.id||'').toLowerCase()===key||String(t.short||'').toLowerCase()===key||String(t.name||'').toLowerCase()===key)return t;
      }
    }
  }catch(e){}
  try{
    if(TC.PlaySides&&typeof TC.PlaySides.leagueTeam==='function'){
      var lt=TC.PlaySides.leagueTeam(idOrObj);
      if(lt)return lt;
    }
  }catch(e){}
  return null;
}

function getTeamsFromCfg(raw){
  var A=null,B=null;
  if(raw&&raw.full&&raw.full.fm&&raw.full.fm.teams){
    var side=raw.full.side==='B'?'B':'A';
    var opp=side==='A'?'B':'A';
    A=raw.full.fm.teams[side];
    B=raw.full.fm.teams[opp];
  }else{
    A=(raw&&raw.teamObj)||lookupTeam(raw&&raw.team);
    B=(raw&&raw.oppObj)||lookupTeam(raw&&raw.opponent);
  }
  return{
    user:teamLabel(A,raw&&raw.team?String(raw.team).toUpperCase():'YOUR XI'),
    opp:teamLabel(B,raw&&raw.opponent?String(raw.opponent).toUpperCase():'OPPONENT')
  };
}

function applyTossResult(raw,winnerIsUser,decision){
  var out=Object.assign({},raw,{_tossDone:true,tossResult:{winner:winnerIsUser?'user':'opp',decision:decision}});
  var userBatsFirst=winnerIsUser?(decision==='bat'):(decision==='bowl');
  out._userBatsFirst=userBatsFirst;
  if(out.full&&out.full.fm){
    var fm=out.full.fm;
    var side=out.full.side==='B'?'B':'A';
    var opp=side==='A'?'B':'A';
    var winSide=winnerIsUser?side:opp;
    var batFirst=userBatsFirst?side:opp;
    fm.toss=Object.assign({},fm.toss||{},{winner:winSide,decision:decision});
    if(typeof fm.battingFirst==='string')fm.battingFirst=batFirst;
    try{
      if(TC.FullMatch&&typeof TC.FullMatch.setToss==='function'){
        TC.FullMatch.setToss(fm,winSide,decision);
      }
    }catch(e){}
  }else if(out.mode==='match'){
    out.bowlFirst=!userBatsFirst;
  }
  return out;
}

function showToss(raw,onDone){
  closeToss();
  var teams=getTeamsFromCfg(raw);
  var seed=(raw.seed!=null?raw.seed:Date.now())|0;
  var pitch=pickPitch(seed,raw.venue||'');
  var fixedChase=(raw.mode==='chase'||raw.mode==='target');
  var done=false;
  var finish=function(winnerIsUser,decision){
    if(done)return;
    done=true;
    closeToss();
    var nextCfg=applyTossResult(raw,winnerIsUser,decision);
    if(typeof onDone==='function')onDone(nextCfg);
  };

  var ov=doc.createElement('div');
  ov.className='ctc-toss-ov';
  ov.setAttribute('role','dialog');
  ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-label','Match Toss');

  var card=doc.createElement('div');
  card.className='ctc-toss-card';
  card.innerHTML=
    '<div class="ctc-toss-pitch">'+
      '<span class="ctc-toss-pitch-k">PITCH REPORT · '+esc(pitch.type)+'</span>'+
      '<b>'+esc(pitch.tag)+'</b>'+
      '<p>'+esc(pitch.desc)+'</p>'+
    '</div>'+
    '<div class="ctc-toss-vs">'+esc(teams.user.toUpperCase())+' <span>vs</span> '+esc(teams.opp.toUpperCase())+'</div>'+
    '<div class="ctc-toss-coin" id="ctc-toss-coin" aria-hidden="true"><span>H</span></div>'+
    '<div class="ctc-toss-status" id="ctc-toss-status">CALL THE TOSS</div>'+
    '<div class="ctc-toss-actions" id="ctc-toss-actions">'+
      '<button type="button" class="ctc-toss-btn ctc-toss-btn--primary" data-call="heads">HEADS</button>'+
      '<button type="button" class="ctc-toss-btn ctc-toss-btn--primary" data-call="tails">TAILS</button>'+
    '</div>'+
    '<button type="button" class="ctc-toss-skip" id="ctc-toss-skip">SKIP / AUTO TOSS</button>';

  ov.appendChild(card);
  doc.body.appendChild(ov);
  activeToss=ov;

  var coinEl=card.querySelector('#ctc-toss-coin');
  var statusEl=card.querySelector('#ctc-toss-status');
  var actionsEl=card.querySelector('#ctc-toss-actions');
  var skipBtn=card.querySelector('#ctc-toss-skip');

  skipBtn.addEventListener('click',function(){
    var w=Math.random()<0.5;
    var dec=fixedChase?'bat':(pitch.type==='GREEN'?'bowl':'bat');
    finish(w,dec);
  });

  function playFlipSound(){
    try{
      if(TC.Audio&&typeof TC.Audio.play==='function')TC.Audio.play('coin_tick',{volume:0.75});
    }catch(e){}
  }

  function onCall(call){
    actionsEl.innerHTML='';
    statusEl.textContent='COIN IN THE AIR…';
    if(coinEl)coinEl.classList.add('is-flip');
    playFlipSound();
    var land=(Math.random()<0.5)?'heads':'tails';
    var won=(land===call);
    if(fixedChase){won=true;}
    setTimeout(function(){
      if(done)return;
      if(coinEl){
        coinEl.classList.remove('is-flip');
        var sp=coinEl.querySelector('span');
        if(sp)sp.textContent=land==='heads'?'H':'T';
      }
      if(won){
        statusEl.textContent='IT\'S '+land.toUpperCase()+'! '+teams.user.toUpperCase()+' WON THE TOSS';
        if(fixedChase){
          var go=doc.createElement('button');
          go.type='button';
          go.className='ctc-toss-btn ctc-toss-btn--primary';
          go.textContent='BAT THE CHASE';
          go.addEventListener('click',function(){finish(true,'bat');});
          actionsEl.appendChild(go);
        }else{
          var batBtn=doc.createElement('button');
          batBtn.type='button';
          batBtn.className='ctc-toss-btn ctc-toss-btn--primary';
          batBtn.textContent='BAT FIRST';
          batBtn.addEventListener('click',function(){finish(true,'bat');});
          var bowlBtn=doc.createElement('button');
          bowlBtn.type='button';
          bowlBtn.className='ctc-toss-btn';
          bowlBtn.textContent='BOWL FIRST';
          bowlBtn.addEventListener('click',function(){finish(true,'bowl');});
          actionsEl.appendChild(batBtn);
          actionsEl.appendChild(bowlBtn);
        }
      }else{
        var aiDec=(pitch.type==='GREEN'||(pitch.type==='BALANCED'&&Math.random()<0.45))?'bowl':'bat';
        statusEl.textContent='IT\'S '+land.toUpperCase()+' · '+teams.opp.toUpperCase()+' WON & ELECTED TO '+aiDec.toUpperCase();
        var startBtn=doc.createElement('button');
        startBtn.type='button';
        startBtn.className='ctc-toss-btn ctc-toss-btn--primary';
        startBtn.textContent=aiDec==='bat'?'TAKE THE FIELD':'OUT TO BAT';
        startBtn.addEventListener('click',function(){finish(false,aiDec);});
        actionsEl.appendChild(startBtn);
      }
    },820);
  }

  var callBtns=card.querySelectorAll('[data-call]');
  for(var i=0;i<callBtns.length;i++){
    (function(b){
      b.addEventListener('click',function(){onCall(b.getAttribute('data-call'));});
    })(callBtns[i]);
  }
}

/* Skippable Pre-Match 3D Walkthrough Banner + Skip Control */
function hideWalkthroughUI(){
  if(introKeyHandler){
    try{doc.removeEventListener('keydown',introKeyHandler,true);}catch(e){}
    introKeyHandler=null;
  }
  if(activeIntro){
    if(activeIntro.banner&&activeIntro.banner.parentNode)activeIntro.banner.parentNode.removeChild(activeIntro.banner);
    if(activeIntro.skip&&activeIntro.skip.parentNode)activeIntro.skip.parentNode.removeChild(activeIntro.skip);
    activeIntro=null;
  }
}

function showWalkthroughUI(opts){
  hideWalkthroughUI();
  if(!doc||!doc.body)return;
  var o=opts||{};
  var isBowlingFirst=!!o.bowlingFirst;
  var banner=doc.createElement('div');
  banner.className='ctc-intro-banner';
  var kicker=isBowlingFirst?'TAKING THE FIELD · WARM-UP':'OPENERS WALKING OUT';
  var title=isBowlingFirst?String(o.team||'FIELDING XI').toUpperCase():String(o.openers||'OPENING PAIR').toUpperCase();
  var sub=isBowlingFirst?'STRETCHING, JOGGING & MARKING POSITIONS':'HEADING OUT TO THE MIDDLE';
  banner.innerHTML='<span>'+esc(kicker)+'</span><b>'+esc(title)+'</b><small>'+esc(sub)+'</small>';

  var skip=doc.createElement('button');
  skip.type='button';
  skip.className='ctc-intro-skip';
  skip.textContent='SKIP INTRO [SPACE]';
  var triggerSkip=function(){
    hideWalkthroughUI();
    if(typeof o.onSkip==='function')o.onSkip();
  };
  skip.addEventListener('click',triggerSkip);

  introKeyHandler=function(ev){
    if(ev.key===' '||ev.key==='Enter'||ev.key==='Escape'){
      ev.preventDefault();
      ev.stopPropagation();
      triggerSkip();
    }
  };
  doc.addEventListener('keydown',introKeyHandler,true);

  doc.body.appendChild(banner);
  doc.body.appendChild(skip);
  activeIntro={banner:banner,skip:skip};
}

TC.MatchIntro={
  shouldPromptToss:shouldPromptToss,
  showToss:showToss,
  closeToss:closeToss,
  showWalkthroughUI:showWalkthroughUI,
  hideWalkthroughUI:hideWalkthroughUI,
  pickPitch:pickPitch,
  PITCH_REPORTS:PITCH_REPORTS
};
})(typeof window!=='undefined'?window:globalThis);
