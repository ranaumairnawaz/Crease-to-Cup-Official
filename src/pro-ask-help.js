




























(function(root){
'use strict';
var TC=root.TC=root.TC||{};

function str(v){return v===null||v===undefined?'':String(v);}
function arr(v){return Array.isArray(v)?v:[];}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function safe(fn,d){try{return fn();}catch(e){return d;}}






var GO={
hub:{kind:'pro',screen:'hub',label:'THE CAREER HUB',def:['src/ui-pro.js','BUILDERS.hub =']},
skills:{kind:'pro',screen:'skills',label:'SKILLS',def:['src/ui-pro.js','BUILDERS.skills =']},
news:{kind:'pro',screen:'news',label:'THE INBOX',def:['src/ui-pro.js','BUILDERS.news =']},
offers:{kind:'pro',screen:'offers',label:'CONTRACTS',def:['src/ui-pro.js','BUILDERS.offers =']},
stats:{kind:'pro',screen:'stats',label:'STATS BOOK',def:['src/ui-pro.js','BUILDERS.stats =']},
calendar:{kind:'pro',screen:'calendar',label:'THE CALENDAR',def:['src/ui-pro.js','BUILDERS.calendar =']},
world:{kind:'pro',screen:'world',label:'THE WORLD',def:['src/ui-pro.js','BUILDERS.world =']},
book:{kind:'pro',screen:'book',label:'MY BOOK',def:['src/ui-pro-book.js',"PUI.define('book'"]},
oddballs:{kind:'pro',screen:'book',tab:'odd',label:'THE ODDBALLS',def:['src/ui-pro-book.js',"id: 'odd'"]},
goals:{kind:'pro',screen:'goals',label:'GOALS AND DREAMS',def:['src/ui-pro-goals.js',"PUI.define('goals'"]},
plans:{kind:'pro',screen:'plans',label:'CAREER PLANS',when:'plans',def:['src/ui-pro-formats.js',"PUI.define('plans'"]},
events:{kind:'pro',screen:'events',label:'TOURNAMENTS',def:['src/ui-pro-world.js',"PUI.define('events'"]},
table:{kind:'pro',screen:'table',label:'THE TABLE',def:['src/ui-pro-tables.js',"PUI.define('table'"]},
lgtables:{kind:'pro',screen:'lgtables',label:'WORLD LEAGUES',def:['src/ui-league-tables.js',"PUI.define('lgtables'"]},
records:{kind:'pro',screen:'records',label:'THE WORLD\'S RECORDS',def:['src/ui-pro-world.js',"PUI.define('records'"]},
saves:{kind:'pro',screen:'saves',label:'SAVES',def:['src/ui-pro-world.js',"PUI.define('saves'"]},
hof:{kind:'pro',screen:'hof',label:'THE HALL OF FAME',when:'retired',def:['src/ui-pro-stories.js',"PUI.define('hof'"]},
cabinet:{kind:'pro',screen:'cabinet',label:'TROPHY CABINET',def:['src/ui-pro-stories.js',"PUI.define('cabinet'"]},
selectors:{kind:'pro',screen:'selectors',label:'THE SELECTORS',def:['src/ui-pro-now.js',"define('selectors'"]},
country:{kind:'pro',screen:'country',label:'YOUR COUNTRY',def:['src/ui-pro-now.js',"define('country'"]},
rival:{kind:'pro',screen:'rival',label:'RIVALS',def:['src/ui-pro-stories.js',"PUI.define('rival'"]},
timeline:{kind:'pro',screen:'timeline',label:'TIMELINE',def:['src/ui-pro-stories.js',"PUI.define('timeline'"]},
captain:{kind:'pro',screen:'captain',label:'CAPTAINCY',def:['src/ui-pro-world.js',"PUI.define('captain'"]},
players:{kind:'pro',screen:'players',label:'PLAYERS',def:['src/ui-pro-world.js',"define('players'"]},
feed:{kind:'pro',screen:'feed',label:'THE FEED',def:['src/ui-pro-world.js',"PUI.define('feed'"]},
heir:{kind:'pro',screen:'heir',label:'ALFIE',def:['src/ui-pro-heir.js',"PUI.define('heir'"]},
whatsnew:{kind:'pro',screen:'whatsnew',label:'WHAT\'S NEW',def:['src/ui-pro-world.js',"PUI.define('whatsnew'"]},
leaderboards:{kind:'pro',screen:'leaderboards',label:'LEADERBOARDS',def:['src/ui-leaderboards.js',"PUI.define('leaderboards'"]},
legend:{kind:'pro',screen:'legend',label:'LEGEND',def:['src/ui-pro-legend.js',"PUI.define('legend'"]},
money:{kind:'call',fn:'ProEconomyUI.open',arg:'lifestyle',label:'MONEY',def:['src/ui-pro-economy.js','EUI.open = function']},
sponsors:{kind:'call',fn:'ProEconomyUI.open',arg:'sponsors',label:'MONEY',def:['src/ui-pro-economy.js',"id: 'sponsors'"]},
bats:{kind:'call',fn:'ProEconomyUI.open',arg:'bats',label:'MONEY',def:['src/ui-pro-economy.js',"id: 'bats'"]},
stories:{kind:'call',fn:'ProStoriesUI.storySettings',arg:'P',label:'DIFFICULTY & STORIES',def:['src/ui-pro-stories.js','SU.storySettings = function']},
cheats:{kind:'call',fn:'CheatUI.sheet',arg:{from:'hub'},when:'cheat',label:'THE CHEATS',def:['src/ui-cheat.js','CU.sheet = function']},
tickets:{kind:'call',fn:'StoreUI.ticketsInfo',arg:'OP',label:'MATCH TICKETS',def:['src/ui-store.js','SU.ticketsInfo = ticketsInfo']},
shop:{kind:'call',fn:'StoreUI.shop',arg:{context:'shop'},label:'THE SHOP',def:['src/ui-store.js','SU.shop = shop']},
stumpshop:{kind:'call',fn:'CoinsUI.shop',arg:{tab:'stumps'},when:'coins',label:'THE STUMP SHOP',def:['src/ui-coins.js','CU.shop = shop']},
helmetshop:{kind:'call',fn:'CoinsUI.shop',arg:{tab:'helmet'},when:'coins',label:'THE HELMET SHOP',def:['src/ui-coins.js',"o.tab === 'helmet'"]},
locker:{kind:'call',fn:'LockerUI.open',arg:{tab:'helmet'},when:'coins',label:'THE LOCKER',def:['src/ui-locker.js','LU.open = function']},
missions:{kind:'call',fn:'DailyUI.info',arg:'P',when:'notCheat',label:'TODAY\'S MISSIONS',def:['src/ui-daily.js','DU.info = info']},
recordbook:{kind:'call',fn:'RecordBookUI.open',args:[null,null],label:'THE RECORD BOOK',def:['src/ui-record-book.js','UI.open = function (from, tab)']},
achievements:{kind:'call',fn:'PlayGames.showAchievements',label:'ACHIEVEMENTS',def:['src/play-games.js','showAchievements: showAchievements']},
daily:{kind:'call',fn:'ModesUI.openDaily',arg:'DAILY',label:'TODAY\'S CHALLENGE',def:['src/ui-modes.js','MU.openDaily = function']},
playnow:{kind:'leave',fn:'ModesUI.openHub',arg:'title',label:'PLAY NOW',def:['src/ui-modes.js','MU.openHub = function']},
nets:{kind:'leave',fn:'ModesUI.openSetup',arg:'nets',label:'THE NETS',def:['src/modes.js',"id: 'nets'"]},
worldcup:{kind:'leave',fn:'ModesUI.openSetup',arg:'worldcup',label:'THE WORLD CUP',def:['src/modes.js',"id: 'worldcup'"]},
pnp:{kind:'leave',fn:'ModesUI.openSetup',arg:'pnp',label:'PASS & PLAY',def:['src/modes.js',"id: 'pnp'"]},
custommatch:{kind:'leave',fn:'ModesUI.openSetup',arg:'custom',label:'CUSTOM MATCH',def:['src/modes.js',"id: 'custom'"]},
qmatch:{kind:'leave',fn:'ModesUI.openSetup',arg:'qmatch',label:'PLAY A MATCH',def:['src/qp-match.js',"id: 'qmatch'"]},
scenarios:{kind:'leave',fn:'ModesUI.openScenarios',label:'SCENARIOS',def:['src/ui-modes.js','MU.openScenarios = function']},
manager:{kind:'leave',fn:'ManagerFlow.open',label:'MANAGER CAREER',def:['src/manager-flow.js','MF.open = function']},
title:{kind:'leave',fn:'Game.quitToMenu',label:'THE TITLE SCREEN',def:['src/game.js','Game.quitToMenu = function']},
howto:{kind:'leave',fn:'UI.showScreen',args:['howto',{backTo:'title'}],label:'HOW TO PLAY',def:['src/ui.js','howto: buildHowto']},
set_controls:{kind:'settings',tab:'controls',label:'SETTINGS',def:['src/ui.js',"{ id: 'controls', label: 'CONTROLS' }"]},
set_game:{kind:'settings',tab:'game',label:'SETTINGS',def:['src/ui.js',"{ id: 'game', label: 'GAME' }"]},
set_sound:{kind:'settings',tab:'sound',label:'SETTINGS',def:['src/ui.js',"{ id: 'sound', label: 'SOUND' }"]},
set_more:{kind:'settings',tab:'more',label:'SETTINGS',def:['src/ui.js',"{ id: 'more', label: 'MORE' }"]},

series:{kind:'leave',fn:'ModesUI.openSetup',arg:'make',label:'MAKE A SERIES',def:['src/series.js',"id: 'make'"]},
gully:{kind:'leave',fn:'Modes.start',arg:'gully',label:'GULLY',def:['src/gully.js',"id: 'gully'"]},
shotbook:{kind:'leave',fn:'ShotBookUI.open',arg:'title',label:'THE SHOT BOOK',def:['src/ui-shot-book.js','UI.open = function']}
};

var GENERIC=['Title screen','Career hub','In a match','Pause','After a big moment','A dead ball','A match report',
'Season\'s end','An EMPTY slot','The hub card','Next match card'];


var SUGG='We don\'t have that. I\'ve written it in the suggestions book.';
var TOPICS=[

{id:'cheat',title:'THE CHEAT CAREER',big:'CHEAT CAREER',go:['cheats','saves'],
k:['!cheat','!cheat menu','!cheat career','!cheat mode','!cheat code','!sliders','!moon gravity','!gravity','hack','hacks','god mode'],
path:['Career hub','SAVES','NEW CAREER','HOW DO YOU WANT TO PLAY?','CHEAT CAREER'],

text:['The cheats come with their own career: start one from an empty slot in SAVES.',
'Set them from SET THE CHEATS on its hub or the pause card, for you only or for you and every AI player.'],
aside:'Balls at 250 km/h. I\'d need a faster pencil.',
live:'cheat',
q:['Where is the cheat menu?','how do i start a cheat career','wheres the cheet menu','are there any cheats','how do i change gravity']},
{id:'cheat_unlock',title:'THE CHEAT CAREER',big:'3 ADVERTS',go:['cheats','saves'],
k:['!unlock+cheat','!cheat+advert','!cheat+free','!cheat+full game','!cheat+locked','!cheat+buy','!cheat+pay'],
path:['HOW DO YOU WANT TO PLAY?','CHEAT CAREER','WATCH AN ADVERT'],
text:['Watch 3 adverts and the cheat career is yours. It\'s free with the Full Game.',
'Tap the locked CHEAT CAREER card when you start a new career, then WATCH AN ADVERT. The adverts you\'ve watched are kept, so they don\'t need to be in one go.'],
live:'cheatGate',
q:['How do I unlock the cheat career?','do i need the full game for cheats','cheats locked','how many adverts for the cheat career']},

{id:'cheat_chances',title:'THE CHANCES',big:'WICKET CHANCE',go:['cheats','saves'],
k:['!chance+cheat','!cheat+odds','!wicket chance','!your wicket chance','!edge chance','!run out chance','!boundary chance',
'!batters aggression','!generous scorer','!wicket machine','!immortal','!never+get out'],
path:['Career hub','SET THE CHEATS','WICKET CHANCE'],
text:['A cheat career\'s cheats include the chances: WICKET CHANCE, YOUR WICKET CHANCE (at 0% you can\'t get out), EDGE CHANCE, RUN-OUT CHANCE, BOUNDARY CHANCE and THE GENEROUS SCORER.',
'Each one scales what the game would have done. Your timing is never touched.'],
live:'cheat',
q:['What are the chance cheats?','chance cheats','how do i make myself immortal','where is the edge chance']},

{id:'custom',title:'CUSTOM CAREER',big:'CUSTOM CAREER',go:'saves',
k:['!custom career','start+any age','start+older','pick+any team','skip school'],
path:['Career hub','SAVES','NEW CAREER','HOW DO YOU WANT TO PLAY?','CUSTOM CAREER'],
text:['A custom career starts wherever you like: any age from 15 to 40, any level, any team. It comes with the Full Game.',
'Start a new career from an empty slot in SAVES and pick CUSTOM CAREER.'],
q:['How do I start a custom career?','can i skip school','can i start at any age']},
{id:'newcareer',title:'A NEW CAREER',big:'SAVES',go:'saves',
k:['!new career','!another career','!second career','!save slot','!save slots','@slots','start+again','start over','new player','switch+career','other career'],
path:['Career hub','SAVES','An EMPTY slot','NEW CAREER'],
text:['The save icon at the top of the hub opens SAVES. There are three slots: PLAY opens a career, NEW CAREER starts one in an empty slot.',
'Your career stays where it is. I keep a separate book for each.'],
q:['How do I start a new career?','how do i switch careers','where are my save slots']},
{id:'delete',title:'DELETE A CAREER',big:'SAVES',go:'saves',
k:['!delete+career','!delete+save','!erase+career','!remove+career','delete','wipe+career'],
path:['Career hub','SAVES','DELETE'],
text:['In SAVES each career has DELETE. It asks twice. After the second tap it\'s gone for good.',
'Save a backup first if there\'s any chance you\'ll miss it.'],
aside:'I don\'t rub anything out lightly. I use a pencil for a reason.',
q:['How do I delete a career?','can i delete my save']},
{id:'manager',title:'MANAGER CAREER',big:'MANAGER CAREER',go:'manager',
k:['!manager','!manager career','!manager mode','!run a team','!be the coach','!coach mode'],
path:['Title screen','MANAGER CAREER'],
text:['MANAGER CAREER is on the title screen. You run a side: the squad, the auction, the money and every match plan.',
'Your first Manager season is free. After that it\'s MANAGER CAREER, THE BUNDLE or MANAGER UPGRADE in THE SHOP. The Full Game on its own doesn\'t include it.'],
q:['How do I switch to Manager career?','where is manager mode','is manager free']},
{id:'difficulty',title:'DIFFICULTY',big:'DIFFICULTY',go:'stories',
k:['!difficulty','difficult','!gentle','!tidy','!fiery','!brutal','easier','harder','!too hard','!too easy','make+easy','make+hard'],
path:['Career hub','DIFFICULTY & STORIES','DIFFICULTY'],
text:['Your career\'s difficulty is on the hub tile DIFFICULTY & STORIES: GENTLE, TIDY, FIERY or BRUTAL. You can change it between matches.',
'For PLAY NOW games it\'s the DIFFICULTY row on each game\'s setup, before you start.'],
live:'difficulty',
q:['How do I change difficulty?','can i make it easier','dificulty','the game is too hard']},


{id:'controls',title:'BATTING CONTROLS',big:'TAP · SWIPE · AIM',go:'set_controls',
k:['!controls','!advanced batting','!normal batting','!advanced controls','!how you bat','!swipe batting','!swipe controls','!aim batting','!tap batting',
'advanced','swipe','aim stick','sweep','reverse sweep','scoop','ramp'],
path:['Title screen','SETTINGS','CONTROLS','HOW YOU PLAY','HOW YOU BAT'],
text:['HOW YOU BAT has three choices. TAP: LEG, OFF or BLOCK as the ball arrives. SWIPE: swipe where you want it to go, tap to block. AIM: the aim stick, DEFEND, LOFT and CHEEKY, then PLAY.',
'SWIPE and AIM have CHEEKY for the sweeps, the scoop and the ramp. Same leaderboards for all three.',
'Settings has a way to try each first: MORE, LEARN, SWIPE BATTING or AIM BATTING, TRY IT.'],
q:['How do I turn on swipe controls?','where are the controls','how do i play the sweep','batting controls']},
{id:'lefty',title:'LEFT-HANDED CONTROLS',big:'LEFT-HANDED',go:'set_controls',
k:['!left handed controls','left handed','lefty','left hand','mirror+buttons','swap+buttons'],
path:['Title screen','SETTINGS','CONTROLS','COMFORT','LEFT-HANDED CONTROLS'],
text:['LEFT-HANDED CONTROLS mirrors the buttons for your thumbs. Your cricketer\'s own batting hand is picked when you make him on NEW PRO.'],
q:['How do I play left handed?','can i swap the buttons']},
{id:'timing',title:'TIMING',big:'AUTO TIMING',go:'set_controls',
k:['!auto timing','!manual timing','!timing','reset+timing','!taps+late','!taps+early','early','late','input lag','delay'],
path:['Title screen','SETTINGS','CONTROLS','TIMING','AUTO TIMING'],
text:['AUTO TIMING learns how early or late you tap and allows for it. RESET AUTO TIMING makes it forget.',
'MANUAL TIMING is on the CONTROLS tab, under HOW YOU BAT: open BATTING TIMING. It has a tap-along check.'],
q:['How do I fix my timing?','my taps are always late','where is auto timing']},
{id:'buttons',title:'BUTTON SIZE',big:'BUTTON SIZE',go:'set_controls',
k:['!button size','!button opacity','!bigger buttons','!buttons+big','!buttons+small','!buttons+bigger','!buttons+see through'],
path:['Title screen','SETTINGS','CONTROLS','BUTTONS','BUTTON SIZE'],
text:['BUTTON SIZE and BUTTON OPACITY are under BATTING on the CONTROLS tab.',
'For bigger still, COMFORT has BIGGER BUTTONS: the batting and bowling buttons a quarter bigger.'],
q:['How do I make the buttons bigger?']},
{id:'largetext',title:'LARGE TEXT',big:'LARGE TEXT',go:'set_controls',
k:['!large text','!text size','!font','!font size','!bigger text','!big text','!small text','!text+small','!text+bigger','!writing+small','!words+small','can not read','hard to read'],
path:['Title screen','SETTINGS','CONTROLS','COMFORT','LARGE TEXT'],
text:['LARGE TEXT makes every screen\'s words bigger. If your phone\'s own font is set large, the game starts with it on.'],
aside:'I wear glasses for the small print myself.',
q:['How do I make the text bigger?','large text','the writing is too small']},
{id:'comfort',title:'COMFORT',big:'COMFORT',go:'set_controls',
k:['!colour blind','!color blind','!colourblind','!colorblind','!reduce motion','!motion sickness','!accessibility','dizzy'],
path:['Title screen','SETTINGS','CONTROLS','COMFORT'],
text:['COMFORT has COLOUR-BLIND TIMING, LARGE TEXT, REDUCE MOTION, HIGH CONTRAST, BIGGER BUTTONS, NO HOLDS and LEFT-HANDED CONTROLS, with HAPTICS under them.',
'None of them changes how the game plays.'],
q:['Is there a colour blind mode?','how do i reduce motion','accessibility settings']},

{id:'noholds',title:'NO HOLDS',big:'NO HOLDS',go:'set_controls',
k:['!no holds','!hold to sim','!press and hold','!long press','!hold+button','!hold+down','can not hold','hold+hard','hold+sim'],
path:['Title screen','SETTINGS','CONTROLS','COMFORT','NO HOLDS'],
text:['NO HOLDS turns every press-and-hold into a tap, then a confirm. You tap SIM, a card asks, and you tap SIM on the card.',
'The card sits away from the button, so a double tap can\'t sim anything by mistake.'],
q:['I can\'t hold the sim button down','how do i turn off press and hold','is there a no holds option']},
{id:'contrast',title:'HIGH CONTRAST',big:'HIGH CONTRAST',go:'set_controls',
k:['!high contrast','!contrast','!see+ball','!ball+hard to see','!ball+see','!stumps+see','!faint','!washed out','bright sun'],
path:['Title screen','SETTINGS','CONTROLS','COMFORT','HIGH CONTRAST'],
text:['HIGH CONTRAST makes the dim words and edges full strength, and puts a dark and cream outline round the ball, the stumps and the pitch ring. The crease is drawn at full brightness.',
'It works with COLOUR-BLIND TIMING on as well.'],
q:['Is there a high contrast mode?','I can\'t see the ball','the text is too faint']},
{id:'bigbuttons',title:'BIGGER BUTTONS',big:'BIGGER BUTTONS',go:'set_controls',
k:['!bigger buttons setting','!fat fingers','!fat thumbs','!buttons+miss','!bowling buttons','!bowling+buttons+bigger','buttons+hard to hit','keep missing+buttons'],
path:['Title screen','SETTINGS','CONTROLS','COMFORT','BIGGER BUTTONS'],
text:['BIGGER BUTTONS makes the batting buttons and the bowling buttons a quarter bigger, on a phone and a tablet. They still keep off the score and the batter.',
'BUTTON SIZE under BUTTONS still works on top of it.'],
q:['I keep missing the buttons','can the bowling buttons be bigger']},
{id:'haptics',title:'HAPTICS',big:'HAPTICS',go:'set_controls',
k:['!haptics','!vibration','!vibrate','!buzz','!rumble'],
path:['Title screen','SETTINGS','CONTROLS','COMFORT','HAPTICS'],
text:['HAPTICS turns the buzz on or off, and HAPTICS STRENGTH under it sets how hard.'],
q:['How do I turn off vibration?']},
{id:'orientation',title:'ORIENTATION',big:'ORIENTATION',go:'set_controls',
k:['!orientation','!landscape','!portrait','!sideways','rotate','turn+phone'],
path:['Title screen','SETTINGS','CONTROLS','DISPLAY','ORIENTATION'],
text:['ORIENTATION is AUTO, PORTRAIT or LANDSCAPE. On a phone where it would make no difference the row isn\'t shown.'],
q:['Can I play in landscape?','how do i lock portrait']},
{id:'sound',title:'SOUND',big:'SOUND',go:'set_sound',
k:['!sound','!sounds','!volume','!music','!mute','!audio','!crowd noise','!noise','quiet','louder','crowd'],
path:['Title screen','SETTINGS','SOUND','AUDIO'],
text:['The SOUND tab has SOUND on or off, MASTER VOLUME, CROWD and MUSIC.',
'In a match the pause card has its own SOUND switch.'],
aside:'I like it quiet. You can hear the pencil.',
q:['How do I turn the sound off?','where is the music volume','mute the crowd']},
{id:'camera',title:'THE CAMERA',big:'CAMERA',go:'set_game',
k:['!camera','!tv broadcast','!tv camera','!camera angle','!broadcast view','view+change'],
path:['Title screen','SETTINGS','GAME','BROADCAST','CAMERA'],
text:['CAMERA is CLASSIC or TV BROADCAST. TV BROADCAST comes with SWIPE or AIM batting: on TAP the game plays CLASSIC.'],
q:['How do I change the camera?','tv broadcast camera']},
{id:'replays',title:'REPLAYS',big:'TV REPLAYS',go:'set_game',
k:['!replays','!replay','!slow mo','!slow motion','!slowmo','!broadcast graphics','!match ceremony'],
path:['Title screen','SETTINGS','GAME','BROADCAST','TV REPLAYS'],
text:['BROADCAST on the GAME tab has TV REPLAYS, ULTRA SLOW-MO, MATCH CEREMONY and BROADCAST GRAPHICS, each with its own switch.'],
q:['How do I turn off replays?','too much slow motion']},
{id:'speed',title:'GAME SPEED',big:'SPEED',go:'set_game',
k:['!skip intros','!bowler intros','!game speed','!game pace','!sim speed','!celebrations','!short celebrations','faster','too slow','speed up','speed+game','skip+intro'],
path:['Title screen','SETTINGS','GAME','SPEED'],
text:['SPEED has SKIP BOWLER INTROS, SHORT CELEBRATIONS and PRO SIM SPEED (2× to INSTANT). GAME PACE is just above it.'],
q:['How do I speed the game up?','can i skip the bowler intros','how do i make sims faster']},
{id:'graphics',title:'GRAPHICS',big:'QUALITY',go:'set_game',
k:['!graphics','!battery','!frame rate','!fps','!lag','!laggy','!stutter','!overheating','!phone+hot','quality','!medium graphics'],
path:['Title screen','SETTINGS','GAME','GRAPHICS','QUALITY'],
text:['QUALITY is AUTO, HIGH, MEDIUM, LOW or BATTERY, and FRAME RATE is 30 or 60. MEDIUM keeps the look and runs lighter than HIGH. LOW or BATTERY helps an older phone and a hot one.'],
q:['How do I save battery?','the game is laggy','graphics settings']},
{id:'captaincy_set',title:'THE TOSS AND THE CALLS',big:'CAPTAINCY',go:'set_game',
k:['!auto toss','!captains calls','!auto captain','toss','field placing','set+field'],
path:['Title screen','SETTINGS','GAME','CAPTAINCY'],
text:['CAPTAINCY on the GAME tab has AUTO TOSS and CAPTAIN\'S CALLS: ALL, KEY or AUTO-CAPTAIN, for how many of a captain\'s decisions come to you.'],
q:['How do I stop doing the toss?','can the game set my field']},
{id:'reminders',title:'REMINDERS',big:'REMINDERS',go:'set_more',
k:['!reminders','!reminder','!notifications','!notification','alerts'],
path:['Title screen','SETTINGS','MORE','REMINDERS'],
text:['REMINDERS is on the MORE tab, in the app. If your phone has blocked them, the row says so and a tap takes you to allow them.'],
q:['How do I turn off notifications?']},
{id:'howto',title:'HOW TO PLAY',big:'HOW TO PLAY',go:'howto',
k:['!how to play','!tutorial','!instructions','!guide','!help screen','learn','teach me','how does+bowling work','how do i bowl','how do i bat','how do i catch'],
path:['Title screen','SETTINGS','MORE','LEARN','HOW TO PLAY'],
text:['HOW TO PLAY covers the controls, the timing, bowling, catching and reviews. Under it, LEARN can replay the TUTORIAL and THE FIRST CHASE.'],
q:['Where is the tutorial?','how do i bowl','how to play']},

{id:'backup',title:'SAVE A BACKUP',big:'SAVE BACKUP',go:'set_more',
k:['!backup','!back up','!backups','!save file','!export','!new phone','!change phone','!transfer+phone','!copy+save','!lose+save','!lose+progress'],
path:['Title screen','SETTINGS','MORE','SAVE BACKUP'],
text:['SAVE BACKUP on the MORE tab writes every career to one file. In the app: SAVE TO THIS PHONE (your Downloads or a folder you pick) or SHARE A BACKUP (email it to yourself, say).',
'On a new phone it goes back in with RESTORE FROM A FILE.'],
aside:'I keep a carbon copy of mine. In a biscuit tin.',
q:['How do I save a backup?','how do i move my save to a new phone','wheres backup']},
{id:'saving',title:'SAVING',big:'IT SAVES ITSELF',go:'set_more',
k:['!save+game','!save+progress','!progress+saved','!game+saved','!autosave','!auto save','!save button','save'],
path:['Title screen','SETTINGS','MORE','SAVE BACKUP'],
text:['The game saves itself. A career match is saved after every ball, so a closed app comes back where it was.',
'For a copy you can keep somewhere else, use SAVE BACKUP on the Settings MORE tab.'],
q:['How do I save my game?','is my progress saved']},

{id:'lostsave',title:'A CAREER GONE MISSING',big:'LOOK IN SAVES',go:['saves','set_more'],
k:['!lost+progress','!lost+save','!lost+career','!lost+game','!progress+gone','!save+gone','!career+gone','!save+disappear','!career+disappear',
'!progress+disappear','!save+missing','!career+missing','!progress+missing','!save+deleted','!career+deleted','!progress+reset','!career+reset','!save+vanish',
'where did+career','where did+save','where did+progress'],
path:['Career hub','SAVES'],
text:['First look in SAVES (the save icon at the top of the hub): there are three slots and your career may be in another one.',
'Not there? A backup brings it back: SETTINGS, MORE, SAVE BACKUP, RESTORE FROM A FILE. On Android, CLOUD SAVE keeps a copy too.'],
aside:'I never rub anything out. Let\'s find it.',
q:['I lost my progress','why did my save disappear','my career is gone','where did my career go']},
{id:'restore',title:'RESTORE A BACKUP',big:'RESTORE',go:'set_more',
k:['!restore+backup','!restore+file','!import','!load+backup','!restore+save','!get+save back','!load+save','!import+backup','restore'],
path:['Title screen','SETTINGS','MORE','SAVE BACKUP','RESTORE FROM A FILE'],
text:['RESTORE FROM A FILE (OPEN) reads a backup file back in. Coins and tickets are never lowered by a restore.',
'If it was the wrong file, UNDO THE LAST RESTORE appears right under it.'],
q:['How do I restore a backup?','how do i load my save file']},
{id:'undo_restore',title:'UNDO A RESTORE',big:'UNDO',go:'set_more',
k:['!undo+restore','!undo+backup','!wrong+backup','!restore+mistake','!restored+wrong','!get+old save'],
path:['Title screen','SETTINGS','MORE','SAVE BACKUP','UNDO THE LAST RESTORE'],
text:['UNDO THE LAST RESTORE puts back what the phone had before the last restore. The phone keeps one copy, so it\'s the last restore only.',
'The row only shows after a restore.'],
q:['How do I undo a restore?','i restored the wrong backup']},
{id:'cloud',title:'CLOUD SAVE',big:'CLOUD SAVE',go:'set_more',
k:['!cloud save','!cloud','!play games','!google play games','sign in','google'],
path:['Title screen','SETTINGS','MORE','GOOGLE PLAY GAMES','CLOUD SAVE'],
text:['On Android, CLOUD SAVE is under GOOGLE PLAY GAMES on the MORE tab: SIGN IN, then it keeps a copy. A backup file works too, with no account.'],
q:['Is there a cloud save?','how do i sign in to google play']},

{id:'tickets',title:'MATCH TICKETS',big:'MATCH TICKETS',go:'tickets',
k:['!tickets','!ticket','!match tickets','!out of matches','!no matches left'],
path:['Career hub','MATCH TICKETS'],
text:['A career match you play yourself costs a match ticket. You hold 3 (2 on GENTLE) and one comes back every hour. SIM is free.',
'Out of tickets: 1 ADVERT +1 TICKET, or 2 ADVERTS ALL 3 BACK. The Full Game has no tickets at all. Tap the ticket strip on the hub for the details.'],
live:'tickets',
q:['Where are my tickets?','how do i get more tickets','how many tickets do i have','what are match tickets']},
{id:'fullgame',title:'THE FULL GAME',big:'THE FULL GAME',go:'shop',
k:['!full game','!full version','!paid version','!premium','!pay once','!buy+game','!unlock+everything'],
path:['Title screen','SHOP','THE FULL GAME'],
text:['The Full Game is one purchase in THE SHOP: no tickets and no adverts, unlimited PLAY NOW, custom careers and whole-team career matches. The cheat career comes free with it.',
'It doesn\'t include the Manager Career. That\'s MANAGER CAREER or THE BUNDLE.'],
q:['What is the Full Game?','how do i buy the full game','is there a paid version']},
{id:'adverts',title:'ADVERTS',big:'NO ADVERTS',go:'shop',
k:['!adverts','!advert','!ads','!remove+ads','!no+ads','!ad+free','!commercials'],
path:['Title screen','SHOP','THE FULL GAME'],
text:['The Full Game takes every advert out. Without it, adverts are short, and never in your first 3 matches or in the middle of an over.'],
q:['How do I get rid of adverts?','How do I turn off the adverts?']},
{id:'shop',title:'THE SHOP',big:'THE SHOP',go:'shop',
k:['!shop','!store','!purchases','!in app','buy','bundle','prices'],
path:['Title screen','SHOP'],
text:['SHOP is a corner button on the title screen: THE FULL GAME, MANAGER CAREER, THE BUNDLE and MANAGER UPGRADE, with RESTORE PURCHASES at the foot.',
'The coins have their own shop, THE STUMP SHOP, in the same place.'],
q:['Where is the shop?','what can i buy']},
{id:'restore_purchases',title:'RESTORE PURCHASES',big:'RESTORE PURCHASES',go:'set_more',
k:['!restore purchases','!restore+purchase','!bought+not working','!paid+not working','!already bought','!lost+purchase','!lost+full game','!bought+full game'],
path:['Title screen','SETTINGS','MORE','THE SHOP','RESTORE PURCHASES'],
text:['RESTORE PURCHASES asks the store again for what you\'ve bought. It\'s on the MORE tab and at the foot of THE SHOP.'],
q:['How do I restore my purchase?','i bought the full game and its gone']},
{id:'coins',title:'COINS',big:'COINS',go:'stumpshop',
k:['!coins','!coin','money+cosmetic','earn+coin'],
path:['Career hub','TODAY\'S MISSIONS','THE STUMP SHOP'],

text:['Coins come from the daily round: missions, the streak and the daily reward. Quick Play games you finish pay up to 30 a day too. One advert a day can double what you earned today.',
'You spend them on stumps and helmets in THE STUMP SHOP. Open TODAY\'S MISSIONS on the hub and tap the coin chip, or SHOP on the title screen.'],
live:'coins',
q:['How do I get coins?','where do i spend coins','how many coins have i got']},
{id:'buycoins',title:'COINS',big:'NOT FOR SALE',go:'stumpshop',none:true,
k:['!buy+coins','!buy+coin','!purchase+coins','!coin pack'],
path:['Career hub','TODAY\'S MISSIONS'],
text:['You can\'t buy coins. They\'re earned by playing: missions, the streak, the daily reward and Quick Play games.'],
aside:'Same as runs. You can\'t buy those either.',
q:['Can I buy coins?']},
{id:'stumpshop',title:'THE STUMP SHOP',big:'THE STUMP SHOP',go:'stumpshop',
k:['!stump shop','!stumps shop','!new stumps','stumps','stump','bails'],
path:['Title screen','SHOP','STUMP SHOP'],
text:['THE STUMP SHOP sells stumps for coins, and its other tab is HELMETS. The ones you earn from your stats are in THE LOCKER, a row in the same sheet.'],
q:['Where can I change my stumps?','stump shop']},
{id:'helmets',title:'HELMETS',big:'HELMETS',go:'helmetshop',
k:['!helmet','!helmets','!helmet shop','cosmetics','skins','outfit'],
path:['Title screen','SHOP','STUMP SHOP','HELMETS'],
text:['THE HELMET SHOP is the second tab of THE STUMP SHOP: FUN, SILLY and LEGENDARY helmets for coins.',
'Earned helmets are in THE LOCKER, a row in the same sheet. They can\'t be bought.'],
q:['Where are the helmets?','how do i get a new helmet','helmit']},
{id:'locker',title:'THE LOCKER',big:'THE LOCKER',go:'locker',
k:['!locker','!lockers','!earned helmets','!earned stumps','!earn+helmets','!earn+stumps','!unlockables'],
path:['Title screen','SHOP','STUMP SHOP','THE LOCKER'],
text:['THE LOCKER holds the helmets and stumps you earn from your stats, never sold. It shows what\'s earned, how to get the rest and how close you are.',
'It\'s a row in THE STUMP SHOP. There\'s a LOCKER button when you make a cricketer too.'],
aside:'Mine has a spare pencil and a sweater.',
q:['Where is the locker?','wheres the lokker','how do i earn helmets']},
{id:'missions',title:'TODAY\'S MISSIONS',big:'MISSIONS',go:'missions',
k:['!missions','!mission','!daily missions','!todays missions','!quests','!daily tasks'],
path:['Career hub','TODAY\'S MISSIONS'],
text:['Three missions a day, on the hub\'s TODAY\'S MISSIONS line: tap it to open the list. Play them yourself: a sim doesn\'t count. Other modes finish some of them too.',
'A cheat career has the CHEATS card there in place of the missions.'],
q:['Where are my missions?','how do missions work']},
{id:'streak',title:'THE STREAK',big:'THE STREAK',go:'missions',
k:['!streak+daily','!streak+mission','!streak+restore','!streak+lost','!streak+keep','!keep the streak','!lost my streak'],
path:['Career hub','TODAY\'S MISSIONS'],
text:['All 3 missions in a day keeps the streak going. A missed day breaks the streak. You can put it back by watching two adverts, from the missions card on the hub; if you stop after one, it is kept for a few days. The Full Game puts it back free.'],
q:['How do I keep my streak?','i lost my daily streak']},
{id:'daily_reward',title:'THE DAILY REWARD',big:'DAILY REWARD',go:'missions',
k:['!daily reward','!login reward','!welcome back','!free gift','!daily bonus','!double+coins','!double coins'],
path:['Career hub','DAILY REWARD'],
text:['The DAILY REWARD card comes on your first visit to the career each day. After a week away it\'s WELCOME BACK, with a gift.',
'One advert a day doubles the coins you earned that day: on the match report after the missions, or in TODAY\'S MISSIONS on the hub once all three are done.'],
q:['Where is the daily reward?','how do i double my coins']},

{id:'stats',title:'STATS BOOK',big:'STATS BOOK',go:'stats',
k:['!stats book','@stats','@statistics','@my numbers','@averages'],
path:['Career hub','STATS BOOK'],
text:['STATS BOOK is a tile in YOUR RECORDS on the hub (tapping your player card opens it too). LEADERBOARDS is at its foot.',
'Or ask me what your average is. It\'s quicker than scrolling.'],
q:['Where are my stats?','how do i see my stats']},
{id:'mybook',title:'MY BOOK',big:'MY BOOK',go:'book',
k:['!my book','@scorecards','@old scorecards','@partnerships','@milestones','@splits','@bests'],
path:['Career hub','MY BOOK'],
text:['MY BOOK is your own record book: BESTS, PARTNERSHIPS, MILESTONES, MATCHES (every scorecard), SPLITS and ODDBALLS.'],
q:['Where is my book?','where are my old scorecards']},
{id:'oddballs',title:'THE ODDBALLS',big:'THE ODDBALLS',go:'oddballs',
k:['!oddballs','!oddball','!odd records','!weird records','!slowest fifty','!slowest hundred','!longest duck','strange records'],
path:['Career hub','MY BOOK','ODDBALLS'],
text:['THE ODDBALLS are the odd records: the slowest fifty, the longest duck, the most expensive five-for and so on. Yours are on MY BOOK\'s ODDBALLS tab.',
'Every career\'s are in the title\'s RECORDS, and the game\'s own board is its BOARDS tab.'],
aside:'My favourite section. Somebody has to be slowest.',
q:['Where are the oddballs?','where is my slowest fifty']},
{id:'recordbook',title:'THE RECORD BOOK',big:'RECORD BOOK',go:'recordbook',
k:['!record book','!lifetime record book','!lifetime records','@records','@all time records','records+screen'],
path:['Title screen','RECORDS'],
text:['RECORDS on the title screen is the Lifetime Record Book: every career and PLAY NOW, with tabs from PLAYER to ODDBALLS. BOARDS, its first tab, has the best any player has managed. MY BOOK has a LIFETIME RECORD BOOK button too.',
'The world\'s records, every player\'s, are under THE WORLD.'],
q:['Where are the records?','how do i see the record book']},
{id:'world_records',title:'THE WORLD\'S RECORDS',big:'RECORD BOOK',go:'records',
k:['!world records+see','@world records','@test records','@odi records','@all time lists'],
path:['Career hub','THE WORLD','RECORD BOOK'],
text:['THE WORLD on the hub has a RECORD BOOK button: the world\'s records by format, every player in the game.'],
q:['Where can I see the world records?']},
{id:'leaderboards',title:'LEADERBOARDS',big:'LEADERBOARDS',go:'leaderboards',
k:['!leaderboards','!leaderboard','@high scores','boards'],
path:['Title screen','RECORDS','BOARDS'],
text:['BOARDS is the last tab of the Record Book (RECORDS on the title screen): SIX SMASH, HIGH SCORE, BOWLING, RUNS, WICKETS, DAILY and ODDBALLS, for today, this week or all time.',
'In a career, STATS BOOK has LEADERBOARDS at the foot.'],
q:['Where are the leaderboards?']},
{id:'achievements',title:'ACHIEVEMENTS',big:'ACHIEVEMENTS',go:'achievements',
k:['!achievements','!achievement','!trophies+play games','!badges'],
path:['Title screen','RECORDS','BOARDS','ACHIEVEMENTS'],
text:['BOARDS has an ACHIEVEMENTS card. It\'s also under GOOGLE PLAY GAMES on the Settings MORE tab. A cheat career doesn\'t count for them.'],
q:['Where are my achievements?']},
{id:'goal',title:'THE SEASON GOAL',big:'SELECTORS\' LETTER',go:'goals',
k:['!season goal','!season goals','!selectors letter','!pick+goal','!goal+season','@goals','@goal'],
path:['Career hub','The hub card','GOALS AND DREAMS'],
text:['At each season\'s start from 17 THE SELECTORS\' LETTER offers three goals. Pick one before the season\'s first match, or the coach picks the first.',
'The goal and its tracker are on the card under your next match. A tap opens GOALS AND DREAMS.'],
q:['Where is my season goal?','how do i pick a season goal']},
{id:'bucket',title:'THE BUCKET LIST',big:'THE BUCKET LIST',go:'goals',
k:['!bucket list','!bucketlist','!dreams','!career dreams','!wish list'],
path:['Career hub','The hub card','GOALS AND DREAMS','THE BUCKET LIST'],
text:['THE BUCKET LIST is in GOALS AND DREAMS: 28 career dreams for your role, ticked as they happen. One that can\'t happen any more is crossed out.',
'MY BOOK\'s MILESTONES has a row for it too.'],
q:['Where is the bucket list?','how do i see my dreams']},
{id:'sharecard',title:'SHARE CARDS',big:'SHARE CARDS',go:'goals',
k:['!share card','!season card','!career card','!share+career','!share+season','!share+stats','post+instagram','share'],
path:['Career hub','GOALS AND DREAMS','THE CAREER CARD'],
text:['GOALS AND DREAMS has THE SEASON CARD and THE CAREER CARD: your face and numbers on one picture, with SHARE.',
'A match result has a SHARE button of its own.'],
q:['How do I share my career?','where is the share card']},
{id:'plans',title:'CAREER PLANS',big:'CAREER PLANS',go:'plans',
k:['!career plan','!career plans','!white ball only','!red ball only','!only white ball','!only red ball','white ball','red ball',
'!push for international','!only t20s','!only tests','stop playing+format','give up+tests'],
path:['Career hub','CAREER PLANS','YOUR CAREER PLAN'],
text:['CAREER PLANS is a hub tile after school. From 20, YOUR CAREER PLAN offers ALL FORMATS, WHITE-BALL ONLY, RED-BALL ONLY or PUSH FOR INTERNATIONAL, each card saying what it gives, what it costs and how to come back.',
'From 28 it also lets you retire from a format.'],
q:['How do I change my career plan?','can i play white ball only']},
{id:'batpos',title:'WHERE YOU BAT',big:'CAREER PLANS',go:'plans',
k:['change+batting position','change+batting order','change+where+bat','move+up+order','bat+higher','bat+up the order','bat+lower','ask+open'],
path:['Career hub','CAREER PLANS','WHERE YOU BAT'],
text:['CAREER PLANS has WHERE YOU BAT: say where you want to bat and every side you play for answers. You can change it any time. A coach doesn\'t always say yes.'],
q:['How do I change my batting position?','can i bat higher up the order']},

{id:'yourside',title:'YOUR SIDE',big:'CAREER PLANS',go:'plans',
k:['change+domestic','change+province','change+state','leave+province','leave+state','new+domestic+team','switch+domestic','move+province','move+state'],
path:['Career hub','CAREER PLANS','YOUR SIDE'],
text:['CAREER PLANS has YOUR SIDE: the other sides in your country and which of them have a place for you. Ask one, and it makes you an offer at the season\'s end.'],
q:['How do I change my domestic side?','can i leave my province']},
{id:'retire',title:'RETIRING',big:'IS IT TIME?',go:'plans',
k:['!retire','!retirement','!retiring','end+career','quit+cricket','hang up+boots'],
path:['Career hub','CAREER PLANS'],


text:['From 28, CAREER PLANS lets you retire from one format. Retiring altogether: at a season\'s end the game asks IS IT TIME? at 37, or from 34 if your form or ratings fall away, or from 33 after a serious injury. At 45 the body decides: one last season.',
'A retired career gets a farewell, the Hall of Fame and THE NEXT GENERATION. AFTER THE GAME in the Hall of Fame has a coaching job.'],
live:'retire',
q:['How do I retire?','can i retire from test cricket']},
{id:'tournaments',title:'TOURNAMENTS',big:'TOURNAMENTS',go:'events',
k:['@tournaments','@tournament','@competitions','@cups','@world cup+career'],
path:['Career hub','TOURNAMENTS'],
text:['TOURNAMENTS is a hub tile (it joins the hub after your first few matches): every competition your side is in, its tables and its history.'],
q:['Where are the tournaments?']},
{id:'tables',title:'THE TABLE',big:'THE TABLE',go:'table',
k:['@table','@tables','@league table','@standings','@log','@points table','league table'],
path:['Career hub','Next match card','TABLE'],
text:['The TABLE chip on your next match card opens the table that match is in, with your place on it. Every other table is in TOURNAMENTS.'],
q:['Where is the league table?','how do i see the table']},
{id:'hof',title:'THE HALL OF FAME',big:'HALL OF FAME',go:'hof',
k:['@hall of fame','!hall of fame+where','!hall of fame+get into','!hall of fame+how'],
path:['Career hub','THE HALL OF FAME'],
text:['THE HALL OF FAME opens from the hub once you\'ve retired: the final career card, the all-time lists and the verdict.',
'Getting in takes 20 international caps or a top-120 place on an all-time list.'],
q:['Where is the Hall of Fame?','how do i get into the hall of fame']},

{id:'career_score',title:'THE CAREER SCORE',big:'CAREER SCORE',go:['hof','recordbook'],
k:['!career score','!career+score+worked out','!career+score+calculated','!score+to beat','!past your best'],
path:['Career hub','CAREER SCORE'],
text:['One number for a whole career: runs (1 each), wickets (16), catches (15), caps (50), trophies, awards, world top-10 places, bucket-list dreams (250) and the Hall of Fame. School, club and Under-19 cricket count a quarter.',
'Then times the difficulty: GENTLE 0.4, TIDY 0.6, FIERY 1, BRUTAL 1.6. It\'s on your player card on the hub, with TO BEAT: your best finished career.'],
live:'careerScore',
q:['How is career score worked out?','what is my career score','how do i beat my best career score']},
{id:'past_careers',title:'PAST CAREERS',big:'PAST CAREERS',go:'recordbook',
k:['!past careers','!past career','!old careers','!previous careers','!finished careers','!other careers'],
path:['Title screen','RECORDS','PLAYER','PAST CAREERS'],
text:['PAST CAREERS lists every finished career on this phone, best first, each with its score, years and best moment.',
'It\'s on the Record Book\'s PLAYER page, and on the Hall of Fame screen when a career ends.'],
q:['Where are my past careers?','past careers','where can i see my old careers']},

{id:'coachjob',title:'TAKE A JOB AS A COACH',big:'AFTER THE GAME',go:'hof',
k:['!job+coach','!coaching job','!become+coach','!retire+manager','!retire+coach','!coach+after+retire','!manage+after+retire','!after the game',

'!coach+after+retiring','!coach+retiring','!coach+retired','!coach+when+retire','!manage+after+retiring','!coach+once+retire'],
path:['THE HALL OF FAME','AFTER THE GAME','TAKE A JOB AS A COACH'],
text:['When your career ends, the Hall of Fame has AFTER THE GAME: TAKE A JOB AS A COACH starts a Manager career in the same world, your old team-mates a season older.',
'The job fits your story. It\'s on the retired career\'s hub too, one coaching job a career.'],
q:['How do I become a coach?','can i take a job as a coach','can i manage after i retire']},
{id:'calendar',title:'THE CALENDAR',big:'CALENDAR',go:'calendar',
k:['@calendar','@fixtures','@schedule','@fixture list'],
path:['Career hub','CALENDAR'],
text:['CALENDAR is a hub tile: the season\'s fixtures, played and to come.'],
q:['Where is the calendar?','where are my fixtures']},
{id:'skills',title:'SKILLS',big:'SKILLS',go:'skills',
k:['@skills','!skill points+spend','!spend+points','@train','@training','!upgrade+player','!improve+ratings','!level up'],
path:['Career hub','SKILLS'],
text:['SKILLS is a hub tile. Spend your skill points there to raise your ratings. The tile shows how many you have waiting.'],
q:['Where do I spend skill points?','how do i upgrade my player']},

{id:'mastery',title:'LEGEND PATHS AND FEATS',big:'LEGEND',go:'legend',
k:['!mastery','!mastery feats','!mastery feat','!feats','!feat','!legend points','!legend point','!legend slots','!signature','legend paths','legend path','legend','@legend','!strike bowler+legend','!strike bowler+path'],
path:['Career hub','SKILLS','LEGEND'],
text:['MASTERY FEATS are one-off moments in a match you play: five sixes in an innings, a hat-trick, three catches. Each pays a skill point or a legend point. A sim never counts.',
'LEGEND PATHS open with big senior milestones, like ten international hundreds. Three can be on at once, each a small edge.'],
live:'mastery',
q:['What are mastery feats?','what are legend paths','how do i get legend points','where are my feats']},
{id:'inbox',title:'THE INBOX',big:'INBOX',go:'news',
k:['!inbox','!messages','!mail','!emails','@news'],
path:['Career hub','INBOX'],
text:['INBOX is a hub tile: call-ups, results, letters and offers. The tile shows how many are unread.'],
q:['Where is my inbox?']},
{id:'money',title:'MONEY',big:'MONEY',go:'money',
k:['@money','@bank','!yacht','!buy+car','!buy+house','!lifestyle','@facilities','@staff','spend+money'],
path:['Career hub','MONEY'],
text:['MONEY is a hub tile once you\'re earning: THE BOOKS, then FACILITIES, STAFF, BATS, SPONSORS and LIFESTYLE (the car, the house, the yacht).'],
aside:'The yacht\'s T$15 million. I\'ve added it up twice.',
q:['Where is the money screen?','how do i buy a yacht']},
{id:'bats',title:'THE BAT SHOP',big:'BATS',go:'bats',
k:['!buy+bat','!new bat','!better bat','!bat shop','@bats','@my bat'],
path:['Career hub','MONEY','BATS','THE BAT SHOP'],
text:['MONEY\'s BATS tab is THE BAT SHOP. A better bat widens the sweet spot a little and sends a lofted shot further. You always use the best one you own.'],
q:['How do I buy a new bat?','where is my bat']},
{id:'batdeal',title:'BAT DEALS',big:'SPONSORS',go:'sponsors',
k:['bat deal','sponsor','sponsorship','endorsement'],
path:['Career hub','MONEY','SPONSORS'],
text:['Bat deals come to you: a maker offers one when you\'re worth it, and the MONEY tile shows a badge. Sign or decline on MONEY\'s SPONSORS tab.'],
q:['How do I get a bat deal?']},

{id:'offers',title:'CONTRACTS',big:'CONTRACTS',go:'offers',
k:['@offers','@contract offers','@contracts','!sign+contract','!change+team','!move+club','!transfer','reject+offer','refuse+offer','decline+offer','turn down+offer','say no+offer'],
path:['Career hub','CONTRACTS'],
text:['Contract offers land in CONTRACTS, a hub tile that joins the hub after your first few matches. Most come at a season\'s end.',
'Every offer can be turned down there. It says what happens next before you do. A franchise\'s retention can be swapped for the auction.'],
q:['Where are my offers?','how do i change teams']},

{id:'leagues',title:'FRANCHISE LEAGUES',big:'FRANCHISE LEAGUES',go:'offers',
k:['enter+league','enter+auction','enter+draft','join+league','play+in+league','register+league','register+auction',
'change+base+price','set+base+price','withdraw+league','withdraw+auction','@franchise leagues','@the leagues','!replacement+list'],
path:['Career hub','CONTRACTS','FRANCHISE LEAGUES'],
text:['Every franchise league has a row under FRANCHISE LEAGUES on CONTRACTS. Tap ENTER YOUR NAME, and for an auction pick a base price. Your agent enters you in the ones where you have a fair chance.',
'The leagues open after one senior match for your province. Each auction or draft is a night on the hub that you can watch or skip.'],
q:['How do I enter a league?','how do i join a league','how do i enter the auction']},
{id:'worldleagues',title:'WORLD LEAGUES',big:'WORLD LEAGUES',go:'lgtables',
k:['@world leagues','!world+leagues','!franchise+league+table','!franchise+league+champions','!franchise+league+awards'],
path:['Career hub','THE TABLE','WORLD LEAGUES'],
text:['WORLD LEAGUES has every franchise league\'s table, its champions and its awards, season by season. It is on THE TABLE, on TOURNAMENTS and at the foot of FRANCHISE LEAGUES on CONTRACTS.'],
q:['Where are the world leagues?','where are the franchise league tables']},
{id:'selectors',title:'THE SELECTORS',big:'THE SELECTORS',go:'selectors',
k:['@selectors','@the selectors'],
path:['Career hub','THE SELECTORS'],
text:['THE SELECTORS is a hub tile after school: the order they pick in and where you stand.',
'Or ask me "who\'s ahead of me?"'],
q:['Where are the selectors?']},
{id:'rivals',title:'RIVALS',big:'RIVALS',go:'rival',
k:['@rivals','@rival','@nemesis','change+rival','new+rival','pick+rival','remove+rival'],
path:['Career hub','RIVALS'],
text:['RIVALS is a hub tile (it joins the hub after your first few matches): your rival, the selection race and the sides that have your number. You can pick a new rival there, once a season.'],
q:['Where can I see my rival?']},
{id:'trophies',title:'TROPHY CABINET',big:'TROPHY CABINET',go:'cabinet',
k:['@trophy cabinet','@trophies','@awards','@medals'],
path:['Career hub','TROPHY CABINET'],
text:['TROPHY CABINET is a hub tile: every award and title. It joins the hub with your first trophy, or after a few matches.'],
q:['Where are my trophies?']},
{id:'timeline',title:'TIMELINE',big:'TIMELINE',go:'timeline',
k:['@timeline','@moments','@history+career'],
path:['Career hub','TIMELINE'],
text:['TIMELINE is a hub tile: your career\'s moments in order, from the first match.'],
q:['Where is my timeline?']},
{id:'captaincy',title:'CAPTAINCY',big:'CAPTAINCY',go:'captain',
k:['@captaincy','@captain screen','@armband'],
path:['Career hub','CAPTAINCY'],
text:['CAPTAINCY is a hub tile: your record as captain and who is captain now.'],
q:['Where is captaincy?']},
{id:'players',title:'PLAYERS',big:'PLAYERS',go:'players',
k:['!search+players','!search+player','!compare+players','!find+player','!player search','@players'],
path:['Career hub','PLAYERS'],
text:['PLAYERS is a hub tile: search anyone in the world and compare two of them.'],
q:['How do I search for a player?','can i compare players']},
{id:'feed',title:'THE FEED',big:'THE FEED',go:'feed',
k:['@feed','@the feed','@social media','@posts','@fans'],
path:['Career hub','THE FEED'],
text:['THE FEED is a hub tile: what the fans and the press are posting about you.'],
q:['Where is the feed?']},
{id:'world',title:'THE WORLD',big:'THE WORLD',go:'world',
k:['@the world','@world screen','@other teams','@world rankings','@rankings'],
path:['Career hub','THE WORLD'],
text:['THE WORLD is a hub tile: the rankings, the other sides, TOURNAMENTS and the world\'s RECORD BOOK.'],
q:['Where are the world rankings?']},
{id:'country',title:'YOUR COUNTRY',big:'YOUR COUNTRY',go:'country',
k:['@your country','@my country','@national team history','@country history'],
path:['Career hub','YOUR COUNTRY'],
text:['YOUR COUNTRY is a hub tile: your nation\'s series, results and history.'],
q:['Where is my country\'s history?']},
{id:'sim',title:'SIM A MATCH',big:'SIM',go:'hub',
k:['!sim+match','!simulate','!sim to','!skip+match','!auto play','sim'],
path:['Career hub','SIM'],
text:['On the hub, press and hold SIM on your next match: it plays it for you on your ratings. SIM TO plays on to a point you pick. Simming costs no ticket.',
'SIM stops for your own catches: take it, or SKIP and the sim decides. In a match, the pause card has SIM TO END (hold it).'],
q:['How do I sim a match?','can i skip a match']},
{id:'heir',title:'ALFIE',big:'THE HEIR',go:'heir',
k:['!alfie','!millie','!the heir','!heir','!coach+kid','!coach+young player','!mentor','@coach him','!nets+alfie'],
path:['Career hub','ALFIE ASKED FOR YOU','COACH HIM'],
text:['Alfie is the kid from the Feed. From 30 his club asks on the hub, ALFIE ASKED FOR YOU: COACH HIM, or NOT NOW and they ask again next season.',
'He grows mostly from your own cricket. Once a season THE NETS WITH ALFIE gives you one thing to teach him: pick it and WORK ON THIS. LET HIM FIND HIS OWN WAY gives him a higher peak later.',
'His hub card opens the ALFIE screen: his ratings and his career so far.'],
aside:'He reminds me of you. He keeps asking me for his average.',
q:['How do I coach Alfie?','where is the alfie screen','what should i teach alfie in the nets']},


{id:'women',title:'A WOMAN\'S CAREER',big:'MAN OR WOMAN',go:null,
k:['!as a woman','!play+woman','!woman+career','!women+cricket','!womens cricket','!female','!women in the game','!women+game'],
path:['Pro Career','NEW PRO','MAN OR WOMAN'],
text:['Yes. NEW PRO asks MAN OR WOMAN at the top of step 1: MAN is picked to start, and WOMAN is one tap away. The Manager Career asks too.',
'A woman\'s career is played in the women\'s game: the women\'s sides, their leagues and their World Cups, from school to the end.',
'In PLAY NOW every side picker has MEN\'S and WOMEN\'S.'],
q:['Can I play as a woman?','are there women in the game','is there womens cricket']},
{id:'family',title:'FROM HOME',big:'FROM HOME',go:'news',
k:['!from home','!family','!my mum','!my dad','!mum','!dad','!mother','!father','!parents','!first coach','!school mate','!old mate',
'!a coffee','!girlfriend','!boyfriend','!wife','!husband','!partner+coffee','!dating'],
path:['Career hub','INBOX','FROM HOME'],
text:['The people at home: your mum or dad, your first coach, an old school mate and, if you said yes to A COFFEE, a partner. Each writes once at a big moment (a first fifty, a first cap ...), as FROM HOME in the INBOX.',
'You have nothing to look after. They never change a match either.'],

q:['What is FROM HOME?','can i get a girlfriend','where do the messages from home go']},
{id:'press',title:'THE PRESS',big:'THE PRESS',go:'hub',
k:['!press conference','!interview','@the press'],
path:['Career hub','THE PRESS ARE WAITING'],
text:['After some matches THE PRESS ARE WAITING shows on the hub, under your next match. Tap it to answer them. One you skip is read out as a statement.'],
q:['Where is the press conference?']},
{id:'whatsnew',title:'WHAT\'S NEW',big:'WHAT\'S NEW',go:'whatsnew',
k:['!whats new','!what is new','!patch notes','!update notes','!changelog'],
path:['Career hub','WHAT\'S NEW'],
text:['WHAT\'S NEW lists what came in the last update.'],
q:['What\'s new?']},
{id:'hair',title:'THE HAIR',big:'ANY HAIR',go:'saves',
k:['!haircut','!hair','!hairstyle','!hair cut','!school+haircut','!school+hair'],
path:['Career hub','SAVES','NEW CAREER','HAIR'],
text:['Pick any hair you like on the HAIR tab when you make your cricketer, and he keeps it at school. The school makes no rules about it.',
'The schoolboy build and the young face are his age, not the school\'s.'],
aside:'Hair doesn\'t go in the book. Runs do.',
q:['Can I change my haircut?','does school change my hair']},
{id:'rosters',title:'NAMES',big:'NAMES',go:'set_more',
k:['!rosters','!roster','!edit+names','!rename+player','!edit+players','!change+player names','!name+pack','!names+pack','!rename+team','!real+names'],
path:['Title screen','SETTINGS','MORE','NAMES'],
text:['NAMES (EDIT) on the MORE tab renames any player or side, in every mode. RESET puts the game\'s name back.',
'YOUR PACK saves your names as a small file to send to a friend, and OPEN A PACK reads theirs. You see what it changes first, and UNDO takes it off.',
'A man your career\'s world made up is renamed from his player card: RENAME.'],
q:['How do I edit player names?','How do I share a name pack?']},


{id:'myname',title:'YOUR NAME',big:'NAMES',go:'set_more',
k:['!change+my name','!edit+my name','!rename+myself','!change+name+my cricketer','!rename+my cricketer'],
path:['Title screen','SETTINGS','MORE','NAMES'],
text:['Your own cricketer keeps the name you gave on step 1 of a new career, for the whole career.',
'NAMES on the MORE tab renames every other player and side, in every mode. RESET puts the game\'s name back.'],
aside:'I write your name in ink.',
q:['How do I change my name?','can i rename myself']},


{id:'hitsix',title:'HITTING A SIX',big:'LOFT',go:'howto',
k:['hit+six','hit+sixes','get+six','score+six','hit+further','hit+harder','hit it+air','!loft','!lofted','!loft+shot'],
path:['In a match','LOFT'],
text:['Turn LOFT on and time the shot: a PERFECT one off the middle goes furthest. LOFT stays on until you tap it off.',
'Into a gap on the rope it is always a boundary. A man out there can save it, and a lofted ball can be caught.'],
aside:'Sixes are my favourite. One tick, six runs.',
q:['How to hit a six','how do i hit sixes','how does loft work']},
{id:'saveplate',title:'WHAT A SAVE',big:'WHAT A SAVE',go:null,
k:['!what a save','!save plate','!six+saved','!saved+six','!saved+boundary','!boundary+saved','!fielder+saved','!no six','!stopped+six'],
path:['In a match','WHAT A SAVE'],
text:['WHAT A SAVE is a fielder out on the rope stopping a six: he sprints to where the ball crosses it and gets there in time. The plate names him and where he stood.',
'It\'s runs, never a wicket. A loft into an empty part of the rope is always a boundary, so the field map shows you the gaps.'],
q:['What is the save plate?','why was my six saved','what a save']},
{id:'strikebowler',title:'THEIR STRIKE BOWLER',big:'BROUGHT BACK',go:null,
k:['!strike bowler','!brought back','!best bowler+back','!their best bowler','!bring back+bowler'],
path:['In a match','THEIR STRIKE BOWLER'],
text:['When you are scoring big or fast, their captain brings back his best bowler with overs left: the over card says BROUGHT BACK, or THEIR STRIKE BOWLER for his first spell.',
'He sends every man the rules allow out to the rope too, and the FIELD CHANGE map shows them. Your timing is never touched.'],
q:['Why did they bring back their strike bowler?','strike bowler','what does brought back mean']},
{id:'fieldmap',title:'THE FIELD',big:'INFO · FIELD',go:null,
k:['!field map','!fielding positions','!see+field','!where+fielders','!field changes','!field change','!new field','field','fielders'],
path:['In a match','INFO','FIELD'],
text:['In a match, the INFO button (the i) opens the scoreboard. Its FIELD page is the map: the ring and every fielder, named.',
'When the captain moves a man, a FIELD CHANGE map shows at the next dead ball with him running to his new spot.'],
q:['Where is the field map?','what do the field changes mean','how do i see the fielders']},
{id:'photo',title:'PHOTO MODE',big:'PHOTO MODE',go:null,
k:['!photo mode','!photo','!photos','!screenshot','!take+picture'],
path:['In a match','Pause','PHOTO MODE'],
text:['In a match, pause and pick PHOTO MODE. Frame it, then DONE: the picture card has SHARE.'],
q:['Where is photo mode?','how do i take a photo']},
{id:'clip',title:'CLIP IT',big:'CLIP IT',go:'set_game',
k:['!clip it','!clip','!clips','!record+video','!save+video','!highlight+share'],
path:['In a match','After a big moment','CLIP IT'],
text:['After a big moment a CLIP IT button shows for a few seconds. Tap it and you get the clip on a loop with SHARE.',
'Turn it off in SETTINGS, GAME, BROADCAST, CLIP IT.'],
q:['Where is CLIP IT?','how do i record a clip']},
{id:'drs',title:'REVIEWS',big:'REVIEW?',go:null,
k:['!drs','!review+decision','!review+umpire','!challenge+umpire','!umpire+wrong','review'],
path:['In a match','REVIEW?','REVIEW'],
text:['After a close lbw or catch the REVIEW? card comes up: REVIEW or ACCEPT (WALK or FINE when you\'re the batter). School and club matches have no reviews, and neither has a domestic match at a club ground: no cameras there. PLAY NOW always has them.'],
q:['How do I use DRS?','can i review a decision']},
{id:'bowlerchange',title:'CHANGE BOWLER',big:'CHANGE BOWLER',go:null,
k:['!change bowler','!change+bowler','!pick+bowler','!choose+bowler'],
path:['In a match','Pause','CHANGE BOWLER'],
text:['In the field, the pause card has CHANGE BOWLER. The captain picks otherwise.'],
q:['How do I change the bowler?']},
{id:'scoreboard',title:'THE SCOREBOARD',big:'SCOREBOARD',go:null,
k:['!scoreboard','!wagon wheel','@scorecard','@live score'],
path:['In a match','Pause','SCOREBOARD'],
text:['In a match, tap the score bar (or the pause card\'s SCOREBOARD): NOW, the scorecard, partnerships, run rates, the wagon wheel and the field.',
'Old scorecards are in MY BOOK\'s MATCHES.'],
q:['Where is the scoreboard?','how do i see the wagon wheel']},
{id:'pause',title:'THE PAUSE CARD',big:'PAUSED',go:null,
k:['!pause','!pause menu','!quit+match','!leave+match','!restart+match'],
path:['In a match','Pause'],
text:['The pause button in a match opens PAUSED: RESUME, RESTART, SIM TO END, the scoreboard, PHOTO MODE, SETTINGS and QUIT.',
'A career match is saved after every ball, so quitting keeps your place.'],
q:['How do I pause?','how do i quit a match']},

{id:'playnow',title:'PLAY NOW',big:'PLAY NOW',go:'playnow',
k:['!play now','!quick play','!quick match','!quick game','!one off match','exhibition','other modes','game modes','other game modes'],
path:['Title screen','PLAY NOW'],
text:['PLAY NOW on the title screen: QUICK MATCH (always free), TODAY\'S CHALLENGE, ONE TO TRY (a new mode each day) and ALL WAYS TO PLAY, which holds the rest: the scenarios, the quick modes, the World Cup, the nets, PASS & PLAY and CUSTOM MATCH. Settings, MORE, LEARN: SHOW EVERYTHING keeps it all open.'],
q:['Where is Play Now?','how do i play a quick match','what other modes are there']},
{id:'nets',title:'THE NETS',big:'NETS',go:'nets',
k:['!nets','!practise this ball','!practice batting','!batting practice','practise','practice'],
path:['Title screen','PLAY NOW','ALL WAYS TO PLAY','NETS'],
text:['NETS is in PLAY NOW under ALL WAYS TO PLAY: PAD UP and face as many as you like.',
'After you\'re out, PRACTISE THIS BALL on the result bowls the ball that got you, three times.'],
q:['Where are the nets?','how do i practise batting']},
{id:'practicematch',title:'THE PRACTICE MATCH',big:'PRACTICE MATCH',go:'playnow',
k:['!practice match','!practise match','!whole team','!play+both teams','!first chase'],
path:['Title screen','SETTINGS','MORE','LEARN','THE FIRST CHASE'],
text:['THE PRACTICE MATCH (5 overs a side, you play the whole team) comes after THE FIRST CHASE: PRACTICE MATCH is on its WHAT NEXT? card.',
'THE FIRST CHASE is in Settings, under MORE, then LEARN.'],
q:['Where is the practice match?']},
{id:'daily',title:'TODAY\'S CHALLENGE',big:'TODAY\'S CHALLENGE',go:'daily',
k:['!daily challenge','!todays challenge','!challenge of the day'],
path:['Title screen','PLAY NOW','TODAY\'S CHALLENGE'],
text:['TODAY\'S CHALLENGE is near the top of PLAY NOW: one a day, the same for everyone, with its own streak.'],
q:['Where is the daily challenge?']},
{id:'scenarios',title:'SCENARIOS',big:'SCENARIOS',go:'scenarios',
k:['!scenarios','!scenario','!challenges','!the library'],
path:['Title screen','PLAY NOW','ALL WAYS TO PLAY','THE LIBRARY'],
text:['This week\'s three scenarios are in PLAY NOW under ALL WAYS TO PLAY, and THE LIBRARY has all 32, every one open. The stars only sort them: NEXT UP comes first.'],
q:['Where are the scenarios?']},
{id:'thisweek',title:'THIS WEEK',big:'THIS WEEK',go:'scenarios',
k:['this week','@this week','!this week+scenario','!this week+challenge','!boxing day','!real+calendar','!real cricket','!real+fixture','!real+series','!weekly+scenario'],
path:['Title screen','PLAY NOW','ALL WAYS TO PLAY','THIS WEEK'],
text:['THIS WEEK in PLAY NOW is three scenarios, new every Monday. When a big series, a final or a qualifier is on in real cricket, up to three of them are that week\'s match, played with the game\'s own sides, with its name in amber over the title.',
'Their stars count for the week only, not for the library.'],
q:['Where are this week\'s scenarios?','is there a boxing day test scenario','do the scenarios follow real cricket']},
{id:'worldcup',title:'THE WORLD CUP',big:'WORLD CUP',go:'worldcup',
k:['!world cup mode','@world cup','play+world cup','start+world cup'],
path:['Title screen','PLAY NOW','ALL WAYS TO PLAY','WORLD CUP'],
text:['WORLD CUP is in PLAY NOW under ALL WAYS TO PLAY: START THE CUP, and CONTINUE picks it up later. In a career, your World Cups are in TOURNAMENTS.'],
q:['How do I play a World Cup?']},
{id:'quickmodes',title:'QUICK MODES',big:'QUICK MODES',go:'playnow',
k:['!six smash','!super over','!last over to win','!bowl them out','!bowl out','!quick modes'],
path:['Title screen','PLAY NOW','ALL WAYS TO PLAY','QUICK MODES'],
text:['QUICK MODES in PLAY NOW, under ALL WAYS TO PLAY: SIX SMASH, SUPER OVER, LAST OVER TO WIN and BOWL THEM OUT.'],
q:['Where is six smash?','how do i play a super over']},
{id:'pnp',title:'PASS & PLAY',big:'PASS & PLAY',go:'pnp',
k:['!pass and play','!two player','!2 player','!play+friend','!play+mate','!local multiplayer','!same phone'],
path:['Title screen','PLAY NOW','ALL WAYS TO PLAY','PASS & PLAY'],
text:['PASS & PLAY is two of you on one phone, taking turns. It\'s in PLAY NOW under ALL WAYS TO PLAY.'],
q:['Can I play with a friend?','two player mode']},
{id:'online',title:'ONLINE PLAY',big:'NOT YET',go:'pnp',none:true,
k:['!online','!multiplayer','!play online','!versus online','!pvp','!against+people'],
path:['Title screen','PLAY NOW','ALL WAYS TO PLAY','PASS & PLAY'],
text:[SUGG,'There\'s no online play. PASS & PLAY is two of you on one phone.'],
q:['Is there online multiplayer?','can i play online']},
{id:'custommatch',title:'CUSTOM MATCH',big:'CUSTOM MATCH',go:'custommatch',
k:['!custom match','!choose+teams','!pick+ground','!choose+ground','!pick+venue','!set+overs'],
path:['Title screen','PLAY NOW','ALL WAYS TO PLAY','CUSTOM MATCH'],
text:['CUSTOM MATCH in PLAY NOW (under ALL WAYS TO PLAY) lets you pick the sides, the overs, the ground and the difficulty.'],
q:['How do I pick the ground?','custom match']},

{id:'playmatch',title:'PLAY A MATCH',big:'PLAY A MATCH',go:'qmatch',
k:['!play a match','!any two sides','!any two teams','!pick+both sides','!pick+both teams','!choose+both teams','!choose+both sides',
'!test match+play now','!t10+match','!50 over+match','!play+test match','!full+test match'],
path:['Title screen','PLAY NOW','PLAY A MATCH'],
text:["PLAY A MATCH is in PLAY NOW, under QUICK MATCH. Pick T10, T20, 50 OVERS or a TEST, then any two sides in the game, men's or women's.",
'You play every ball your side bats and bowls. MATCH CENTRE on the pause card sims ahead. It saves as you go.',
'A friendly: nothing goes in a record book. You get three lives a match. A new match uses a PLAY NOW game.'],
q:['How do I play a match?','can i pick any two teams','how do i play a test match']},
{id:'impact',title:'THE IMPACT PLAYER',big:'IMPACT PLAYER',go:null,
k:['!impact player','!impact players','!impact sub','!impact substitute','!impact rule','!impact+bench','!sit out+innings','!sat out+innings','!come on+innings'],
path:['In a match','IMPACT PLAYER'],
text:["The Impact Player is a rule in the men's Premier T20 League only. No other league, Play Now or international cricket has it.",
'Each side names five on the bench and may swap one in once a match. The player who goes off takes no further part.',
'Your side never takes you off. If you only bat or only bowl, you may sit out one innings and come on for the other. The toss card says so.'],
q:['What is the impact player?','why did i sit out the first innings','does the impact player rule apply']},
{id:'designated',title:'THE DESIGNATED BATTER AND FIELDER',big:'BIG BIFF RULE',go:null,
k:['!designated batter','!designated fielder','!designated player','!designated','!big biff rule'],
path:['In a match','DESIGNATED BATTER AND FIELDER'],
text:["The designated batter and fielder is a rule in the men's Big Biff League only.",
'At the toss each side may name a batter who only bats and a fielder who only fields. They share one place in the eleven. You are never one of them.'],
q:['What is a designated batter?','what is the designated fielder','what is the big biff rule']},

{id:'onetotry',title:'ONE TO TRY',big:'ONE TO TRY',go:'playnow',
k:['!one to try','!show everything','!new mode','!new modes','!hidden modes','!more modes','!all the modes','new+mode'],
path:['Title screen','PLAY NOW','ONE TO TRY'],
text:['ONE TO TRY on PLAY NOW is one way to play a day, with why. It is never locked: everything it brings is in ALL WAYS TO PLAY already.',
'SHOW EVERYTHING (Settings, MORE, LEARN) puts it all in sight at once.'],
q:['What is one to try?','where are the new modes','how do i show everything']},
{id:'dailysmash',title:'THE DAILY SMASH',big:'THE DAILY SMASH',go:'playnow',
k:['!daily smash','!dailysmash','!same 20 balls','!smash+today','!smash+daily'],
path:['Title screen','PLAY NOW','THE DAILY SMASH'],
text:['THE DAILY SMASH is Six Smash with the same 20 balls for everyone that day. Your first try counts; every try after it is free practice.',
'It sits under TODAY\'S CHALLENGE once ONE TO TRY has shown it. Before that it is in ALL WAYS TO PLAY, under QUICK MODES.'],
q:['Where is the daily smash?','what is the daily smash']},
{id:'weekmedal',title:'THE WEEK\'S MEDAL',big:'THE WEEK\'S MEDAL',go:'scenarios',
k:['!weeks medal','!week medal','!weekly medal','!medal+this week','!medal+scenarios','!honours board'],
path:['Title screen','PLAY NOW','ALL WAYS TO PLAY','THIS WEEK'],
text:['Finish all three of THIS WEEK\'s scenarios with a star or more and a medal goes in THE CABINET: gold for all nine stars, silver for six or more, else bronze.',
'Better stars later in the week move it up. There is one medal a week.'],
q:['How do I get the week\'s medal?','what is the weekly medal']},
{id:'seasons',title:'THE SUMMER OF TESTS',big:'THE SUMMER OF TESTS',go:'playnow',
k:['!summer of tests','!summer+tests','!test sweater','!seasonal event','!season+goals','!test+goals'],
path:['Title screen','PLAY NOW','THE SUMMER OF TESTS'],
text:['From 3 Dec to 31 Jan, THE SUMMER OF TESTS has three Test goals: win a Test, make fifty in a Test, and take three wickets or bat 60 balls in one Test innings.',
'All three put a medal in THE CABINET and THE TEST SWEATER helmet in THE LOCKER. It comes back every year. Its strip is on PLAY NOW, or in ALL WAYS TO PLAY until ONE TO TRY shows it.'],
q:['What is the summer of tests?','how do i get the test sweater helmet']},
{id:'makeseries',title:'MAKE A SERIES',big:'MAKE A SERIES',go:'series',
k:['!make a series','!make a tournament','!series mode','!tournament mode','!my own tournament','!own tournament','play+series'],
path:['Title screen','PLAY NOW','ALL WAYS TO PLAY','MAKE A SERIES'],
text:['MAKE A SERIES is in PLAY NOW under ALL WAYS TO PLAY: any two sides, 3 or 5 matches, T10, T20, ODI or a Test. Or A TOURNAMENT of 4, 6 or 8 sides.',
'It saves after every match, so CONTINUE picks it up.'],
q:['How do I make a series?','can i make my own tournament']},
{id:'greats',title:'THE GREATS',big:'THE GREATS',go:'playnow',
k:['!the greats','!all time xi','!all-time xi','!alltime xi','!world xi','!greatest+team','!greatest+xi','!legends+xi'],
path:['Title screen','PLAY NOW','QUICK MATCH','THE GREATS'],
text:['THE GREATS are every nation\'s all-time XI and a World XI, made from the game\'s own players. Pick them in any side picker in PLAY NOW: QUICK MATCH, MAKE A SERIES and the rest.'],
q:['Where are the greats?','can i play an all time xi']},
{id:'gully',title:'GULLY',big:'GULLY',go:'gully',
k:['!gully cricket','!gully mode','!street cricket','!house rules','!tennis ball','!tape ball','!gali','@gully','play+gully'],
path:['Title screen','PLAY NOW','ALL WAYS TO PLAY','GULLY'],
text:['GULLY is street cricket in a lane: a tennis ball, six overs, four batters and house rules. THE GATE IS SIX, OVER THE WALL IS OUT, RETIRE AT 20, LAST MAN ALONE, ONE TIP, NO LBW and a TRIAL BALL.',
'It is in PLAY NOW under ALL WAYS TO PLAY, and it is free.'],
q:['Where is gully cricket?','is there street cricket','what are the house rules']},
{id:'homelane',title:'HOME LANE',big:'HOME LANE',go:'hub',
k:['!home lane','!loftys lane','!lofty','!chalk wall','!high street cricket','!kids+street','!street+invite','!lane+invite'],
path:['Career hub','OFF THE FIELD'],
text:['At 15 to 17 the kids on your street may ask you to play in the lane in the summer holidays, three times at most. Later LOFTY\'S LANE, a street-cricket channel, may invite you after a big moment.',
'Both come as an OFF THE FIELD card on the hub. NOT TODAY loses nothing. Your best is chalked on the lane\'s wall.'],
q:['What is home lane?','how do i get on loftys lane']},
{id:'shotbook',title:'THE SHOT BOOK',big:'THE SHOT BOOK',go:['shotbook','set_more'],
k:['!shot book','!shotbook','!list of shots','!shot list','!every shot','!all the shots','!what shots','!how+play+shot','!how+bowl+delivery'],
path:['Title screen','SETTINGS','MORE','LEARN','THE SHOT BOOK'],
text:['THE SHOT BOOK has all 21 shots and 20 balls: each one played on a loop, how you play it with your controls, when it works and the risk.',
'It is in Settings under MORE, LEARN, and on the NETS screen. TRY IT IN THE NETS bowls you 12 that suit it.'],
q:['Where is the shot book?','is there a list of shots']},
{id:'keepernets',title:'CATCH AND KEEPER PRACTICE',big:'CATCHING',go:'nets',
k:['!keepers nets','!keeper nets','!keeping practice','!practise+keeping','!practice+keeping','!keeper+practice','!stumping+practice','!wicketkeeping+practice','!catch practice','!catching practice','!practise+catching','!practice+catching'],
path:['Title screen','PLAY NOW','ALL WAYS TO PLAY','NETS','CATCHING'],
text:['The NETS screen has a CATCHING tab: CATCH PRACTICE (a coach hits you 10) and THE KEEPER\'S NETS (10 takes and stumpings standing up).',
'In a Pro Career a wicketkeeper finds THE KEEPER\'S NETS in his nets too.'],
q:['Where is catch practice?','how do i practise keeping']},
{id:'partner',title:'PARTNER ORDERS',big:'PARTNER ORDERS',go:null,
k:['!partner orders','!tell+partner','!order+partner','!partner+block','!partner+go hard','!non striker+partner','!other end+partner'],
path:['In a match','PARTNER'],
text:['In a Pro Career match, when you wait at the other end, the PARTNER chip tells the batter on strike how to play: OWN GAME, BLOCK or GO HARD.',
'It lasts until you change it, he is out or the innings ends.'],
q:['How do I tell my partner to block?','where are the partner orders']},
{id:'skipper',title:'THE CAPTAIN\'S ASK',big:'SKIPPER',go:null,
k:['!captains ask','!skippers ask','!skipper ask','!skipper+job','!skipper+asks','!captain+asks me','!captain+job+over'],
path:['In a match','A match report'],
text:['Now and then in a Pro match your captain asks one small job for an over, like 9 OFF THIS OVER or KEEP IT UNDER 8. It shows on the over card as SKIPPER.',
'Done, it is on the match report and your form goes up a little. Missed, nothing happens.'],
q:['What is the captains ask?','where is the skippers ask']},
{id:'rain',title:'RAIN',big:'RAIN',go:null,
k:['!rain','!rained','!raining','!rain delay','!washed out','!washout','!revised target','!duckworth','!dls','!no result'],
path:['In a match','REVISED TARGET'],
text:['Rain can stop a Pro Career T20 or ODI once, from club level up. The match is SHORTENED with a REVISED TARGET, CALLED OFF and decided on par, or WASHED OUT as NO RESULT.',
'Never in school cricket, a Test, a T10 or PLAY NOW.'],
q:['Why was my match shortened by rain?','how is the revised target worked out']},
{id:'umpire',title:'THE DAY\'S UMPIRE',big:'THE UMPIRE',go:null,
k:['!umpire','!umpires','!days umpire','!front foot','!front-foot','!no ball check','!no-ball check','!gives lbws'],
path:['In a match','Pause','SCOREBOARD'],
text:['Some umpires have a habit, shown on the toss card: GIVES LBWS, or NOT OUT UNLESS IT\'S PLUMB. It is the same all match.',
'A wicket off a no-ball is checked on the front foot: if it was a no-ball, you are not out.'],
q:['Why does the umpire give so many lbws?','what is the front foot check']},
{id:'winpredictor',title:'THE WIN PREDICTOR',big:'WIN PREDICTOR',go:null,
k:['!win predictor','!win chance','!chance of winning','!win probability','!win graph','!turning point'],
path:['In a match','Pause','SCOREBOARD'],
text:['The chance of winning is on the live scoreboard\'s NOW page, on the innings break card and as the WIN graph after a match, beside the WORM and the MANHATTAN.',
'It is for T10, T20 and one-day matches. Never on the batting screen while you bat.'],
q:['Where is the win predictor?','what is my chance of winning']},
{id:'sharexi',title:'SHARE YOUR XI',big:'SHARE YOUR XI',go:'playnow',
k:['!share+xi','!share+my team','!team code','!xi code','!share+kit','!friend+xi','!their xi'],
path:['Title screen','PLAY NOW','QUICK MATCH','SHARE YOUR XI'],
text:['QUICK MATCH has SHARE YOUR XI · ENTER A CODE under THE TEAMS: send your side, its names and its kit as a code, or paste a friend\'s.',
'You see what changes first, and UNDO puts yours back.'],
q:['How do I share my team?','where do i put a team code']},
{id:'firstweek',title:'YOUR FIRST WEEK',big:'YOUR FIRST WEEK',go:null,
k:['!first week','!week card','!your first week','!wrapped'],
path:['Title screen','YOUR FIRST WEEK'],
text:['On the seventh day you play, the title shows YOUR FIRST WEEK once: your matches, runs, wickets, sixes and best moment as a picture to share.',
'It shows once. NOT NOW closes it for good.'],
q:['What is your first week?','where did the first week card go']},
{id:'mgrchallenges',title:'MANAGER CHALLENGES',big:'CHALLENGES',go:'manager',
k:['!manager challenge','!manager challenges','!fallen giant','!set starts','!manager+scenario','!challenge+manager'],
path:['Title screen','MANAGER CAREER','NEW CAREER','THE START','CHALLENGES'],
text:['A new Manager career\'s THE START step has CHALLENGES: six set starts, each with a story, one goal and a deadline, like A FALLEN GIANT.',
'After the start every rule is the normal one.'],
q:['Where are the manager challenges?','how do i play a fallen giant']},

{id:'settings',title:'SETTINGS',big:'SETTINGS',go:'set_controls',
k:['!settings','!options','!setting','!preferences'],
path:['Title screen','SETTINGS'],
text:['SETTINGS is a corner button on the title screen, and on the pause card in a match. Four tabs: CONTROLS, GAME, SOUND and MORE.'],
q:['Where are the settings?','setings']},
{id:'titlescreen',title:'THE TITLE SCREEN',big:'TITLE SCREEN',go:'title',
k:['!title screen','!main menu','!home screen','!go home','!menu','!leave+career','!exit+career'],
path:['Career hub','Back to title'],
text:['The house button at the top left of the hub goes back to the title screen. Your career is saved.'],
q:['How do I get to the main menu?','how do i leave the career']},
{id:'bug',title:'REPORT A PROBLEM',big:'REPORT A PROBLEM',go:'set_more',
k:['!report+problem','!bug','!bugs','!crash','!crashed','!glitch','broken','!feedback','!contact+developer','!suggestion'],
path:['Title screen','SETTINGS','MORE','BUG REPORTS','REPORT A PROBLEM'],
text:['REPORT A PROBLEM is on the MORE tab, and on the pause card in a match. Say what happened in your own words.'],
aside:'I note every one. In red.',
q:['How do I report a bug?','the game crashed']},
{id:'privacy',title:'PRIVACY',big:'PRIVACY',go:'set_more',
k:['!privacy','!consent','!gdpr','!data+personal','!tracking'],
path:['Title screen','SETTINGS','MORE','THE SHOP','PRIVACY POLICY'],
text:['PRIVACY POLICY (READ) is on the MORE tab. Where the law needs it, PRIVACY OPTIONS is there too, to change the advert consent.'],
q:['Where is the privacy policy?']},
{id:'credits',title:'CREDITS',big:'CREDITS',go:'set_more',
k:['!credits','!who made this','!who made the game','!developer','!who built','!made this game'],
path:['Title screen','SETTINGS','MORE','ABOUT','CREDITS'],
text:['CREDITS is at the foot of the MORE tab, under ABOUT.'],
q:['Who made this game?']},
{id:'reset',title:'RESET',big:'RESET',go:'set_more',
k:['!reset settings','!reset records','!reset+settings','!reset+records','!default settings','!factory reset'],
path:['Title screen','SETTINGS','MORE','RESET SETTINGS'],
text:['RESET SETTINGS on the MORE tab puts CONTROLS, GAME, SOUND, COMFORT or PLAY NOW SETUP back as they came. RESET RECORDS wipes the Record Book and asks first.',
'Your careers aren\'t touched by either.'],
q:['How do I reset my settings?']},
{id:'scorer',title:'THE SCORER',big:'YOU FOUND ME',go:null,
k:['@scorer','@the scorer','@norman','@ask the scorer'],
path:['Career hub','THE SCORER'],
text:['You\'re talking to him. I\'m THE SCORER tile under YOUR RECORDS on the hub, and STATS BOOK has a button for me.',
'Ask me about your career. I can tell you where anything is in the game too.'],
q:['Where is the scorer?']}
];
var BY={};
TOPICS.forEach(function(t){BY[t.id]=t;});


var CONTRACT={whats:'what is',wheres:'where is',wher:'where',whre:'where',hows:'how is',whos:'who is',im:'i am',ive:'i have',
cant:'can not',cannot:'can not',dont:'do not',doesnt:'does not',isnt:'is not',u:'you',ur:'your',r:'are',wat:'what',hw:'how',pls:'',plz:'',
please:'',bro:'',norman:'norman',todays:'todays',captains:'captains',theres:'there is',thers:'there is',wanna:'want to',gonna:'going to',
colour:'colour',color:'color',ad:'ads',advertisement:'advert',advertisements:'adverts',setings:'settings',settigns:'settings',

disappeared:'disappear',dissapeared:'disappear',disapeared:'disappear',dissapear:'disappear',disapear:'disappear',vanished:'vanish',wiped:'deleted'};
var QUOTES=new RegExp('['+String.fromCharCode(8217,8216,96,180)+']','g');
var WORDSET={};
TOPICS.forEach(function(t){t.k.forEach(function(k){k.replace(/^[!@]/,'').split(/[ +]/).forEach(function(w){if(w)WORDSET[w]=1;});});});
var WORDLIST=Object.keys(WORDSET).filter(function(w){return w.length>=5;});

var KEEP={};
('where there these those which while would could should about after again being below between change changes check clean close '+
'every first found front going great house learn least never other place plays right score scored scores since sixes small '+
'still their thing think three times today under until using wants watch while whole world worst wrong years catch catches '+
'match matches games player players season seasons runs wickets innings bowled batting bowling fielding average highest '+
'lowest money career careers record records fifty fifties hundred hundreds stand stands rival rivals coach coaches start '+
'started level levels table tables point points stump stumps stumped stumping stumpings sheet chest cheap cheer cheers').split(' ').forEach(function(w){KEEP[w]=1;});
function dist(a,b,max){
if(Math.abs(a.length-b.length)>max)return max+1;
var d=[],i,j;
for(i=0;i<=a.length;i++)d[i]=[i];
for(j=0;j<=b.length;j++)d[0][j]=j;
for(i=1;i<=a.length;i++){
for(j=1;j<=b.length;j++){
var c=a.charAt(i-1)===b.charAt(j-1)?0:1;
var v=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);
if(i>1&&j>1&&a.charAt(i-1)===b.charAt(j-2)&&a.charAt(i-2)===b.charAt(j-1))v=Math.min(v,d[i-2][j-2]+1);
d[i][j]=v;
}
}
return d[a.length][b.length];
}
var FIX={};
function known(w){var A=TC.ProAsk;return!!(A&&typeof A._known==='function'&&A._known(w));}
function fix(w){
if(WORDSET[w]||w.length<4||KEEP[w]|| /\d/.test(w))return w;
if(has(FIX,w))return FIX[w];


if(w.length===4){
var cut=known(w)?[]:WORDLIST.filter(function(x){return x.length===5&&x.slice(0,4)===w;});
FIX[w]=cut.length===1?cut[0]:w;
return FIX[w];
}
var out=w;

if(/s$/.test(w)&&WORDSET[w.slice(0,-1)])out=w.slice(0,-1);
else if(/es$/.test(w)&&WORDSET[w.slice(0,-2)])out=w.slice(0,-2);
else if(!known(w)&& !/(ing|ed)$/.test(w)){
var max=w.length>=8?2:1,best=null,bd=max+1;
for(var i=0;i<WORDLIST.length;i++){var d=dist(w,WORDLIST[i],max);if(d<bd){bd=d;best=WORDLIST[i];}}
if(best&&bd<=max)out=best;
}
FIX[w]=out;
return out;
}

function norm(text){
var t=' '+str(text).toLowerCase().replace(QUOTES,"'")+' ';
t=t.replace(/'s\b/g,'s').replace(/'/g,'').replace(/&/g,' and ').replace(/[-_/]/g,' ').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
var ws=t.split(' ').map(function(w){return has(CONTRACT,w)?CONTRACT[w]:w;}).join(' ').split(' ').filter(Boolean);
return ws.map(fix).join(' ');
}

var NAV= /(^| )(where is|where are|where can|where would|where could|where do i (find|see|get|go|look|change|turn|set|open|check|buy|spend|start|play|pick)|where abouts|whereabouts|find|open|see|view|show me|take me|go to|get to|access|look at|check|screen|page|tile|menu|button|tab)( |$)/;

var HOW= /(^| )(how (do|can|does|would|should|did) (i|you|we)|how to|how is|how are|why|where did|missing|gone|disappear|vanish|can i|could i|is it possible|is there|are there|what is|what are|what does|tell me about|explain|change|turn|switch|set|unlock|buy|purchase|get|start|make|use|enable|disable|mute|adjust|spend|earn|save|restore|delete|remove|reset|undo|stop|increase|decrease|need|want|lost|lose|keep|pick|choose|play|edit|rename|retire|move|sim|skip|share|post|report|fix|help)( |$)/;
var CAREER= /(^| )(how many|how much|how often|how long|when did|when was|when is|when will|who is|who are|who has|who gets|what is my|what are my|what was my|what were my|do i have|have i|did i|am i|was i|my (highest|best|lowest|worst|average|last|first|record|records|score|form))( |$)/;

function stem(w){return w.length>=4&& /s$/.test(w)&& !/ss$/.test(w)?w.slice(0,-1):w;}
function stemAll(t){return t.split(' ').map(stem).join(' ');}

TOPICS.forEach(function(t){
var seen={};
t.keys=[];
t.k.forEach(function(k0){
var mode=k0.charAt(0)==='!'?'strong':k0.charAt(0)==='@'?'where':'how',k=mode==='how'?k0:k0.slice(1);
var parts=k.split('+').map(stemAll),id=parts.join('+');
if(seen[id])return;
seen[id]=1;
t.keys.push({mode:mode,parts:parts,set:parts.length>1,words:parts.join(' ').split(' ').length});
});
});
function inText(s,key){
for(var i=0;i<key.parts.length;i++){if(s.indexOf(' '+key.parts[i]+' ')<0)return 0;}
return key.words*2+(key.set?2:1);
}

function match(text){
var s=norm(text);
if(!s)return null;
var nav=NAV.test(s),how=HOW.test(s),car=CAREER.test(s),ss=' '+stemAll(s)+' ',best=null;
TOPICS.forEach(function(t,ti){
var sc=0,n=0,why=null;
t.keys.forEach(function(key){
var v=inText(ss,key),mode=key.mode;
if(!v)return;
var okK=mode==='strong'||(mode==='where'&&nav)||(mode==='how'&&(nav||(how&& !car)));
if(!okK)return;
v+=mode==='strong'?1:0;
n++;
if(v>sc)sc=v;
if(!why||mode==='strong')why=mode;
});
if(n>1)sc+=(n-1)*0.1;
if(sc>0&&(!best||sc>best.score))best={topic:t,score:sc,why:why,i:ti};
});
return best?{topic:best.topic,score:best.score,why:best.why}:null;
}


var LIVE={
cheat:function(p){var C=TC.Cheat;return C&&typeof C.isCheat==='function'&&C.isCheat(p)?'This career is a cheat career. The button below opens the cheat menu.':null;},
cheatGate:function(){
var C=TC.Cheat,g=C&&typeof C.gate==='function'?C.gate():null;
if(!g)return null;
if(g.owned)return'You have the Full Game. That makes it free for you.';
if(g.ok)return'You\'ve watched all 3. It\'s unlocked: pick it when you start a new career.';
return'You\'ve watched '+g.n+' of '+g.need+'.';
},
difficulty:function(p){var D=TC.Diff;return D&&typeof D.name==='function'&&p&&p.difficulty?'This career is on '+str(D.name(p.difficulty)).toUpperCase()+'.':null;},
tickets:function(){
var S=TC.Store,t=S&&typeof S.tickets==='function'?S.tickets():null;
if(!t)return null;
if(t.unlimited)return'You have the Full Game: no tickets needed.';
return'You have '+t.n+' of '+t.max+' right now.';
},

careerScore:function(p){
var CS=TC.CareerScore,sc=CS&&typeof CS.of==='function'&&p?CS.of(p):null;
if(!sc)return null;
if(sc.none)return sc.none==='cheat'?'A cheat career has no score.':'A custom career has no score.';
if(typeof sc.n!=='number')return null;
var tier=sc.tier&&sc.tier.label?' ('+str(sc.tier.label)+')':'';
return'This career so far: '+(typeof CS.fmt==='function'?CS.fmt(sc.n):String(Math.round(sc.n)))+tier+'.';
},
mastery:function(p){
var L=TC.Legend,v=L&&typeof L.view==='function'&&p&&p.ratings?L.view(p):null;
if(!v||typeof v.paths!=='number'|| !v.feats)return null;
return'You have '+v.paths+' of '+v.pathsOf+' paths open and '+v.featsDone+' of '+v.feats.length+' feats done.';
},

retire:function(p){
var St=TC.ProStories,R=St&&typeof St.retireAges==='function'&&p&&p.stats?St.retireAges(p):null;
if(!R||p.retired)return null;
var a=Number(p.age)||0,pre=R.push?'You have left a format, so for you it is '+R.full+', '+R.form+' and '+R.injury+'. ':'';
if(a>=R.full)return pre+'You\'re '+a+': the question comes at this season\'s end.';
var n=R.full-a;
return pre+'You\'re '+a+': '+n+(n===1?' season':' seasons')+' from '+R.full+(a>=R.form-1?', sooner if your form drops.':'.');
},
coins:function(){
var C=TC.Coins;
if(!C||typeof C.balance!=='function'||(typeof C.ready==='function'&& !C.ready()))return null;
var b=C.balance();
return'You have '+String(Math.round(b)).replace(/\B(?=(\d{3})+(?!\d))/g,',')+(b===1?' coin.':' coins.');
}
};


function launchBuild(){
var cur=String(TC.VERSION||'').split('-')[0];
return!cur||cur==='1.0'||cur==='1.0.0'|| /^0\./.test(cur);
}

function answer(p,m){
if(typeof m==='string')m=match(m);
var t=m&&m.topic?m.topic:(m&&BY[m.id]?BY[m.id]:null);
if(!t)return null;
var text=t.text.slice(),lv=t.live&&LIVE[t.live]?safe(function(){return LIVE[t.live](p);},null):null;
if(lv)text.push(lv);
var go=arr(t.go).length?t.go.slice():(t.go?[t.go]:[]);

var noNotes=t.id==='whatsnew'&&launchBuild();
if(noNotes){text=['This is the first version of the game, so there is nothing new to list yet.'];go=[];}


var noPath=t.id==='whatsnew';
var out={family:'howto',topic:t.id,title:t.title,big:t.big,path:noPath?[]:t.path.slice(),text:text,aside:t.aside||null,go:go,
none: !!t.none,facts:{topic:t.id},follow:related(t,2)};

var Hr=TC.ProHeir;
if(t.id==='heir'&&p&&(p.g==='f'||(Hr&&Hr.renamed&&Hr.renamed(p)))&&Hr&&typeof Hr.her==='function'){
['title','big','aside'].forEach(function(k){out[k]=Hr.her(p,out[k]);});
out.path=out.path.map(function(s){return Hr.her(p,s);});out.text=out.text.map(function(s){return Hr.her(p,s);});
}
return out;
}

var NEXT={cheat:['cheat_unlock','locker'],cheat_unlock:['cheat','fullgame'],backup:['restore','undo_restore'],restore:['undo_restore','backup'],
undo_restore:['backup','cloud'],tickets:['fullgame','sim'],fullgame:['tickets','cheat_unlock'],coins:['locker','missions'],locker:['helmets','coins'],
helmets:['locker','coins'],stumpshop:['locker','coins'],missions:['streak','daily_reward'],difficulty:['controls','largetext'],controls:['timing','camera'],
stats:['mybook','oddballs'],mybook:['oddballs','recordbook'],oddballs:['recordbook','leaderboards'],goal:['bucket','sharecard'],bucket:['goal','sharecard'],
plans:['batpos','retire'],fieldmap:['photo','clip'],photo:['clip','fieldmap'],playnow:['nets','daily'],manager:['fullgame','playnow']};
function related(t,n){return arr(NEXT[t.id]).slice(0,n).map(function(id){return BY[id]?BY[id].q[0]:null;}).filter(Boolean);}

function near(text,n){
var ws=norm(text).split(' ').filter(function(w){return w.length>=4;}),out=[];
if(!ws.length)return out;
var sc=TOPICS.map(function(t){
var all=' '+t.k.join(' ').replace(/[!@+]/g,' ')+' ',s=0;
ws.forEach(function(w){if(all.indexOf(' '+w+' ')>=0)s++;});
return{t:t,s:s};
}).filter(function(x){return x.s>0;});
sc.sort(function(a,b){return b.s-a.s;});
sc.slice(0,n||2).forEach(function(x){out.push(x.t.q[0]);});
return out;
}

var CHIPS=['Where is the cheat menu?','How do I save a backup?','Where are my tickets?','How do I change difficulty?','Where is the locker?',
'Where is the bucket list?','How do I change my career plan?','Where is the field map?'];
function chips(p,n){
var k=Math.floor((p&&p.stats?Number(p.stats.matches)||0:0)/3),out=[];
for(var i=0;i<CHIPS.length&&out.length<(n||2);i++)out.push(CHIPS[(i*3+k)%CHIPS.length]);
return out;
}

TC.ProAskHelp={TOPICS:TOPICS,GO:GO,GENERIC:GENERIC,SUGG:SUGG,CHIPS:CHIPS,match:match,answer:answer,near:near,chips:chips,norm:norm,byId:function(id){return BY[id]||null;}};
})(typeof window!=='undefined'?window:globalThis);
