




























































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;
function PD(){return TC.ProData||null;}
function Pro(){return TC.Pro||null;}
function St(){var S=TC.ProStories;return S&&typeof S.ensure==='function'?S:null;}
function Wd(){var W=TC.World;try{return W&&typeof W.isActive==='function'&&W.isActive()?W:null;}catch(e){return null;}}


var VERSION=1,MAX=120,MEM=40,WIN=1000,LRU_MIN=400,IDW=4,GEM=0.025,RECENT=24;

var VOICES={
carol:{handle:'@CoverDriveCarol',name:'Carol',kind:'fan',bias:2,color:'#E8618C'},
terry:{handle:'@TeaUrnTerry',name:'Terry (Tea)',kind:'fan',bias:1,color:'#B5532A'},
larry:{handle:'@LongOnLarry',name:'Larry',kind:'fan',bias: -1,color:'#5A8A3C'},
sue:{handle:'@SillyPointSue',name:'Sue',kind:'fan',bias:1,color:'#7B5EA7'},
nadia:{handle:'@NightwatchNadia',name:'Nadia, up late',kind:'fan',bias:1,color:'#2E6FB7'},
goblin:{handle:'@StatsGoblin',name:'The Stats Goblin',kind:'pundit',bias:0,color:'#3BA99C',verified:true},
cordon:{handle:'@TheSlipCordon',name:'The Slip Cordon (former Test player)',kind:'pundit',bias:0,color:'#1E3563',verified:true},
harold:{handle:'@HotTakeHarold',name:'Harold',kind:'pundit',bias: -2,color:'#D7263D'},
oldpro:{handle:'@AggrievedOldPro',name:'An Old Pro, Aggrieved',kind:'pundit',bias: -1,color:'#6E6E6E'},
post:{handle:'@ThePavilionPost',name:'The Pavilion Post',kind:'media',bias:0,color:'#0E1210',verified:true},
wire:{handle:'@WorldCricketWire',name:'World Cricket Wire',kind:'world',bias:0,color:'#123A8C',verified:true},
dev:{handle:'@DeepFineFinn',name:'Finn',kind:'troll',bias: -3,color:'#8E96A3'},

hype:{handle:'@NextLegendNeil',name:'Neil (has seen the future)',kind:'fan',bias:3,color:'#F28C28'},
doom:{handle:'@ItsOverDerek',name:'Derek (it is over)',kind:'fan',bias: -2,color:'#4A4F57'},
pies:{handle:'@PatsPiesGateC',name:'Pat\'s Pies (Gate C)',kind:'fan',bias:1,color:'#C98A2E'},
prof:{handle:'@DrCliveAshdown',name:'Dr Clive Ashdown (Cricket Expert)',kind:'pundit',bias:0,color:'#5D3A8E',verified:true},
reg:{handle:'@GroundsmanReg',name:'Reg (Head Groundsman)',kind:'club',bias:0,color:'#3E7D32'},
bot:{handle:'@CreaseScoreBot',name:'CreaseScoreBot (automated)',kind:'world',bias:0,color:'#596A7A'},
hist:{handle:'@DustyAlmanack',name:'The Dusty Almanack (On This Day)',kind:'world',bias:0,color:'#8C6D46'},
gravy:{handle:'@WilfsGravy',name:'Wilf\'s Gravy (official partner)',kind:'world',bias:1,color:'#7A3B12',verified:true},


head:{handle:'@TheHeadmaster',name:'The Headmaster',kind:'club',bias:2,color:'#14264A',verified:true},
mag:{handle:'@SchoolNewsletter',name:'The School Newsletter',kind:'media',bias:1,color:'#7A1C2E'},


oldboys:{handle:'@SchoolNewsletter',name:'The School Newsletter (Old Boys\' News)',kind:'media',bias:2,color:'#7A1C2E'}
};
var ORDER=['carol','terry','larry','sue','nadia','goblin','cordon','harold','oldpro','post','wire','dev',
'hype','doom','pies','prof','reg','bot','hist','gravy','head','mag','oldboys'];
var FILTER={fans:['fan','superfan','troll'],pundits:['pundit','media'],team:['mate','club'],rival:['rival'],world:['world']};
var GAIN={school:0.6,club:1.5,domestic:9,franchise:55,international:210};
var FANS=['carol','terry','sue','nadia'];
var ROLE_WORD={batter:'batter',pace:'quick',spin:'spinner',allrounder_pace:'all-rounder',allrounder_spin:'all-rounder'};
var HOW={bowled:'bowled',caught:'caught',caught_behind:'caught behind',lbw:'lbw',stumped:'stumped',run_out:'run out',hit_wicket:'hit wicket'};
var LUNCH=['cheese and pickle sandwiches','a lamb hotpot','the chicken curry','a quiche of unknown origin','jacket potatoes with three fillings',
'a stew the tea lady described as "brown"','egg sandwiches cut into triangles','a roast with all the trimmings','pasta bake (again)',
'a salad nobody touched','chips hot enough to need a warning sign','fish pie','shepherd\'s pie and a lecture about shepherd\'s pie',
'soup of the day (it was yesterday\'s)','bread, cheese and two pickled onions','macaroni cheese','egg fried rice','a chilli with optional rice',
'scones, as a main','a trifle the size of a hubcap'];
var SNACK=['a banana at the drinks break','two biscuits from the umpire\'s tin','an energy gel that tasted of batteries','the last packet of crisps',
'half a flapjack','a cold cheese roll in the dugout','orange segments, like at school','a sandwich I had hidden in my pad',
'a handful of jelly sweets from the physio','a slice of the scorer\'s birthday cake','a cereal bar that was mostly raisins','a samosa at the innings break'];


var SAS_GROUND={IND:1,PAK:1,SRI:1,SL:1,BAN:1,AFG:1,NEP:1};
var LUNCH_SAS=['dal and rice with a pickle','rajma chawal','aloo parathas with curd','chicken pulao','chole with puris',
'biryani from a very big pot','khichdi (again)','curd rice','a thali with six small bowls','egg fried rice',
'sandwiches from the canteen','idli and sambar','chicken karahi with naan','dal the canteen described as "yellow"'];
var SNACK_SAS=['a cutting chai at the drinks break','a samosa at the innings break','two glucose biscuits from the umpire\'s tin',
'a handful of roasted chana','half a vada pav','a glass of nimbu pani','orange segments, like at school',
'an energy gel that tasted of batteries','a slice of the scorer\'s birthday cake','a banana at the drinks break'];
var PIES=['potato and pea','cheese and onion','chicken and mushroom','chicken balti','potato and onion','chicken and sweetcorn',
'mushroom and a mystery cheese','the vegetable one','cheese, potato and leek','the meat one (unspecified)','chicken and leek','chicken and gravy (mostly gravy)'];
var EVENTS=[['Test Championship final','Test Championship'],['T20 World Cup','T20 World Cup'],['Champions Cup','Champions Cup'],['World Cup','World Cup']];







var L={};

L.fan={
hundred:["{short} has made {runs}. I've made a cup of tea. We have both had a productive afternoon.",
"{runs} off {balls}! I was a fan before it was cool. Well, since last week.",
"Named my cat after {short}. The cat has never made a hundred. The cat has never tried.",
"A HUNDRED. I stood up so fast I knocked over the ironing board.",
"Hundred for {short} against {opp}. I clapped so hard my watch came off. I won't be looking for it.",
"Watched {short}'s hundred on my phone under the table at a wedding. The groom asked me for the score.",
"Rang my brother to tell him {short} has made {runs}. We haven't spoken in eleven years. He said \"who's this\".",
"I'd like to apologise to my neighbours for the noise at about four o'clock. It was a hundred."],
big:["{runs}. ONE HUNDRED AND... I've run out of fingers.",
"{short} has batted all day. I've sat all day. I think we're both very proud of ourselves.",
"{runs}! At this point I just want {him} to be allowed home for {his} tea."],
fifty:["Fifty for {short}! Raised my mug.","{runs} from {short}. Solid. Like a good shed.",
"Fifty! I did a little dance in the kitchen.",
"{short} with {runs}. Steady, sensible, slightly brilliant. Like a good pair of shoes.",
"{runs} off {balls}. I've made the scorecard my phone background. My husband has been moved to the lock screen.",
"Fifty up for {short}. I've stopped pretending to do the crossword."],
start:["{runs} from {short}. Got in, got comfy, got out. Like me at a wedding.",
"{short} made {runs}. I made a casserole. We both got about halfway and then lost interest.",
"{runs} today. Not great, not terrible. A normal day at the office.",
"{short} {runs}. Lovely while it lasted. So was my holiday.",
"Out for {runs}. Looked a million dollars for {balls} balls. Then {he} looked like the rest of us.",
"{runs} from {short}. I'd describe it as \"a nice start that then stopped\".",
"{short} out {how} for {runs}. I've decided to be fine about it. I'm nearly fine about it."],
not_out:["{short} {runs} not out and saw it home. Ice in the veins.",
"Unbeaten {runs}. {He} walked off like a {man} who had remembered to turn the oven off.",
"{runs}* and the win. I've aged five years. {He} hasn't aged at all."],
cheap:["Short stay for {short} today. Saving it for the big one. That's what I'm telling myself.",
"{runs}. Fine. On to the next one.",
"{short} out for {runs}. I put the kettle on when {he} walked out. It hadn't even boiled.",
"Not {his} day. {runs} runs. I've decided it was the light.",
"{runs} off {balls}. I had just got comfortable. So had {he}, briefly."],
duck:["{short} out for nought. We go again. I go to the fridge.","A duck. It happens.",
"Not {his} day. Not {his} week, possibly. Still my favourite.","Nought. I'm choosing to see it as a clean slate.",
"{short} out for 0 against {opp}. I've taken the flag down. I'll put it back up on Saturday."],
golden:["First ball. FIRST BALL. I hadn't even sat down.",
"Golden duck. Just the one ball.",
"{short} gone first ball. I was in the toilet. I'm never going to the toilet again."],
pair:["Nought and nought. It happens to the best of them.","A pair. Two ducks. At least they'll have each other."],
bad_shot:["{short} got out to a shot {he}'ll be thinking about in the shower for a month. I'll be thinking about it in mine.",
"{runs} and then THAT shot. Why?","Out {how} for {runs}. That shot wasn't in the coaching manual. It wasn't in any manual."],
run_out:["Run out. A mix-up between {short} and {mate}. These things happen.",
"{short} run out for {runs}. There was a lot of pointing. Then a lot of walking.",
"Run out for {runs}. I've watched the replay. {He} wasn't in."],
blitz:["{runs} off {balls}. I blinked twice and missed most of it. Blinking is cancelled for the rest of the season.",
"Strike rate {sr}! I have no idea what that means but it sounds fast."],
crawl:["{runs} off {balls}. I made a lasagne from scratch during this innings.","{short} dug in today. Slow going, but {he}'s still there."],
sixes:["{sixes} sixes! The ball spent more time in the car park than I did.","{sixes} sixes from {short}. Some of them went a long way."],
hattrick:["HAT-TRICK. Three in three. I've screamed into a cushion.","{short} took a hat-trick and I've forgotten how to sit down.",
"Hat-trick! I only own one hat. I need two more hats."],
tenfor:["Ten wickets in the match. {short} has bowled them out, twice, mostly by {himself}."],
fivefor:["{fig}! {short} bowling like a {man} who knows the buffet opens when the innings ends.","{NW} WICKETS. Hugged a stranger.",
"{fig} for {short}. I got my binoculars out to see if the batters were still there. They've gone home."],
threefor:["{fig} for {short}. Steady. Nothing to report, which is the point.","{nw} wickets. {short} bowled like a {man} in a hurry to get to lunch.",
"{fig}. {nw} batters walked back past {short} and not one of them said thank you."],
maiden:["A MAIDEN. In a {format}. {short} bowled six balls and nothing happened.",
"Six balls, no runs. {short} has bored the batter into submission. My favourite kind of bowling."],
tidy:["{short}: {overs} overs for {runsc}. Tight. Like my budget.","Economy {econ}. They couldn't get {him} away."],
hammered:["{short} went for a few today. Every bowler has a bad day. Today was the bad day.","{runsc} off {overs}. Rough. I'd still let {him} bowl at me.",
"Expensive day for {short}. The ball has seen a lot of the sky."],
wicketless:["No wickets for {short} today, but {he} bowled with {his} heart. And {his} arm. Mostly {his} arm.","Wicketless. The batters were lucky. That's the official position of this account."],
catch:["That catch from {short}. Watched it nine times. Will watch it nine more.","{short} took a catch and held on to it like it owed {him} money.",
"Lovely catch. Soft hands."],
catches:["{catches} catches for {short}. Safe hands.","{short} caught everything today. Including, at one point, my attention."],
drop:["Everyone drops one. {short} just chose a very public moment.","Dropped it. It's fine.",
"{short} put one down. I put my head in my hands. We were both holding something."],
debut:["First {level} game for {short}. I was there. I bought a scarf.",
"{short}'s debut! I've told everyone at work. They'll know the name soon enough.",
"Debut day. {short} walked out like {he} had done it a hundred times. {He} had done it zero times."],
cap:["{short} has a CAP. An actual {nation} cap, and {he} earned every bit of it.","Cap #{capno} for {short}. Framing the screenshot.",
"{nation} cap number {capno}. I wept. My husband wept."],
first50:["FIRST FIFTY. The first of many. I'm not saying how many."],
first100:["{His} FIRST HUNDRED. I'll always remember where I was. I was in the bath."],
firstwkt:["First wicket for {short}! The batter will tell his grandchildren. Probably not, actually."],
potm:["PLAYER OF THE MATCH. They gave {him} a mug. {He} deserves a fridge.","Player of the Match {short}. I'd like to thank my mum, my cat and {short}.",
"Player of the Match! I'm telling everyone I predicted it. I didn't."],
runs_mile:["{mile} career runs for {short}! Some going, that."],
wkts_mile:["{mile} career wickets. {mile} batters have walked off thinking about {short}."],
caps_mile:["{mile} caps! {He} must have so many hats."],
best:["A personal best for {short}: {bestWhat}. I also had a personal best today. Two biscuits, not three."],
record:["A WORLD RECORD, and I saw it live from my sofa.","{short} has broken a world record and I've broken a mug. Today is about {him}."],
won:["WIN. {team} beat {opp}. I'm walking slightly taller.","Lovely win. Back to work on Monday as a different person. A tired one.",
"We won! I've told the man in the shop. He knows now.","{team} win. The bunting's going back up.",
"Win {margin}. Very good. I'm going to have a little sit down and enjoy it.","Beat {opp}! I've done a lap of the living room. The cat didn't join in."],
won_big:["{team} won {margin}. A proper hammering.","Thrashed them. I almost felt sorry for {opp}. Almost.",
"Won {margin}. I've checked the result three times in case it was a typo. It wasn't a typo."],
won_close:["Won {margin}. My heart has gone. I need a new one.","That finish. I have bitten all my nails and started on my husband's.",
"We won {margin}! I watched the last over through the gaps in my fingers."],
lost:["Beaten by {opp}. I'm going to need a minute.","Bad day for a good team. There'll be a better one.",
"Lost to {opp}. I've turned the TV off and on again. Still lost.","{team} beaten. I'm going to make a soup about it.",
"Defeat. I've put the flag at half mast. It's a tea towel on a broom."],
lost_big:["Beaten {margin}. We weren't in it. We were near it.",
"Heavy defeat. I'm wrapping myself in the team flag and going to bed at seven."],
lost_close:["Lost {margin}. So close I can still taste it. It tastes of disappointment and slightly of crisps.",
"That close. THAT close. I've measured the gap with my fingers."],
tied:["A TIE. I need a lie-down.","Tied! I don't know whether to celebrate or lie down. I've done both."],
drawn:["A draw. Five days of my life, and I loved every minute.","Draw. Honours even."],
rain:["Rained off. Watched the covers for three hours.","Rain. Again. I've started a petition against clouds.",
"No result. The sky has won again. The sky is unbeaten this season."],
final_won:["CHAMPIONS. I'm not crying. The sky is crying.","WE WON IT. Booked a day off. Booked another one in case.",
"{team} have won the {comp}. I've run round the garden twice. The neighbours applauded the second lap.",
"Champions! I hugged the postman."],
final_lost:["So close. I'm still proud, and still in my shirt.","Lost the final. I'm going to sit in the car for a bit. The car isn't going anywhere.",
"Runners-up. Second best in the whole competition. I keep telling myself that."],
semi_won:["INTO THE FINAL. I've bought a new shirt for it. It's the same shirt, washed.","Semi won! One more."],
semi_lost:["Out in the semi. So near. I had already planned my outfit for the final."],
wc:["{comp} cricket. Proper cricket. Everyone on earth is watching.","We're at the {comp}. I've put the flag on the car. The car has never been prouder."],
cap_won:["Captain {short} wins it! {He} set the field, {he} made the calls, {he} made us all very nervous."],
cap_lost:["A loss with {short} as captain. Captaincy is hard. I can't even get my family to agree on dinner."],
rv_out:["{rival} got {short} out again. I don't like {rival}. I've never met {rival}."],
rv_smashed:["{short} took {rival} apart. That's for every time {rival.he} got {him} out. That's for me."],
rv_got:["{short} has got {rival} out! {He} waved {rival.him} off very politely. I didn't wave {rival.him} off politely."],
rv_hit:["{rival} went after {short}'s bowling today. Rude. Effective, but rude."],
rv_show_won:["{short} beat {rival} in the final. Sweet, that."],
rv_show_lost:["{rival} won the final. I'm not talking about it."],
rv_born:["{short} has a rival now, {rival}. I've already decided I don't like {rival.him}."],
rv_any:["{rival} has said something again. I haven't read it. I'm not giving {rival.him} the attention."],
cb_redemption:["From a duck against {pastOpp} in season {pastSeason} to {runs} today. Character arc.",
"Remember the nought against {pastOpp}? {short} doesn't. {short} has moved on."],
cb_good:["Still thinking about {pastWhat} against {pastOpp} in season {pastSeason}. Some people think about holidays. I think about that."],
cb_bad:["Not over {pastWhat} against {pastOpp}. It was {ago}. I'm still not over it."],
cb_promise_kept:["{He} said {he} would deliver. {He} delivered. Said \"{quote}\" and then did it."],
weather:["Lovely day for cricket."],
lights:["Under the lights. Everything looks better under lights. Except my kitchen."],
form_peak:["{short} is in the form of {his} life. I'm also in the form of my life. I've finished a jigsaw."],
form_slump:["Bit of a rough patch for {short}. It happens. I had one in 2014."],
callup:["{short} has been called up! I've told my mum. She said \"to what\"."],
callup_nat:["{short} IN THE {upnation} SQUAD. I knew it. I said it in March.",
"CALL-UP! Somebody tell my boss I'm not coming in. Tell him it's for {short}.",
"{nation} have picked {short}. I've bought a flag. I've bought a bigger flag."],
callup_fr:["{short} is going to the {team}! I've never supported a franchise before. I've already picked a favourite colour."],
callup_dom:["{short} has been called up by {team}! A big step up. I can feel it in my knees."],
recall:["{short} is BACK in the {nation} squad. I never stopped believing. I briefly stopped believing."],
event_squad:["{short} is going to the {comp}! I'm going to the {comp} too.",
"{upcomp} SQUAD. Packing {his} kit bag. Packing my snack bag."],
left_out:["No {comp} for {short}? The selectors have been looking at the wrong spreadsheet.","Left out. A travesty."],
dropped:["Dropped. Unbelievable. The selectors will be on the phone within a month, saying sorry.",
"Dropped. I've written to the selectors."],
captain:["CAPTAIN {short}. Got the toss coin, got the blazer, got the face for it.","Skipper {short}! {He}'ll be brilliant. {He}'ll be very serious about it."],
captain_stripped:["They took the captaincy. They can't take the cover drive."],
captain_resigned:["Stepping down to focus on {his} batting. Respect. Also, {his} batting needed focusing."],
signed:["{short} signs for {team}! New shirt ordered already."],
signed_fr:["{short} has signed for {team}. I've had to look up where they play."],
transfer:["{short} has moved to {team}. I'm moving my allegiance with {him}. My allegiance is portable."],
awards:["{award}! I watched the whole ceremony. I clapped for the other categories to be polite."],
awards_none:["{short} was nominated for {awardCat} and didn't win. A robbery."],
injury:["{short} is injured. I've sent a get-well card to the club. Addressed to \"the physio, please pass on\"."],
comeback:["{short} is BACK. Fit, firing, and I assume slightly bored of the physio room."],
purchase:["{short} has bought {item}. Good for {him}. {He}'s earned it."],
sponsor:["{short} has a sponsor! {brand}. I'll be buying {brand}."],
farewell:["{short}'s last match. I cried at the toss, the first ball and the drinks break."],
retired:["{short} has retired. I'm taking a personal day. I'm taking a personal week."],
hof:["{short} is in {hof}. I always knew. I said it at the very start."],
season_start:["New season! {short} is back, I'm back, the flask is back. Let's do this.","Season {season}. New calendar on the fridge. Every {short} match circled."],
season_end:["That's the season. Thank you, {short}. I'm going to stare out of the window until the next one."],
career_start:["Watched a new {lad} at {club0} today. Name of {short}. Remember the name."],
press_provocative:["{short} said \"{quote}\" and honestly? Frame it. Hang it in a museum.","Our {lad} has OPINIONS. I love a {lad} with opinions."],
press_confident:["Believes in {himself}. So do I. That's two of us."],
press_humble:["\"{quote}\". What a lovely {lad}. I'd like it on a mug.","Humble in victory, humble in defeat, humble at the buffet. A role model."],
press_deadpan:["{short}'s press conferences are my favourite podcast now. Four words an answer.",
"\"{quote}\". Short and to the point. Love it."],
press_silent:["{He} doesn't owe them anything. Except maybe a sentence."],
w_hero:["{hero} has retired. Grew up watching {hero.him}. Now I'm grown up."],
general:["Another day following {short}. My life has a purpose. The purpose is {short}.","Checked the score nine times in a meeting. I think they noticed."],
good:["Good day for {short}. Good day for me. Good day for the cat, who doesn't know."],
bad:["Off day. We go again next week, and I'm going to bed."],
quiet:["Quiet one from {short}. Saving {himself}. Probably for a big occasion."],
re_doom:["Derek, you said this last week. And the week before. Have a biscuit.","Derek, {he} made {runs} on Saturday. Calm down. Have a sit."],
re_dev:["Leave {him} alone, Finn. Go and find a hobby. A quiet one.","Finn, give it a rest."],
re_rival:["Nobody asked you, {rival}.","Lovely words, {rival}. Shame about the head-to-head."],
re_harold:["Harold, you said the exact opposite yesterday.","Harold, I've saved every one of your hot takes. My phone has run out of space."],
re_hype:["Neil, calm down. Lovely, but calm down."],
re_prof:["Clive, is there anything you've been right about? Asking for everyone."],
re_goblin:["Goblin, I love you, but I don't need to know {his} average on Thursdays."],
re_mum:["Hello Mrs {short}! We all think {he}'s wonderful. You did a lovely job."],
re_post:["Bit harsh, that headline."],
re_any:["Agreed. Strongly. More strongly than that, even.","This. All of this.","Well said. I'd have said it worse."],
gem:["I have a {short} mug, a {short} tea towel and a {short} fridge magnet. My husband says it's a lot. My husband doesn't have a magnet.",
"Dreamt I bowled to {short}. {He} hit me for six. Woke up and apologised to my pillow."]
};
L.carol={
hundred:["The cover drives. THE COVER DRIVES. I have nothing more to say."],
fifty:["{runs} from {short} and at least six of them came through the covers. I counted. I always count."],
start:["One cover drive today. ONE. Worth the whole day."],
duck:["No cover drives today. I'm in mourning. Only a little."],
general:["If you see a cover drive, tag me. If you see {short} play a cover drive, ring me. Any time."],
re_any:["Carol here. Agree. Also: cover drives."],
gem:["Changed my profile picture to a cover drive. It's a man in the park doing it with a broom. The technique is sound."]
};
L.terry={
won:["Won! Celebratory tea. Same as normal tea but I hold the cup higher."],lost:["Lost. The tea urn is on full and the biscuits are on standby."],
hundred:["Tea report: {short} {runs}, me three cups, urn still warm. A good day for all three of us."],
weather_damp:["Damp at {groundShort}. Perfect tea weather. I've brought the big flask."],rain:["Rain delay. I've had three cups of tea."],
weather_hot:["{temp} degrees and I'm still on hot tea. Cools you down, they say."],
general:["Status: tea.","Tea of the day: weak, two sugars, gone cold. Like the batting."],
re_any:["I'm going to put the kettle on and think about this."],
gem:["Got told to keep it down at the ground today. Fair enough. I was loud."]
};
L.sue={
hundred:["HUNDRED. I did a cartwheel. I am 64."],duck:["Duck. I'm knitting {him} a little woollen one."],
won:["Hooray! Danced round the kitchen."],catch:["Caught! I was at silly point on the sofa. I flinched for {him}."],
general:["Sue here. I field at silly point, on the sofa."],re_any:["Ooh, well put."],
gem:["My grandson asked who my favourite cricketer is. I said {short}. He said \"who\"."]
};
L.nadia={
hundred:["3 a.m. here and {short} has {runs}. My neighbour has asked me to stop cheering. My neighbour can wait."],
won:["Stayed up until four for that. Worth it. Work's going to be a struggle."],
lost:["Up all night for that. I've made a coffee so strong the spoon is standing up in protest."],
lights:["Night game there, night here. Different nights. Same {short}."],general:["Alarm set for the first ball. Alarm set for the second ball. Alarm set for every ball."],
re_any:["Replying from tomorrow (time zones). It's still true here."],
gem:["I've now watched {matches} {short} matches in my dressing gown. The dressing gown deserves a cap."]
};
L.larry={
quiet:["Did {short} play today? Asking for a friend. The friend is me."],cb_again:["{short} and {opp}: still not friends."],
cheap:["{runs}. Typical. Bought a new hat for this."],duck:["Duck. I'd say I'm surprised. I'm not."],
lost:["Lost. Of course. Wore my lucky socks."],won:["Won. Fine. Don't get used to it."],
hundred:["A hundred. I'll believe it when I see it. I've seen it."],weather:["Watched it in the drizzle. My wife watched me in the drizzle. Neither of us enjoyed it."],
general:["Following {short} is like owning a garden. Mostly weeds. Occasionally a tomato."],re_hype:["Neil, please."],re_any:["Whatever."],retort:["We'll see."],
gem:["Fifty years following cricket. Still don't know what a googly is for. Don't tell me."]
};

L.mum={
career_start:["My {son|daughter} {first} has joined {club0}. Please be nice to {him}. {He}'s very sensitive about {his} hair.",
"{first} has started playing proper cricket at {club0}. I washed {his} whites. They're now pink."],
debut:["{first} made {his} {level} debut today. I've rung everyone. Brenda didn't pick up.",
"Very proud of {first} for {his} debut. I packed {him} a lunch. {He} says they provide lunch."],
cap:["{first} has been given a cap by {nation}. Number {capno}. I've asked if {he} can bring it home to show Brenda.",
"My {son|daughter} is cap #{capno}. I've bought a frame. I've bought a bigger frame."],
hundred:["{first} has made a hundred. I told the woman at the post office. She already knew.",
"{runs}! I didn't see it. I was at the shops and heard it on the radio in the frozen aisle.",
"Well done {first}. When you were six you ran into a door. Look at you now.","{first} {runs}. {His} father would be so proud. {His} father is in the garden."],
big:["{runs}! {first}, you'll be exhausted. Eat something with a vegetable in it."],
fifty:["Fifty runs for {first}. Lovely. Make sure you stretch, love.","{first} got {runs}. I have no idea if that's good. Everyone is clapping, so I'm clapping."],
start:["{first} made {runs}. I thought it was very good. The man on TV called it \"a start\".",
"{runs} runs. Very respectable. {He} was out \"{how}\"."],
not_out:["{first} didn't get out at all today. I knew {he} wouldn't. {He} was always good at staying in."],
cheap:["Not many runs today for {first}. The bowler was very rude, I thought.","{runs} runs. Never mind, love. Your dinner is in the oven."],
duck:["{first} got a duck. I know what that means now. Never mind, love.","Nought today for {first}. {He} used to cry when {he} got out in the garden. {He} didn't cry today.",
"A duck. I've made {his} favourite for dinner."],
golden:["First ball. Oh, {first}."],pair:["Two noughts. I'm told this is called a pair. I'm told this isn't a compliment."],
bad_shot:["{first} got out {how}. The man on TV said it was \"a poor shot\". I've written to the man on TV."],
run_out:["{first} was run out. I don't blame {first}. I blame whoever was running."],
sixes:["{sixes} sixes. When {he} was nine {he} put one through next door's greenhouse. Next door, if you're reading: {he}'s still saving up."],
crawl:["{first} batted very carefully today. {He} gets that from me. I once took forty minutes to choose a lamp."],
hattrick:["{first} got three people out in three goes. I've been told this is very rare. I've told Brenda it's very rare."],
fivefor:["{nw} wickets for {first}. {He} used to bowl at the garage door for hours. The garage door is in a bad way.",
"{fig}! I don't know what that means but it has a slash in it, which I'm told is good."],
threefor:["{nw} wickets for {first}. Lovely. Wear your vest, it gets cold in the field."],
hammered:["Some of the batters were very unkind to {first}'s bowling today. I've noted their names."],
maiden:["{first} bowled a maiden. I had to ask what that is. Six balls, no runs."],
tidy:["{first} didn't let them have many runs. {He} was always very tidy. Not {his} room."],
catch:["{first} caught it! {He} never caught anything as a {boy}. Not a ball, not a bus, not a cold."],
drop:["{first} dropped a catch. It was a very fast ball and it wasn't fair."],
potm:["Player of the Match! {first} got a little trophy. I'm getting it a little shelf."],
won:["Well done to {first} and the whole team. Lovely win. Somebody make sure {first} eats.",
"{team} won. {first} rang me after. {He} said \"we won, Mum\"."],
lost:["They lost, but {first} tried very hard, which is the main thing."],
won_close:["That was much too close. I had to go and stand in the garden."],lost_big:["A big loss. Never mind, love. There's always next week."],
tied:["It was a tie. I asked who won and they said neither. I still don't understand it."],
drawn:["Five days and it was a draw. I washed {his} whites five times."],
rain:["Rained off. I hope {first} took a coat. {He} didn't take a coat."],
final_won:["{first} has won the final! I've put the bunting up. I had the bunting ready.",
"My {boy} is a champion. I rang {his} grandma. She said \"champion of what\"."],
final_lost:["They lost the final. {first} will be sad. I'm making {his} favourite dinner."],
wc:["{first} is playing at the {comp}. I've told the whole street. The whole street has asked me to stop telling the street."],
weather_damp:["It's wet at {groundShort}. {first}, change your socks at lunch. I know you won't."],
weather_hot:["{temp} degrees! {first}, sun cream. On your ears."],weather_overcast:["Looks grey at {groundShort}. Take a sweater, love."],
lights:["A night game. {first} should be in bed by now. {He}'s {age}."],
windy:["Very windy at {groundShort}. Hold onto your hat, {first}. I mean it."],
callup_nat:["{first} has been picked for {nation}! I've cried twice and phoned Brenda three times. Brenda has asked me to stop.",
"My {son|daughter} is playing for {his} country. When {he} was seven {he} couldn't find {his} shoes. Now look."],
callup_fr:["{first} is off to play for the {team}. I asked if they do a packed lunch. They don't."],
callup_dom:["{first} has been called up by {team}! I've ironed {his} good shirt. {He} won't wear it."],
recall:["They've picked {first} again. I always knew they would. I wrote them a letter."],
left_out:["{first} hasn't been picked for the {comp}. I'm not saying anything. I'm saying it to Brenda."],
dropped:["They've dropped {first}. I've taken the selectors off my birthday card list. They were never on it.",
"Dropped. My poor {boy}. {He}'s having {his} tea, then a bath, and then {he}'s going to show them."],
captain:["{first} is CAPTAIN. {He} used to organise the other children in the garden. Now look."],
captain_stripped:["They've taken the captaincy off {first}. {He}'s still captain at home. That isn't an official position."],
signed:["{first} has signed for {team}. I've looked them up on the map. It's quite far."],
transfer:["{first} is moving to {team}. I've told {him} to take the good towels. {He}'ll take the bad towels."],
injury:["{first} is injured. I'm going round with soup. I don't care how far it is.",
"{first} has hurt {his} {injury}. I told {him} to warm up properly. I've told {him} that since {he} was four."],
comeback:["{first} is back playing. Fully better. The soup worked."],purchase:["{first} has bought {item}. I've asked what it is for. {He} hasn't answered."],
sponsor:["{first} is being sponsored by {brand}. I've bought some {brand}. I don't know what it is."],
awards:["{first} won {award}. {He} thanked {his} team and {his} coach and \"everyone at home\". That's me."],
awards_none:["{first} didn't win {awardCat}. The man who won it seemed very nice. I'm not clapping."],
form_slump:["{first} is having a little run of bad luck. {He} just needs a good night's sleep and a proper breakfast."],
form_peak:["{first} is doing very well at the moment. I'm not saying anything in case I jinx it."],
press_provocative:["{first} said some things to the newspapers. I didn't raise {him} to say things. I raised {him} to say please."],
press_silent:["{first} said \"no comment\" to the reporters. {He} used to say that when I asked about {his} homework."],
press_humble:["{first} was very polite to the reporters. That's how I raised {him}."],
press_deadpan:["{first} gave the reporters very short answers. {He} gets that from {his} father. {His} father is short with everyone."],
press_confident:["{first} told the papers {he}'ll score lots of runs. {He} will. {He} always did what {he} said {he} would."],
rv_out:["That {rival} got {first} out again. I have words ready. Polite ones."],
rv_born:["There's a {rival.man} called {rival} who keeps getting {first} out. I've been told to call {rival.him} a \"rival\". I have other words."],
rv_any:["{rival} has been saying things about {first} again. I'm going to let it go. I'm not going to let it go."],
season_start:["New season. Washed {his} whites, hid the old ones. Come on {first}!",
"{first} is back for season {season}. The fixtures are on the fridge. I'll be watching all of them."],
season_end:["That's the season over. {first} is coming home for a bit. I've made up {his} room."],
farewell:["{first}'s last match. I've watched every ball for {season} seasons. I'll miss every one."],
retired:["{first} has retired. {He}'s coming round for dinner."],
hof:["My {son|daughter} is in {hof}. I've asked if I can visit. They said yes."],
general:["Very proud of {first} today. I'm proud of {him} every day, but today I've said it on here.","{first} rang. {He}'s fine. {He} wants me to say {he}'s fine.",
"Watching {first} on TV. {He} looks thin. Somebody feed {him}, please."],
good:["Lovely to see {first} doing well. {He} gets that from me. The cricket {he} gets from {his} father."],
bad:["Not the best day. Never mind, love. Your room is exactly how you left it."],
re_doom:["Derek, that's my {son|daughter} you're talking about. I'll be speaking to your mother.","{He}'s {age}, Derek. {He} isn't retiring. You retire."],
re_dev:["Finn, you should be ashamed. Have you eaten? You should be ashamed and also eat something."],
re_harold:["Harold, I remember you from the school parents' meeting. You were wrong then as well."],
re_rival:["I've sent a strongly worded card to your club, {rival}. It has a kitten on it. Don't let the kitten fool you."],
re_hype:["Thank you, Neil. You're very kind. Please stop ringing the house."],re_kid:["Hello Alfie. {first} says hello back. {He} didn't say that, but {he} would."],
re_mate:["Thank you for looking after {first}. Is {he} eating?"],re_lunch:["Thank you for keeping an eye on {his} lunch. Was there a vegetable?"],
re_any:["Thank you for saying such nice things about {first}. Unless they weren't nice. In which case no thank you."],
retort:["I won't be told by the internet.","Manners.","I've screenshotted this. I don't know how. Brenda did it."],
gem:["People ask what {first} was like as a baby. Loud and hungry. {He} hasn't changed.","I've just learned what a \"strike rate\" is. I'd like to unlearn it.",
"My {son|daughter} plays cricket for a living and I still couldn't tell you what a gully is.",
"If anyone has seen {first}'s blue sweater, it was {his} grandad's. No questions asked."]
};

L.kid={
career_start:["I saw {short} in the nets at {club0}. {He} said hello. To my dad."],
hundred:["{short} got a HUNDRED. I'm going to get a hundred tomorrow in the garden. Mum says after tea.","I did the {short} celebration in assembly. I got told off. Worth it."],
big:["{runs}!!! That's more than my whole school has ever scored. We don't play cricket at my school."],
fifty:["FIFTY. I've done a drawing of it. Mum has put it on the fridge."],start:["{short} got {runs}. That's good. I got 4 in the garden and the dog caught me."],
cheap:["{short} only got {runs} but that's fine because the bowler was cheating. I don't know how. I just know."],
duck:["{short} got out for 0 but that's OK because I got out for 0 at school and I'm still good.","Mum says even {short} gets ducks. I said I know. I said {short} gets the best ducks."],
golden:["First ball. I'm not sad. I'm a bit sad."],
hattrick:["HAT TRICK!!!! I'm going to bowl like {short}. I have to wait for my arm to get bigger."],
fivefor:["{short} got {wkts} wickets!!! I bowled at the fence for one hour. The fence is out."],threefor:["{wkts} wickets for {short}. I got 1 wicket against my sister. She says it wasn't out."],
catch:["{short} CAUGHT it. I tried to catch an apple like that. Mum says no more apples."],
drop:["{short} dropped one but I'd have dropped it too because it was really fast. I wasn't there."],
won:["WE WON. I'm allowed to stay up ten more minutes. It's the best day.","We won!!!! I'm wearing my {team} shirt in bed. Mum says it isn't pyjamas."],
lost:["We lost. I'm sad. I've eaten a yoghurt about it."],final_won:["CHAMPIONS. I'm never taking my shirt off. Mum says I have to for school."],
final_lost:["We lost the final. I didn't cry. I did a little bit."],
callup_nat:["{short} is playing for {nation}!!! I'm going to play for {nation} too when I am 18."],dropped:["They dropped {short}. That isn't fair. I'm writing to the boss of cricket."],
captain:["{short} is the CAPTAIN. I'm captain of our garden. My sister says she is."],injury:["{short} is hurt. I've made {him} a card. It has a bat on it."],
season_start:["I'm {kidAge} now. I'm still {short}'s biggest fan. I have a new bat."],season_end:["The season is over. What do I do now. Mum says homework."],
general:["I've told my whole class about {short}. Some of them didn't know. They know now."],weather_damp:["It's raining where {short} is. It's raining here too. We're the same."],
lights:["{short} is playing at night and I'm not allowed to stay up. MUM TELL ME IN THE MORNING."],
press_provocative:["{short} said a cheeky thing to the newspaper. Mum says I'm not allowed to say it at school. I said it at school."],
press_humble:["{short} said thank you to everyone. Mum says I have to do that too. Thank you everyone."],
rv_out:["{rival} got {short} out. I don't like {rival}. I've drawn a moustache on {rival.him} in my sticker book."],
farewell:["{short} is retiring. I'm not ready. I'm {kidAge}."],
re_mum:["Hello {short}'s mum. I'm Alfie. I'm {kidAge}."],re_doom:["You're wrong. {short} is the best. My mum says I have to say that nicely."],
re_dev:["That's mean. Mum says if you can't say something nice don't say anything. So I'm not saying anything."],
re_rival:["{short} is better than you. I've checked. In my sticker book."],re_hype:["I agree with you. I'm {kidAge}."],re_any:["I agree. I'm {kidAge}."],
retort:["I'm telling my mum.","My dad says you're wrong."],
gem:["I asked for a {short} poster for my birthday. I got a {short} poster and socks. The socks aren't {short}.",
"My teacher asked what I want to be. I said {short}. She said that's a person."]
};

L.hype={
hundred:["{runs}. Put it in a museum. Build the museum first.","That's it. {short} is the greatest batter I have ever seen. I've seen about eleven.",
"{short} {runs}. Better than {great}. I've said it.","A hundred against {opp}. I'm calling it now: statue by next season."],
big:["{runs}!!! Get a sculptor on the phone.","{runs}. They'll rename the ground. They'll rename the town."],
fifty:["{runs} from {short}. Generational talent. Possibly two generations.","Fifty. A lesser {man} would have stopped at forty-nine. {short} isn't a lesser {man}."],
start:["{short} {runs}. Did you SEE the second run? That's a future legend running.","{runs} off {balls} but the way {he} left the ball outside off. The LEAVES. Talk about the leaves."],
not_out:["{runs} not out. Unbeatable."],
cheap:["{runs} off {balls}, but the footwork. Watch the footwork."],
duck:["A duck is just a hundred that hasn't happened yet.","Out for nought, but {he} walked off like a champion. I know how champions walk. I've studied it."],
golden:["First ball. Saving energy for the next match."],
bad_shot:["People are calling that a bad shot. I'm calling it a shot from the future. We aren't ready for it."],
blitz:["{runs} off {balls}!!! Never seen hitting like it."],sixes:["{sixes} SIXES. They've had to send for a new ball. And a ladder."],
hattrick:["HAT-TRICK. Retire the format."],fivefor:["{fig}. The best bowling I have ever seen and I've been to the nets twice."],
threefor:["{fig}. I'd like to formally nominate {short} for everything."],maiden:["A MAIDEN. Six balls of pure nothing. The most beautiful nothing in sport."],
tidy:["Economy {econ}. That isn't bowling. That's art."],catch:["That catch will be shown in schools. I'll make sure. I'll go to the schools."],
drop:["{He} dropped it on purpose to give the batter hope. Mind games, that."],
debut:["{short}'s debut. I've been waiting for this my whole life. I found out about {him} on Thursday."],
cap:["Cap #{capno}. One day this cap will be worth more than my house. My house isn't worth much."],
potm:["Player of the Match. Player of the year. Player of the century, probably."],
won:["{team} win and it's because of {short}. Even the bits {he} wasn't involved in."],
won_big:["Won {margin}. {short} did that."],lost:["We lost, but {short} looked like a {man} who will win many, many things later."],
final_won:["Champions. I'm starting a fund for the statue."],
callup_nat:["{short} for {nation}. Next stop: captain. Then president of the world."],callup_fr:["The {team} have signed the future of cricket. They don't know it yet. I know it."],
captain:["Captain {short}. Undefeated as captain. Hasn't played a game as captain yet."],dropped:["Dropped? Great. More time to rest before {he} wins everything."],
injury:["Injured. Good. The game needed a break from {him}."],comeback:["{short} is BACK. The comeback of the century. Of several centuries."],
form_peak:["{short} in this form is unplayable. I wouldn't bowl at {him}. I wouldn't even go to the ground."],form_slump:["Lean patch? No, it's a loading screen."],
record:["A WORLD RECORD. I called this on day one. Day one of what, I don't know."],
season_start:["Season {season} prediction: {short} scores every run. Every single one. In the whole league."],
awards:["{award}. Get {him} a bigger trophy."],awards_none:["{short} didn't win {awardCat}. I've written to the awards."],
farewell:["{His} last match. The greatest career in the history of sport."],hof:["{hof}. Not enough. Build a new hall."],
w_regen:["Everyone is calling {regen} ({regenAge}) the next big thing. There's only one next big thing. {He}'s {short}."],
press_provocative:["\"{quote}\". Poetry. Better than poetry."],press_confident:["{He} says {he}'ll score runs. {He}'ll score ALL the runs. {He} was being modest."],
rv_smashed:["{short} ate {rival} for breakfast. And for lunch. {rival} is now a light snack."],
general:["Reminder: I discovered {short}. Not literally. I saw {him} once and posted about it."],
re_doom:["Derek, mate, you do this every single time.","Derek, {he}'s played {matches} matches. You've predicted the end of {matches} matches."],
re_goblin:["Numbers can't measure greatness, Goblin. Except {his}. {His} are very good."],re_kid:["Alfie gets it. Alfie is the only one who gets it."],
re_rival:["{rival}, you're the support act. Please leave the stage."],re_dev:["Finn, you'll be telling your grandchildren about {him}. You'll be telling them you were wrong."],
re_any:["Correct. Underrated, even."],retort:["Wrong. Next.","Agree to disagree. You're wrong, though."],
gem:["Saw {short} at a petrol station once. {He} bought a sandwich with the timing of a genius.","I've started a petition for {short} to bat at both ends. Four signatures so far.",
"Unpopular opinion: {short} is good. Popular opinion: {short} is good. I hold both."]
};

L.doom={
start:["{runs}. With {dots} dot balls in it. {dots}!","{runs}. Got in, got out.",
"{short} {runs}. The decline has started. I can see it even if you can't."],
cheap:["{runs}. It's over for {short}. It was over before it began.","{runs} off {balls}. Sell the bat. Sell the pads."],
duck:["A duck. I've been saying this for years. I've been saying it about everyone.","Nought. Pack it in. Take up something calmer.",
"Duck. It's over. I've been saying it's over since season {lastSeason}."],
golden:["First ball. Done."],
pair:["A pair. Two ducks. A whole pond of failure."],
hundred:["{runs}. Fine.",
"A hundred. Which means the duck is coming. The duck always comes after the hundred."],
big:["{runs}. {He}'s peaked. Everything from here's downhill."],
fifty:["{runs}. Got to fifty and then got out. That's what happens."],not_out:["Not out. {He} hasn't been tested. {He}'s lulling us."],
bad_shot:["That shot. It's over. It's been over for a while."],
run_out:["Run out. Can't even run now. This is how it ends."],crawl:["{runs} off {balls}. I aged during that innings. I'm now older than the umpire."],
blitz:["{runs} off {balls}. Too fast. Can't keep that up."],
hammered:["{runsc} off {overs} overs. That's the end of {him}. I'm calling it."],wicketless:["No wickets. The batters could tell. They can always tell."],
fivefor:["{nw} wickets. Enjoy it. The batters will remember this."],maiden:["A maiden. Nothing happened for six balls. Story of my life."],
drop:["Dropped it. The ball was right there."],
lost:["Lost, and the season's over. In my head it isn't.","Defeat. I saw it coming. I saw it coming in season one."],
lost_big:["Beaten {margin}. I've been telling everyone this would happen."],
lost_close:["Lost {margin}. That's the worst way to lose. Every way is the worst way to lose."],
won:["We won. Which means we'll lose the next one. I can feel it in my shins.","A win. Good. Make the most of it."],
final_won:["Champions. Enjoy it, because it never happens twice."],
final_lost:["Lost the final. I knew. I bought a black armband in season one."],rain:["Rain. Even the sky has given up."],
drawn:["A draw. Five days and nothing to show for it."],tied:["A tie. Neither team could finish it."],
dropped:["Dropped. Told you. Told you in season {season}."],left_out:["Left out. The selectors have finally read my posts."],
injury:["Injured. Get well soon, {short}. We'll keep your seat warm."],comeback:["{He}'s back. For now. Everything is for now."],
form_slump:["The form has gone, and form never comes back."],
form_peak:["In form. Which means the slump is booked. I can see it on the calendar."],
captain:["Captain. Bad idea. All ideas are bad ideas."],callup_nat:["Called up for {nation}. Enjoy it. It won't last."],
signed_fr:["{team}. Big money."],purchase:["{short} has bought {item}. Classic. Buy things, then the form goes."],
season_start:["New season. Same {short}. Same me."],


season_end:["Season over. Everything ends. I've been saying that since season one."],
cb_bad:["Still not over {pastWhat} against {pastOpp} in season {pastSeason}. Never will be. I'm not built for getting over things."],
cb_good:["Everyone keeps bringing up {pastWhat} against {pastOpp} in season {pastSeason}. That was {ago}. It's all downhill from a peak."],
awards_none:["Didn't win {awardCat}. Saw that coming."],
farewell:["{His} last match. I said retire in season one. I've been right for {season} seasons."],
retired:["{He}'s retired. I have nothing left to call for. I'm calling for {him} to come back."],
w_upset:["{upsetLoser} lost to {upsetWinner}. We're next."],
w_regen:["Everyone is excited about {regen}. {regen.He} is {regenAge}. It'll go wrong."],
press_provocative:["\"{quote}\". {He}'s jinxed it. {He}'s jinxed everything."],
rv_news:["{rival} had a good day. We didn't."],rv_out:["{rival} again. It'll always be {rival}. Some things never change."],
general:["It isn't over. I keep being told it isn't over.","People ask if I enjoy cricket. Of course I do. That's why it hurts."],
re_hype:["Neil. It's one ball.","Neil, I've seen this before. It ends the same way. With you deleting posts."],
re_mum:["With respect, Mrs {short}, I've been right before. Once. In 2011."],re_kid:["Enjoy it while it lasts, Alfie. I mean that kindly. I mean it gloomily."],
re_rival:["Even {rival} knows it's over."],re_gravy:["Gravy won't save us."],re_any:["It won't last."],
retort:["Noted. Still over.","We'll see. We'll see it go wrong."],
gem:["Saw a black cat on the way to the ground. Should have known. Should have stayed in bed.",
"Bought a new bat to show solidarity. Already chipped.","Booked a holiday to cheer myself up. It's in the rainy season. I checked."]
};

L.pies={
hundred:["{short} {runs}. Sold {pies} pies at Gate C. A hundred is worth about a hundred and twenty extra pies.",
"Pie sales today: {pies}. {short} made {runs}. I've named a pie after {him}."],
big:["{runs} from {short}. Sold out of everything by the second session."],
fifty:["{short} with {runs}. Sold {pies} pies. A solid four-pie performance."],start:["{runs} from {short}. {pies} pies."],
cheap:["{short} out for {runs}. Pie sales dropped at once. People came to eat their feelings and then couldn't face it."],
duck:["Duck for {short}. Sold {pies} pies. The {pie} is reduced.","{short} 0. I've put the {pie} in the warmer to think about what it has done."],
golden:["First-ball duck. A man at the hatch put his pie back. I've never seen that."],
fivefor:["{fig} for {short}. Pie sales went up with every wicket. By the fifth, people were buying pies for strangers."],
threefor:["{nw} wickets for {short}: {pies} pies. A wicket is worth about fourteen pies. I did the maths on a napkin."],
hammered:["{short} went for {runsc}. Pie sales fine, though. People eat more when they're stressed."],
won:["{team} win! {pies} pies. The {pie} sold out by the second innings.",
"Win against {opp}. Pie of the day: the {pie}. Player of the day: {short}."],
lost:["Lost. {pies} pies. The gravy has gone cold and so have I."],won_close:["Close win. Didn't sell a thing in the last over. Everyone was watching."],
lost_big:["Heavy defeat. Sold {pies} pies anyway. Sad people eat more."],
final_won:["CHAMPIONS. Free pies for everyone. One each."],rain:["Rained off. Sold {pies} pies. Rain is good for pies and bad for cricket."],
weather_hot:["{temp} degrees and I've still sold {pies} pies. Heroes, all of them."],
weather_damp:["Cold and damp at {groundShort}. Perfect pie weather. The {pie} is flying out the hatch."],weather_overcast:["Grey skies. Grey skies sell pies. Old Gate C saying."],
general:["Rating {short}'s day: {pieRating} pies out of 5. Pie of the day: the {pie}.","Gate C update: the {pie} is on, the oven is hot and {short} is playing. Everything in its place."],
season_start:["Gate C is open for season {season}. New oven."],
season_end:["Season over. Pie of the season: the {pie}. Player of the season: {short}."],
callup_nat:["{short} picked for {nation}. A flag at the hatch. The {pie} gets a ribbon."],
signed_fr:["{short} to the {team}. Do they have pies there? I'm not sure they have pies there."],dropped:["{short} dropped. Pie sales have dropped in sympathy."],
farewell:["{short}'s last match. The {short} pie retires with {him}. The recipe goes in the drawer."],
re_reg:["Reg, those weren't my crumbs. My pastry doesn't crumble."],
re_gravy:["Wilf, I've used your gravy for twenty years and I still don't trust you."],re_lunch:["Our pies are better than any dressing-room lunch. Come to Gate C. Bring a team-mate."],
re_any:["Gate C agrees."],retort:["Pies don't lie.","I stand by my pies."],
gem:["A man asked for a pie with no pastry. That's a stew, sir. He took the stew.","A regular has written a poem about the {pie}. It's pinned up by the hatch.",
"Lost a pie in the wind today. Watched it sail over the sightscreen. Best delivery of the day."]
};

L.prof={
pred_flop:["Prediction: {short} will struggle against {nextOpp}. I've studied the footage.",
"Mark it down: a quiet day for {short} against {nextOpp}. My models are rarely wrong. My models are frequently wrong."],
pred_ton:["Prediction: {short} makes a big score against {nextOpp}. I've never been more certain. I have often been this certain.",
"Big runs for {short} against {nextOpp}. I can feel it in my analysis. My analysis is mostly feelings."],
pred_win:["{team} to beat {nextOpp}. Comfortably. I've told my wife. She's asked me to stop telling her."],
pred_loss:["{team} will lose to {nextOpp}. I've run the numbers. The numbers ran away.","Prediction: {nextOpp} beat {team}. I have rarely been surer. I have rarely been right."],
pred_five:["Bold call: {short} takes five against {nextOpp}. Bold calls are my brand. Wrong ones are my other brand."],
pred_none:["{short} goes wicketless against {nextOpp}. I've seen the pitch. I've seen it from a helicopter."],
pred_wrong:["I said {pred} against {predOpp}. That isn't what happened. I stand by the prediction.",
"My prediction for {predOpp} was {pred}. Reality chose differently. Reality hasn't read my analysis.",
"Wrong again. That's {predWrong} now. Statistically I'm due.",
"The match against {predOpp} went the other way. My analysis was perfect. The players weren't."],
pred_right:["I said {pred} against {predOpp}. It happened. I'm as surprised as anyone.",
"Correct. I was correct. Please screenshot this."],
pred_season:["Season {season} prediction: {short} will be dropped by midsummer. Write it down. In pencil.",
"My season preview: {team} to finish bottom, {short} to struggle, the weather to be fine. I'm very confident about the weather."],
hundred:["{short} has made {runs}, exactly as my model predicted, if you read the model in a mirror."],duck:["As I predicted, {short} is out for 0. I didn't predict it. But I'd have."],
won:["{team} win. Exactly as I predicted. I predicted it for the other team, but the spirit was right."],lost:["{team} lose. My pre-match notes said \"win\". The notes have been disciplined."],
callup_nat:["I said {short} would never play for {nation}. I said it twice. I'm a man who can admit when he is wrong."],
dropped:["Dropped. Exactly as I predicted three seasons ago, when I predicted {he} would be captain."],
captain:["Captain {short}. I said in season one {he} didn't have the temperament. I may have been wrong there."],
final_won:["Champions. Exactly as I predicted, in the sense that I predicted the opposite with total conviction."],
press_provocative:["Fascinating answer from {short}. It reveals a deep psychological need to annoy me personally."],
w_upset:["{upsetWinner} beat {upsetLoser}. I tipped {upsetLoser}. I stand by {upsetLoser}."],
w_champions:["{champion} win the {comp}. I said they wouldn't get out of the group. They got out of the group."],
season_start:["Season {season} begins. My predictions are sealed in an envelope. The envelope has been lost."],
re_goblin:["Your numbers are correct, Goblin, but they lack vision. I have vision. I have glasses for it."],re_harold:["Harold, you're almost as wrong as me. Almost."],
re_any:["As I've always said, and will say again later, differently."],retort:["I'll be proved right in the long run.","History will prove me right. I've written History a letter to remind it."],
gem:["Pre-match analysis: the team that scores more runs will probably win. You heard it here first. Second, at the latest.",
"I've been asked to stop predicting the toss. I was right half the time. They said that isn't a skill.","I have a degree in cricket. It's from a university I founded. In my shed."]
};

L.reg={
weather:["Watching from the shed at {myGround}. Decent conditions at {groundShort}. Not my conditions."],
weather_sunny:["Sunshine at {groundShort}. That square will be cracking by tea. I'd have watered it at six.",
"Blue sky over {groundShort}. Good batting day."],
weather_hot:["{temp} degrees. They're not watering that square at {groundShort} enough. I can tell from here.",
"{temp} degrees at {groundShort}. Pitch will start cracking by the afternoon."],
weather_cloudy:["Cloud over {groundShort}. Grass says 6mm. I say 5mm."],
weather_overcast:["Grey and heavy at {groundShort}. The ball will swing and the grass will sulk. I know how it feels."],
weather_humid:["Humid at {groundShort}. Thick air. It'll swing."],
weather_damp:["Damp start at {groundShort}. I'd have had the covers on at four in the morning. I'd have slept under them.",
"Wet outfield at {groundShort}. I'd have had the squeegee out. I have three squeegees."],
lights:["Floodlights on at {groundShort}. The ball will skid on under them."],
dew:["Dew coming down at {groundShort}. Bowlers will want a towel on their belt."],
windy:["{wind} km/h of wind at {groundShort}. Hold your caps."],
ground:["Watching from my shed at {myGround}. The pitch at {groundShort} looks a touch long. I'd have taken a millimetre off.",
"Lovely surface at {groundShort} today. Not as lovely as my square at {myGround}.",
"{groundShort}. Fine outfield."],
ground_westville:["Westville Oval. I know that square like my own hand. Better than my own hand."],
ground_docks:["Docks Park. Sea breeze off the water. The grass there tastes of salt."],
ground_grand:["The Grand. Proper ground."],
ground_village:["Lower Dozing Green. A slope you could ski down. Bowl from the top end if you can."],
ground_beach:["Bluebottle Bay Oval. Sand in the outfield. Sand in the pavilion."],
ground_megabowl:["The Megabowl. A hundred thousand seats and one pitch. It'll turn."],
ground_koppie:["Koppie Park. Hard, fast, honest pitch. Quicks will love it."],
ground_snowline:["Snowline Oval. Mountains behind the bowler's arm. Hard to pick the ball up early."],
ground_cay:["Driftwood Cay. Palm trees on the boundary. I'd never allow a palm tree near my square."],
ground_fort:["Old Fort Esplanade. Old walls, old pitch, very old grass. Respect the old grass."],
ground_mirage:["The Mirage Arena. Grass in a desert, under lights. I have questions."],
ground_patang:["Patang Park. Kites over the ground."],

ground_saltspray:["Saltspray Stadium. A six over long-off needs a boat to fetch it."],
ground_camelthorn:["Camelthorn Stadium. Thin air and a hard pitch. The ball flies, and so do the edges."],
ground_castlecrag:["Castle Crag Stadium. A castle behind the bowler's arm and a green pitch under it. Bowl first."],
ground_highrise:["Highrise Stadium. Built in a hundred days. Some forward defences take longer."],
rain:["Rained off. The covers went on in forty-one seconds. I timed it from home.","No play. The outfield is a lake. I'd have put ducks on it."],
drawn:["A draw. The pitch won that one."],
hundred:["{short} {runs}. Lovely. One ball hit a bump in the fourteenth over."],
duck:["{short} out for nought. That ball kept low."],
fivefor:["Five-for for {short}. The pitch did some of that work, mind."],
tidy:["Tidy spell from {short}. Same spot all day. My kind of bowler."],
hammered:["{short} went for {runsc}. The pitch was flat as my ironing. I do my ironing very flat."],
won:["Result's the result. The square held up. That's all I ask of anybody."],lost:["Lost. The pitch did its job. Not naming names."],
season_start:["Square's rolled. Bring on Saturday."],
season_end:["Season over. Covers on until spring."],
career_start:["New {lad} at {club0}. {short}. Asked me where the roller lives."],
farewell:["{short}'s last match. I'll keep {his} footmarks on my square at {myGround}. I haven't decided how."],
retired:["{short} has retired. {He} can have a go on my roller."],
hof:["{short} in {hof}. I've planted a small tree for {him} behind the sightscreen at {myGround}. It'll need watering."],
re_pies:["Pat, your crumbs are on my square again. I have photographs."],re_oldpro:["In your day the pitches were worse. I was there. I made them."],
re_any:["Lovely. Mind the square."],retort:["The grass knows.","I won't be lectured about grass."],
gem:["People ask what a groundsman does in winter. Everything, just colder.","Mowed a stripe today so straight I took a photo of it.",
"A worm has come up on the square at {myGround}. I've named {him} {short}. {He}'s doing well."]
};

L.bot={
hundred:["AUTOMATED UPDATE: {short} {runs} ({balls}b). HUNDRED DETECTED. CELEBRATION SUBROUTINE: CLAPPING."],big:["AUTOMATED UPDATE: {short} {runs}. VALUE EXCEEDS EXPECTED RANGE. RECALIBRATING."],
fifty:["AUTOMATED UPDATE: {short} {runs} ({balls}b) V {opp}. SENTIMENT: POSITIVE. KETTLE STATUS: ON."],
start:["AUTOMATED UPDATE: {short} {runs} ({balls}b), {how}. MOOD OF NATION: MILDLY DISAPPOINTED.","AUTOMATED UPDATE: {short} {runs}. ASSESSMENT: FINE. THIS BOT HAS NO OTHER WORDS FOR IT."],
not_out:["AUTOMATED UPDATE: {short} {runs}* ({balls}b). STATUS: NOT OUT. STATUS OF OPPOSITION: OUT OF IDEAS."],
cheap:["AUTOMATED UPDATE: {short} {runs}. THIS BOT HAS NO FEELINGS. THIS BOT IS FINE."],duck:["AUTOMATED UPDATE: {short} 0 ({balls}b). DUCK DETECTED. QUACK SOUND FILE NOT FOUND."],
golden:["AUTOMATED UPDATE: {short} 0 (1b). INNINGS DURATION: SHORTER THAN THIS UPDATE."],pair:["AUTOMATED UPDATE: {short} 0 AND 0. TOTAL: 0. CHECKED TWICE."],
sixes:["AUTOMATED UPDATE: {short} {sixes} SIXES. BALL LAST SEEN HEADING EAST."],crawl:["AUTOMATED UPDATE: {short} {runs} ({balls}b). THIS BOT CHECKED IF THE FEED HAD FROZEN. IT HAD NOT."],
fivefor:["AUTOMATED UPDATE: {short} {fig}. {NW} WICKETS. BATTERS REMAINING: SAD."],threefor:["AUTOMATED UPDATE: {short} {fig} ({overs} OV). ECONOMY {econ}. COMPUTING..."],
hattrick:["AUTOMATED UPDATE: W W W. PATTERN RECOGNISED: HAT-TRICK. THIS BOT HAS STOOD UP."],
hammered:["AUTOMATED UPDATE: {short} {fig} OFF {overs} OVERS. ECONOMY {econ}. THIS BOT RECOMMENDS A NICE SIT-DOWN."],
maiden:["AUTOMATED UPDATE: MAIDEN OVER BY {short}. 0 RUNS. THIS BOT HAS NOTHING TO REPORT AND IS THRILLED."],
catch:["AUTOMATED UPDATE: CATCH TAKEN BY {short}. GRIP STRENGTH: ADEQUATE. DIGNITY: INTACT."],drop:["AUTOMATED UPDATE: CATCH DROPPED BY {short}. REPLAYING. REPLAYING."],
won:["AUTOMATED RESULT: {team} BEAT {opp} {margin}. CELEBRATION LEVEL: MODERATE. PLEASE CELEBRATE WITHIN NORMAL PARAMETERS."],
lost:["AUTOMATED RESULT: {team} LOSE TO {opp} {margin}. CONSOLATION PROTOCOL: \"THERE IS ALWAYS NEXT WEEK\"."],
tied:["AUTOMATED RESULT: TIE. WINNER: NONE. THIS BOT FINDS THIS UPSETTING."],
drawn:["AUTOMATED RESULT: MATCH DRAWN. FIVE DAYS PROCESSED. CONCLUSION: CRICKET."],rain:["AUTOMATED RESULT: NO RESULT. CAUSE: WATER (SKY). RECOMMENDED ACTION: UMBRELLA."],
final_won:["AUTOMATED RESULT: {team} WIN THE {comp}. TROPHY STATUS: LIFTED. THIS BOT IS NOT CRYING."],
record:["AUTOMATED UPDATE: WORLD RECORD BROKEN BY {short}. THE RECORD HAS BEEN INFORMED. THE RECORD IS TAKING IT WELL."],
potm:["AUTOMATED: PLAYER OF THE MATCH: {short}. PRIZE: MUG (1). MUG STATUS: DESERVED."],callup_nat:["AUTOMATED ALERT: {short} ADDED TO {upnation} SQUAD. FAMILY GROUP CHAT ACTIVITY: UP 4,000%."],
injury:["AUTOMATED ALERT: {short} INJURED. THIS BOT HAS SENT FLOWERS. THE FLOWERS ARE A PICTURE OF FLOWERS."],
season_start:["AUTOMATED: SEASON {season} INITIALISED. OPTIMISM RESET TO FACTORY SETTINGS."],season_end:["AUTOMATED: SEASON {season} COMPLETE. SAVING. DO NOT SWITCH OFF YOUR CONSOLE."],
general:["AUTOMATED UPDATE: {short} HAS NOW PLAYED {matches} MATCHES. THIS BOT HAS WATCHED ALL OF THEM. THIS BOT DOES NOT SLEEP."],
re_goblin:["BEEP. AGREED. BEEP."],re_any:["THIS BOT HAS READ YOUR POST. THIS BOT HAS NO OPINION. THIS BOT IS JEALOUS OF PEOPLE WITH OPINIONS."],
re_gravy:["THIS BOT HAS ANALYSED YOUR GRAVY. RESULT: BROWN."],retort:["BEEP.","ERROR: SASS DETECTED."],
gem:["AUTOMATED UPDATE: NOTHING HAS HAPPENED. THIS IS THE BEST UPDATE THIS BOT HAS EVER POSTED.","ERROR 404: DEFENCE NOT FOUND. CHECKED THE OTHER BATTER. ALSO NOT FOUND.",
"SYSTEM MESSAGE: THIS BOT HAS WATCHED CRICKET FOR 9,000 HOURS. THIS BOT WOULD LIKE TO TRY IT. THIS BOT HAS NO ARMS."]
};

L.hist={
fact:["On this day in 1887, a match was abandoned when a goat ate both sets of bails. The goat was given out. The goat appealed.",
"On this day in 1903, the first tea interval was taken. It lasted four days.","On this day in 1921, an umpire signalled six while waving at his aunt. The six stood. The aunt waved back.",
"On this day in 1934, a batter was given out \"handled the sandwich\". The law was quietly removed the following spring.",
"On this day in 1952, a bowler bowled a twelve-ball over because the umpire was telling a story. It was a good story.",
"On this day in 1966, the sightscreen was invented, after a man in a white shirt sat behind the bowler's arm for eleven years.",
"On this day in 1977, a county match was held up for an hour when the sightscreen blew over.",
"On this day in 1909, a ball was hit so far it had to be posted back. By slow mail. It arrived in 1911.",
"On this day in 1899, a fielder at long leg was found to be a coat stand. He had taken two catches.",
"On this day in 1925, the first match between two lighthouse crews. Abandoned: fog.","On this day in 1912, a side declared at 4 for 0 because lunch was ready.",
"On this day in 1974, a duck walked onto the pitch during a duck. Everyone agreed it was too much.",
"On this day in 1938, a match was played entirely in silence for a dare. The best-behaved crowd on record.",
"On this day in 1895, cricket's first recorded sledge: \"Rather a poor shot, that.\" The batter never fully recovered.",
"On this day in 1983, a run-up was measured at sixty-one paces. The ball arrived at walking pace. Out, lbw.",
"On this day in 1919, the first cricket tea to include a scone. The tradition hasn't been questioned since. It shouldn't be.",
"On this day in 1930, a fielder was fined for wearing a hat \"too cheerful for the occasion\".","On this day in 1957, the first umbrella opened at a cricket ground. It hasn't been closed since.",
"On this day in 1969, a scoreboard ran out of the number 7 and used two 3s and a 1.",
"On this day in 1906, play was stopped for bad light. The light was on. It was just bad.","On this day in 1986, a pigeon fielded at short leg for two overs. Better hands than most."],
otd:["On this day, season {pastSeason}: {short}, {pastOpp}, {pastWhat}. Simpler times.",
"From the archive, season {pastSeason}: {short} and {pastWhat} against {pastOpp}. Filed under: never forget.",
"Season {pastSeason}, {pastGround}: {pastWhat}. The almanack remembers. The almanack always remembers.",
"{ago}: {short} against {pastOpp}. {pastWhat}."],
season_start:["On this day: season {season} begins. Historians will look back on it. We're the historians."],
season_end:["Season {season} goes into the almanack. Bound in brown leather. Smells of rain."],
retired:["{short} retires. Future editions will post this every year on this day. We'll be one of them."],
farewell:["Today, {short}'s last match. Into the almanack it goes. Page one of {his} chapter has a mustard stain."],
hof:["Today {short} enters {hof}. The almanack has updated the index. Twice, to be safe."],
record:["A new world record by {short}. The old record has been moved to the cellar."],
w_champions:["{champion} win the {comp}. Entry 4,112 in the almanack. Filed next to a scone recipe that got in by mistake."],
w_hero:["{hero} retires. The almanack has given {hero.him} a whole page. Two, if you count the photograph."],
w_retired:["{retiree} retires at {retireeAge}. A short entry in the almanack. Short, but in ink."],
debut:["On this day: {short}'s {level} debut. Recorded for posterity. Posterity has been notified."],
cap:["Cap #{capno}: {short}. The almanack keeps a list of every cap. The list is long."],
final_won:["{team}, {comp} champions, season {season}. Into the book in our best handwriting."],
re_oldpro:["Our records show your day was mostly rain."],re_bot:["The almanack doesn't recognise your numbers. The almanack recognises ink."],
re_any:["Noted for the almanack."],retort:["The almanack has spoken.","Look it up. We did."],
gem:["On this day in 1871, nothing happened in cricket. A golden day. We think of it often.","Correction: yesterday's \"on this day\" happened on a different day. We regret the day.",
"The almanack is 1,400 pages long. Page 600 is just a list of lunches. It's our most-read page."]
};

L.gravy={
hundred:["Congratulations to {short} on {runs}. At Wilf's we also know about consistency. Our gravy is very consistent.",
"{short} {runs}. Rich, smooth, goes on forever. That's the innings."],
big:["{runs}. Wilf's Gravy salutes a long innings. Our gravy also takes ages."],fifty:["{runs} for {short}. Half a hundred. Half a jug of Wilf's."],
duck:["Wilf's Gravy would like to say nothing about today's duck. Duck goes very well with gravy. We're saying nothing."],
golden:["Wilf's Gravy has no comment on today's innings. Wilf's Gravy has several comments on roast potatoes."],
fivefor:["{nw} wickets for {short}. Wilf's Gravy takes five seconds to make."],
hattrick:["Three wickets in three balls. Three granules per spoon. Coincidence?"],
won:["Wilf's Gravy, proud gravy partner of {team}, congratulates {team} on today's win. Celebrate with gravy. Gravy is optional."],
won_big:["A thick, rich victory for {team}. That's how we describe gravy. That's how we describe this."],
final_won:["Champions! Wilf's Gravy is pouring a celebratory jug over the trophy. We've been asked not to."],
potm:["Player of the Match: {short}. Prize: a mug. Wilf's suggests filling it with gravy."],
record:["A world record. Wilf's also holds a record: most gravy spilled at a single cricket lunch. We don't talk about it."],
cap:["Cap #{capno}. Every cap deserves a gravy boat."],
signed_fr:["{short} signs for {team}. Wilf's Gravy has no partnership with {team}."],
sponsor:["We hear {short} has signed with {brand}. We wish {him} well. We aren't crying.",
"{short} has a new sponsor: {brand}. Wilf's Gravy would like to remind everyone that gravy is loyal. Gravy has never left anyone."],
purchase:["{short} has bought {item}. Wilf's Gravy would like to remind {short} that {he} could have bought forty thousand jars of gravy."],
injury:["Get well soon, {short}. Gravy doesn't heal injuries. Legal has asked us to say that."],
weather_damp:["Damp day at {groundShort}. Warm up with Wilf's. Not on the pitch."],weather_overcast:["Grey skies. Brown gravy. A classic pairing."],
season_start:["Wilf's Gravy is proud to be the official gravy of season {season}."],
season_end:["That's the season. Wilf's Gravy thanks everyone. Especially the people who bought gravy."],
retired:["Thank you, {short}. Wilf's Gravy is naming a gravy after you. It's the same gravy."],
farewell:["{short}'s last match. Wilf's Gravy has lowered its gravy boat to half mast."],
general:["Today's gravy tip: gravy. That's the whole tip.","Wilf's Gravy isn't sponsoring the weather. Please stop tagging us in the rain."],
re_pies:["Pat, we have a meeting about this in March."],re_dev:["Wilf's Gravy doesn't engage with negativity. Wilf's Gravy engages with roast dinners."],
re_any:["Wilf's Gravy agrees, gravily."],retort:["Wilf's Gravy has noted your comment. Wilf's Gravy has poured gravy on it.","Legal has asked us to stop replying."],
gem:["Wilf's Gravy would like to clarify that our gravy contains no cricket. We've been asked. Repeatedly.","Wilf's Gravy: now in a bigger jug. Same gravy."]
};

L.lunch={
lunch:["Lunch today: {lunch}. {short} had seconds.","Match report: {lunch}. Good portion. Tea was scones.",
"Lunch: {lunch}. Sat next to {short}. {He} talked about {his} batting.",
"Highlight of the day: {lunch}. Second highlight: {short}. Third: the umpire finding a biscuit in his pocket.",
"{lunch} today. The tea lady says it's a family recipe. Her family must have very strong stomachs.","Lunch was {lunch}. Then we fielded all afternoon with heavy legs and heavy hearts. Mostly heavy legs.",
"Asked the tea lady for the recipe for {lunch}. She said it's in her head. She won't be giving me her head.",
"Lunch report: {lunch}. {short} skipped dessert to do throwdowns. Some people want it more.",
"Today's lunch: {lunch}. Rated it 8 out of 10. The match was also on."],
snack:["No lunch in a {format}. I had {snack}.","{format} nutrition: {snack}. Played the whole match on it. A hero, but quietly.",
"Dinner after the match: whatever was left. It was {snack}. {short} had the other half.","Highlight of the night: {snack}. Second highlight: the cricket, I think.",
"Snack of the day: {snack}. Six out of ten. Would eat again.","Innings break: {snack}. The coach gave a speech. I didn't hear it."],
won:["We won. Lunch was {lunch}. In that order of importance?"],lost:["Lost. At least lunch was {lunch}. You can't lose lunch."],
general:["People ask what I bring to this team. Morale. And the odd catch."],
season_start:["New season, new lunch menu. I've read it twice. I have opinions about Wednesday's lunch."],season_end:["Season review: best lunch was {lunch}. Best player was {short}. Close call."],
re_mate:["Mate, lunch was better than that."],re_pies:["Pat, coming to Gate C after the match. Save me a {pie}."],
re_mum:["Hello Mrs {short}! {He} ate everything. I watched {him}."],re_any:["Was there food involved? Asking for me."],
retort:["Lunch is a serious subject.","I stand by the trifle."],
gem:["Found a sandwich in my kit bag from last season. It's fine. It isn't fine.","Got picked to bat at number eleven. Closer to the tea urn. Not a coincidence."]
};

L.goblin={
hundred:["{short}: {runs} ({balls}b, {fours} fours, {sixes} sixes), strike rate {sr}. It's in the spreadsheet. The spreadsheet is pleased.",
"Hundreds for {short} now: {hundreds}. I've checked twice.",
"Per-ball breakdown of {short}'s {runs}: I have it. It's forty-one tabs long. Tab thirty-eight is just me typing \"wow\"."],
big:["{runs}. I've had to add a column. The column has had to add a column."],
fifty:["{short}: {runs} off {balls}. Fifties this career: {fifties}. Conversion rate: we don't talk about the conversion rate.",
"{runs} from {short} in {his} {nth} match. Matches with a prime number: {he} averages more. I'm not saying it means anything."],
start:["{short}: {runs} ({balls}). Almost exactly the median. I love a median.",
"Out {how} for {runs}. {His} dismissals now make a lovely pie chart. Pat has asked for a copy of the pie chart."],
cheap:["{short} {runs} ({balls}). I've plotted it. The line goes down and to the right."],
duck:["{short}: 0 ({balls}b). Career ducks: {ducks}. I didn't want to post this.",
"Duck number {ducks} for {short}. I keep a separate spreadsheet for ducks. It's called \"ducks\"."],
golden:["{short}: 0 (1). Innings duration: one ball. Shortest of the season."],
pair:["A pair for {short}. Average for the match: can't be calculated. I had to look up how to divide by zero."],
hattrick:["Hat-trick for {short}. The probability, before the first ball: tiny. I've recalculated it after the third ball."],
fivefor:["{short}: {fig}. Five-fors this career: {w5}. The ball has been retired to a glass case.",
"{fig} for {short}. Wickets per biscuit eaten at tea: high. I have the biscuit data."],
threefor:["{fig} ({overs}) for {short}. Economy {econ}. {nw} wickets: exactly {pct5} per cent of a five-for."],
tidy:["{short}: {overs} overs for {runsc}. Economy {econ}."],
hammered:["{short}: {fig} off {overs}. Economy {econ}. An expensive day."],
maiden:["A maiden from {short} in a {format}. Frequency: rare. It has its own tab now."],
catches:["{catches} catches for {short}. Catches per match this season: up. Drops: not mentioning drops."],
drop:["Dropped catch. {short}'s catching percentage has fallen by an amount I won't share without a lawyer present."],
record:["WORLD RECORD: {record} I need to lie down. The spreadsheet needs to lie down.","History: {record} I've made a new column for it."],
runs_mile:["{mile} career runs for {short}. I've been updating that cell since season one. My finger has a groove in it."],
wkts_mile:["{mile} career wickets for {short}. That's {mile} sad walks back. I've estimated the total distance."],
caps_mile:["{mile} caps for {short}. I made a pie chart of them by format. Pat says it's the wrong kind of pie."],
best:["New career best for {short}: {bestWhat}. I've bolded the cell. I only bold for special occasions."],
won:["{team} win {margin}. Win percentage with {short} in the side: rising."],
lost:["{team} lose {margin}. I've checked whether it was {short}'s fault. The data says \"partly\"."],
tied:["A tie. The rarest result in the game. I've now seen {matches} {short} matches."],
potm:["Player of the Match number {potms} for {short}. I keep them in a list. The list has a list."],
good:["Match rating for {short}: {rating}. Season average now {avg}. The graph is going up."],
form_peak:["{short} is in form. The evidence: a graph. It goes up."],
form_slump:["Form check: {short} has scored fewer runs than my grandma over {his} last few. My grandma doesn't play cricket."],
ground:["{short} at {groundShort}: {groundM} matches, average {groundAvg}. I have a spreadsheet for every ground. I don't have a social life for any of them."],
season_end:["Season {season} for {short}: {seasonM} matches, {seasonRuns} runs. Printed."],
season_start:["Season {season}. New spreadsheet. Blank cells as far as the eye can see."],
callup_nat:["{short} called up by {nation}. {His} average at the time of the call: I have it. In three formats."],
w_record:["A world record has fallen. Not ours, but still: a moment. I've lit a candle for the old one."],
w_champions:["{champion} win the {comp}. I've updated the roll of honour. With a new pen."],
w_milestone:["{star} has made another big score. I have {star.his} spreadsheet as well. I have everyone's spreadsheet."],
w_regen:["{regen}, {regenAge}: early numbers excellent. Sample size: tiny. My excitement: large."],
re_hype:["Neil, {he}'s played {matches} matches. Let's not build the statue yet. Let's build the plinth."],
re_prof:["Your record, Clive: {predWrong} wrong. I have it in a spreadsheet. The spreadsheet laughed."],
re_doom:["Derek, you've now said it's over two hundred and fourteen times. It's been over zero times."],
re_bot:["Your numbers are right, bot. I just wish you were more excited about them."],re_harold:["Harold, the data disagrees. The data always disagrees with you. It's stopped being polite about it."],
re_any:["Source: me. I'm the source."],retort:["The numbers don't lie. I occasionally round them.","I have a spreadsheet that says otherwise."],
gem:["I've calculated {short}'s average when the wind is from the south-east. It's high. It's irrelevant.",
"Number of times I refreshed the scorecard today: 912. Number of runs scored while refreshing: some.",
"My {short} spreadsheet is now longer than the phone book. Does the phone book still exist? Mine does."]
};

L.cordon={
hundred:["Lovely balance from {short}: head still, feet moving, bat in roughly the right place. {runs} well made.",
"A proper innings: {runs} off {balls}. The hard part was the first twenty. The rest was paperwork.",
"{runs} from {short}. Played the ball, not the bowler. Played the conditions, not the crowd."],
big:["{runs}. Concentration is the rarest skill in the game. {short} has it."],
fifty:["Useful {runs} from {short}. Got in, got going, got out before it got silly.","Busy innings, {short}: {runs} off {balls}. Kept the board ticking."],
start:["{short} got in and got out for {runs}. The hard part was done. The easy part was the problem."],
bad_shot:["{short} will look at that dismissal and wince. I winced. My dog winced."],
run_out:["Run out. Two batters with two different plans."],duck:["Nought. Every batter has them. The good ones don't make a habit of it."],
crawl:["Gritty from {short}. {runs} off {balls}."],
fivefor:["Hit the deck, kept it simple, let the batters do the rest. {fig}.","That's a spell: {fig}. {opp} didn't know where the next one was going. Neither did I."],
threefor:["{nw} important wickets for {short} ({fig}). The middle overs belonged to {him}."],tidy:["Unshowy, effective: {short} went at {econ}. The batters got bored first."],
hammered:["{short} went for {runsc}. Lengths a touch full, then a touch short, then a touch everywhere."],
catches:["Hands like a safe, {short}. {catches} catches and none of them easy."],drop:["Put down. It happens. It happens less when the hands are where the ball is."],
won_close:["Kept their heads in the last over. You can't teach that."],lost_big:["Outplayed. No shame in it."],
final_won:["{team} deserved that. Every session, every run, every slightly-too-long team huddle."],final_lost:["Hard on {team}. Finals are cruel. This one was particularly cruel."],
callup_nat:["Deserved. {short} has knocked on the door so loudly the neighbours complained."],dropped:["Probably the right call. {He}'ll be back. They always come back."],
captain:["Good appointment. {He} reads a game. More importantly, {he} reads a room."],
press_provocative:["There's confidence, and there is \"{quote}\". We'll see on Saturday."],press_humble:["Humble answer from {short}. The dressing room will like that. The dressing room likes very little."],
form_peak:["{short} is seeing it like a beach ball right now."],form_slump:["Lean patch for {short}. Trust the method. Trust it less if the method is the problem."],
w_hero:["{hero} has retired. Played against {hero.him} once. {hero.He} hit me for four, then apologised."],
re_harold:["Harold, you haven't played since school."],re_any:["Fair point, well made."],retort:["Respectfully, no.","I played the game. Did you?"],
gem:["Asked what makes a great batter, I always give the same answer: runs. Next question."]
};

L.harold={
hundred:["{runs}? Against THAT attack? I could have made sixty.","Calm down, everyone. It's one hundred. Call me when it is two."],
fifty:["A fifty. Fine. Should have been a hundred."],
duck:["Drop {him}. Simple as that.","That's the problem with {short}: when {he} doesn't score, {he} doesn't score."],
cheap:["{runs}. {runs}! I've had longer arguments with my toaster."],hammered:["{econ} an over. AN OVER. I've seen tighter bowling at a family picnic."],
fivefor:["{fig}? On that pitch? My grandma could have taken three."],lost:["{team} lose to {opp}. Shocking. Unforgivable."],
final_lost:["Choked. Bottled it."],bad:["{rating}/10 and that's generous. I'd have given {him} a sticker. A sad one."],
won:["{team} win. Lucky. Luckiest team I have ever seen."],won_big:["Won {margin}. Means nothing. {opp} were rubbish."],
left_out:["Correct decision. Brave decision. My decision, if they had asked."],
event_squad:["Taking {short} to the {comp} is a risk. A good risk. The best kind."],
captain:["The captaincy will ruin {his} batting. Mark my words. Mark them in pencil, I might want to change them."],
signed:["How much? For {HIM}? I'm in the wrong job."],
press_provocative:["Finally a cricketer with opinions. Wrong ones. But opinions."],press_confident:["{He} says {he}'ll score runs. Bold."],
press_deadpan:["Four-word answers. Either a genius or a {man} who has left the oven on."],
cb_promise_kept:["{He} said \"{quote}\". Then {he} made {runs}. Fine."],cb_promise_broken:["Remember \"{quote}\"? I do. I have it on a mug now."],
tied:["A tie is a loss for both teams and I won't be taking questions."],drawn:["Five days for a draw. Five days I won't get back."],
rain:["Rain, just when they were losing. Very convenient."],
form_peak:["In form? It's a purple patch, and purple patches fade."],dropped:["About time. I said it in season {season}. I say it every season."],
callup_nat:["{short} in the {nation} squad. Ridiculous."],
w_upset:["{upsetWinner} beat {upsetLoser}. I said this would happen. I didn't say this would happen."],
w_dropped:["{star} dropped. Should have happened years ago. I'd have dropped {star.him} on debut."],
re_goblin:["Your spreadsheet has no soul, Goblin."],re_mum:["With the greatest respect, madam, I'm a professional opinion-haver."],
re_cordon:["You played in the slips. Of course you're cautious. Everyone in the slips is cautious."],re_prof:["Clive, even I think that's wrong."],
re_any:["I got that completely wrong, and I've never been happier about it."],retort:["I'm entitled to my opinion. And yours.","Hot take: I'm right."],
gem:["Hot take: the toss is overrated. I've lost every toss I've ever called.","Hot take: tea should be taken before lunch. I won't be explaining further."]
};

L.oldpro={
hundred:["In my day a hundred got you a handshake and a cup of tea. Now it's helmets off and pointing at the sky."],
fifty:["Fifty. In my day we didn't celebrate fifty. We celebrated lunch."],duck:["Out for nought? In my day you walked home. Also the bus didn't come."],
drawn:["A draw. The purest result. Nobody gets above themselves."],drop:["In my day if you dropped a catch you made the teas. All the teas. For a year."],
callup:["In the {squad}? I remember when {he} couldn't hold a bat. {He} was three."],callup_nat:["Picked for {nation}. In my day you were picked if you owned whites. I owned whites."],
cap:["Cap #{capno}. I had cap number one at our club. There were only eleven of us."],
press_humble:["Humble. Good. In my day we were humble because there was nothing to be proud of."],captain_resigned:["Resigned? In my day we didn't resign. We were sacked, like proper cricketers."],
fivefor:["{nw} wickets. In my day you took {nw} and then bowled the next morning as well."],
hammered:["Went for plenty. In my day the bats were thinner. Bowlers had it easy."],sixes:["{sixes} sixes. In my day a six was a scandal. You had to apologise to the ball."],
won:["A win. Fine. In my day we won and then went to work at the mill."],lost:["Lost. In my day losing built character. I'm full of character."],
injury:["Injured. In my day we played through injuries."],signed_fr:["Franchise money. In my day the money was a sack of potatoes."],
press_provocative:["Saying things to the press. In my day we said one thing to the press: \"Is the tea urn on?\""],press_silent:["No comment. Now that's old-school. I like this {lad} suddenly."],
season_start:["New season. In my day the season started when the snow melted."],retired:["Retired. In my day we retired and then played three more seasons out of spite."],
w_hero:["{hero} retires. I played against {hero.his} father. Long time ago now."],
w_regen:["Young {regen}, {regenAge}, the next big thing. In my day there was no next big thing. There was just the thing."],
re_hist:["That isn't how it happened. I was there. I think."],re_hype:["Calm down, {son|love}."],re_any:["In my day we didn't reply. We sent a postcard."],
retort:["I'll have you know I was nearly very good.","Respect your elders. Especially me."],
gem:["In my day there were no fan posts. You wrote a letter and waited a month."]
};

L.post={
hundred:["{short} {runs}, and {opp} have no answer","CENTURY: {short} takes {opp} apart, {runs} off {balls}","MAGNIFICENT {short}: {runs} at {groundShort}"],
big:["{short}'s {runs}: the innings they'll still be discussing in the queue for the toilets"],fifty:["{short} hits {runs} as {team} take on {opp}"],
duck:["QUACK: {short} out for nought against {opp}","{short} DUCK SHOCK (it wasn't that shocking)"],golden:["FIRST-BALL FLOP: {short} gone before the crowd sat down"],
pair:["PAIR OF SPECTACLES: two noughts for {short}"],fivefor:["{short} TAKES {NW}: {fig} rips through {opp}"],hattrick:["HAT-TRICK HERO: {short} takes three in three"],
won:["{team} beat {opp} {margin}","WIN: {team} too good for {opp}"],lost:["{opp} beat {team} {margin}","NOT TODAY: {opp} down {team}"],
won_close:["THRILLER: {team} edge home {margin}"],lost_big:["ROUT: {opp} crush {team} {margin}"],
final_won:["GLORY: {team} lift the {comp}","{team} are champions, and {short} was in the middle of it"],final_lost:["HEARTBREAK: {team} fall at the final hurdle"],
tied:["TIED: nobody wins, everybody needs a sit-down"],rain:["WASHOUT: rain wins at {groundShort}"],record:["WORLD RECORD: {short}. {record}"],
callup_nat:["{short} named in {nation} squad","CALL-UP: {short} gets the nod for {nation}"],recall:["RETURN: {short} back in the {nation} squad"],
dropped:["AXED: {short} left out by {nation}"],captain:["{short} handed the {team} captaincy"],signed_fr:["DONE DEAL: {short} joins {team}"],transfer:["ON THE MOVE: {short} joins {team}"],
injury:["INJURY BLOW: {short} sidelined"],comeback:["{HE}'S BACK: {short} returns"],press_headline:["{headline}"],
press_provocative:["FIRESTARTER: \"{quote}\", says {short}","{short} throws down the gauntlet: \"{quote}\""],press_silent:["{short} SAYS NOTHING, AT LENGTH"],
retired:["END OF AN ERA: {short} retires"],farewell:["ONE LAST TIME: {short} walks out for the final time"],hof:["IMMORTAL: {short} enters {hof}"],
awards:["{short} the big winner on awards night: {award}"],season_end:["SEASON VERDICT: {short}, {seasonRuns} runs and one very long summer"],
w_champions:["{champion} crowned champions: the {comp} is theirs"],w_upset:["SHOCK: {upsetWinner} stun {upsetLoser}"],
gem:["LOCAL MAN WATCHES CRICKET, ENJOYS IT (page 14)","CORRECTION: yesterday's headline \"{short} BRILLIANT\" should have read \"{short} QUITE GOOD\". We regret the enthusiasm."]
};

L.wire={
record:["RECORD: {short} ({nation}). {record}"],w_record:["{text}"],w_champions:["{text}"],w_hero:["{hero} retires from international cricket.","{text}"],
w_retired:["{text}"],w_upset:["{text}"],w_regen:["{text}"],w_milestone:["{text}"],world:["{text}"]
};


L.dev={
duck:["Spotted: {short}'s bat, still in its cover.","Brought my binoculars to see {short} bat. Should have brought a stopwatch. A very fast stopwatch."],
golden:["Golden duck. At least it was quick."],cheap:["{runs}. I've seen bigger numbers on a dice."],
hammered:["{short}'s figures look like a phone number.","Check on the ball. It's been through a lot."],
drop:["{short} dropped one today. The ball is still waiting to be caught.","Imagine dropping that. {short} didn't have to imagine."],
lost:["{team} have found new and exciting ways to lose. Innovators."],won:["A win. {short} was involved."],
press_silent:["\"No comment\" again. Interviewing this {man} is like interviewing a door.","Asked about {his} form, {short} said nothing. Asked about anything, {short} said nothing."],
press_provocative:["\"{quote}\"? Big words. Let's see the bat back them up, mate.","Big words from a {man} with a season rating of {avg}."],
dropped:["Finally.","The selectors have dropped {short}. {He}'s been dropping things for months, so: fair."],captain_stripped:["Not captain any more. Someone else can lose the toss now."],
cb_again:["Another duck against {opp}. Consistent. You have to give {him} that."],
cb_promise_broken:["\"{quote}\", {he} said. {runs}, {he} made."],
hundred:["A hundred. On a road, against that attack. Well played, I suppose."],fifty:["Fifty. Even a slow bus gets there eventually."],
run_out:["Run out. Ran like {he} was carrying the shopping."],crawl:["{runs} off {balls}. Like watching paint dry."],
captain:["Captain {short}. The coin toss is now the highlight of {his} day."],signed_fr:["{team} have paid actual money for {short}. Not chocolate coins."],
form_slump:["{short}'s form is like my wifi. Comes and goes. Mostly goes."],bad_shot:["That shot. Even the ball looked embarrassed."],
re_mum:["Sorry, Mrs {short}.","That's fair, Mrs {short}."],re_hype:["Neil, {he} got {runs}."],re_gravy:["Nobody asked you, gravy."],re_any:["Bold of you to assume I care. I care a bit."],
retort:["Just saying.","Touched a nerve."],
gem:["I only follow {short} to complain about {him}. That makes me {his} most loyal follower. Think about that."]
};

L.superfan={
good:["Our {short} today: magnificent. Our {short} yesterday: also magnificent. Our {short} tomorrow: see above."],
general:["MEMBERSHIP OPEN. Benefits: a scarf, a song, and the knowledge that {short} exists.","Choir practice for the {short} song is on Thursday. The song has one word. You can guess it."],
hundred:["EMERGENCY MEETING: {short} has made {runs}. Members to report to the usual car park with their scarves."],
big:["The Society has bought a new scorebook for the season. Motion carried."],
fivefor:["{fig}. The Society's choir will perform the {short} song tonight. It has one word."],
duck:["The Society stands by {short}. Especially on days like this. The Society is standing."],won:["Society minutes. Item 1: {team} won. Item 2: {short}."],
hattrick:["A HAT-TRICK. The Society has commissioned three hats. One for each wicket."],potm:["Player of the Match. The Society's banner has been updated. It now needs a second banner."],
re_dev:["The Society has noted your comment, Finn. The Society has voted to ignore it. Unanimously."],
re_doom:["The Society doesn't recognise the concept of \"over\"."],re_any:["The Society agrees. The Society has minuted it."],retort:["The Society has spoken."],
gem:["The Society's annual dinner is next week. The theme is {short}. The dress code is {short}."]
};

L.mate={
hundred:["Batting with {short} today was like batting next to a lawnmower. Unstoppable and quite loud. {runs}!",
"Watched {short}'s {runs} from the other end. Best seat in the house. Slightly dangerous seat."],
fifty:["{short} with the fifty and the dressing-room playlist. Only one of those was any good."],fivefor:["Fielded in the gully all day for {short}. Didn't touch the ball. Didn't need to."],
won:["Good win, {lads|team}. {short} is buying the chips. {He} doesn't know yet.","Win! Bus home was loud. {short} was DJ."],
final_won:["Champions. {short} is doing a lap of the ground on {his} own. Leave {him} to it."],
captain:["New skipper. {He}'s already changed the warm-up playlist. Power has gone to {his} head."],
duck:["{short} came back in, sat down and started taping {his} bat very aggressively. We have all left the room."],
lost:["Tough one. Bus home was quiet."],drop:["{short} dropped one off my bowling. {He}'s offered to buy me a coffee. I want two coffees."],
catch:["{short} took a blinder off my bowling. I'm taking full credit. I bowled it straight to {him}."],
hattrick:["Hat-trick for {short}. I was at mid-off for all three. I've never been so close to greatness."],
run_out:["That run-out was my fault. Sorry, {short}. I'm buying the chips."],cap:["Cap #{capno} for {short}. Proud of you, mate. You still owe me for the chips."],
callup_nat:["{short} is off to play for {nation}. Can I have your locker? I've always wanted the one with the window."],
dropped:["Gutted for {short}. {He}'ll be back. We're keeping {his} peg free."],
season_start:["Pre-season with {short}. {He} ran the fitness test like {he} was being chased by a bee."],rain:["Rain delay. {short} has started a card game and {he}'s winning every hand."],
general:["{short} has been doing yoga in the dressing room. Very calm."],
farewell:["Last game with {short}. {He} gave a speech in the dressing room."],
re_mum:["Hello Mrs {short}! {He} ate everything. Even the salad."],re_kid:["Alfie, {short} says hi. {He} also says do your homework."],
re_rival:["Mate, we have all seen the head-to-head."],re_any:["Can confirm. Was there."],retort:["Dressing-room rules: what happens at lunch stays at lunch."],
gem:["{short} has a lucky pair of socks. We've asked {him} to wash them. {He} says the luck is in the smell."]
};

L.club={
hundred:["A HUNDRED for {name}! The tea room will stay open slightly longer than usual. By which we mean ten minutes."],
fivefor:["{fig} for {name}! The match ball goes in the trophy cabinet. Next to the other match ball."],
potm:["Player of the Match: {name}. The trophy is a mug. The mug is, we're told, \"very nice\"."],
won:["Result: {team} beat {opp}. Thanks for the support. Thanks also to the tea ladies, as ever."],won_big:["Emphatic win for {team} over {opp}, {margin}. Well played, all."],
lost:["Result: {opp} beat {team} {margin}. Heads up, {lads|team}."],tied:["A TIE. The club statisticians are in the kitchen arguing about it. Please don't go in."],
drawn:["Match drawn, honours even. The sandwiches were not shared evenly."],rain:["No play today. The covers performed admirably. Covers of the match."],
final_won:["CHAMPIONS. The trophy is in the clubhouse. Please don't put chips in it this time."],
captain:["We're delighted to announce {name} as captain of {team}. {He} calls at the toss from the next match."],
signed:["Welcome, {name}! The locker is yours. It smells of the last owner."],signed_fr:["Welcome to the {team}, {name}! Your shirt is ready. Your name is very nearly spelled right."],
callup:["From our nets to the {squad}. We would like to think we helped. We provided the nets."],
callup_nat:["Huge congratulations to {name} on the {nation} call-up. {His} old locker is now a shrine. It still doesn't close."],
callup_dom:["Welcome to {team}, {name}! Pre-season starts Monday. Bring a pen."],
transfer:["{team} are delighted to welcome {name}. {He} knows the way to the ground. {He}'s played here as an opponent."],
cap:["From our nets to a {nation} cap. We provided the nets. We would like that noted."],debut:["Proud day: {name} makes {his} {level} debut. We taught {him} everything. Mostly how to make tea."],
captain_stripped:["Thank you to {name} for {his} time as captain. The toss coin goes back in the drawer until the next one."],
farewell:["Thank you, {name}. Your locker will be kept exactly as it is."],
record:["WORLD RECORD for {name}! The club noticeboard has been updated."],
event_squad:["Good luck to {name} at the {comp}! We'll be watching on the big TV in the clubhouse. It isn't that big."],
career_start:["Welcome to {club0}, {name}! Nets are on Tuesdays. Tea is at 3:40."],
season_start:["Season {season} starts now. Membership fees are due. Nets are open."],injury:["Get well soon, {name}. The physio has been informed. The physio said \"oh\"."],
re_fan:["Thank you for your support! Please also support the raffle."],re_any:["Thanks for the support!"],
gem:["Lost property: one left glove, one sandwich (labelled \"MINE\"), one sense of optimism. Collect from the tea hatch."]
};

L.rv_sledger={
rv_born:["Me and {short}? Just two cricketers who don't like each other.","Played {short} again. Nice {lad}. Can't bat."],
rv_out:["Nice to see you again, {short}. Brief, but nice.","Got {him}. Again. Somebody get this {man} a new technique.","{short} out to me. I'd say unlucky, but I've seen the technique."],
rv_smashed:["{He} got lucky. I'll see {him} next time. I always see {him} next time.","Bowled well. Got hit."],
rv_got:["Out to {short}. I was setting {him} up for next time."],rv_hit:["Took {short} for a few today. Nothing personal. A bit personal."],
rv_show_won:["Well played in the final, {short}. You were the second-best player out there. After me."],
rv_show_lost:["Trophy's heavy. Thought of {short} while I lifted it."],
rv_respect:["Retiring. Thanks for the memories, {short}. Especially the ones where I got you out."],rv_faded:["Haven't bowled at {short} in ages. I miss it. I miss the wickets, mostly."],
rv_words:["{short} talks a good game. Bats a different one.","Read {short}'s press conference. Lovely words. Shame about the footwork."],
rv_dig:["Congratulations to {short}. Lovely pitch for it. Lovely bowling for it.","Well batted, {short}. They should let you face me more. Oh, wait."],
rv_gloat:["Unlucky, {short}. Happens to the best. Happens to you more.","Saw the score. Sending thoughts. Mostly about how I'd have done it."],
rv_news:["Had a decent day myself. Not that anyone's counting. {short} is counting."],rv_farewell:["{short} retires. Toughest {bloke|opponent} I ever played. Don't tell {him} I said that."],
rv_any:["Thinking of {short} today. Not in a nice way. In a cricket way."],retort:["Scoreboard.","Check the head-to-head."]
};
L.rv_showman={
rv_born:["Every great story needs a villain. {short}, you're the villain. I look better in the photos."],
rv_out:["Bowled {him}. Bowed to the crowd. The crowd bowed back.","Got {short}. Did a little spin. Nailed the spin."],
rv_smashed:["Gave the crowd a show. Mainly {his} show. Next time, mine."],rv_got:["{short} got me today. Great content. For {him}."],
rv_hit:["Hit {short} for a few. Did my celebration. {He} didn't enjoy my celebration."],
rv_show_won:["Lost the final to {short}. Applauded {him} off. Applauded myself off as well."],
rv_show_lost:["Won the final. Thank you, {short}, for being the perfect supporting actor."],
rv_respect:["Final bow. Thank you to my fans, my family, and {short}: the best opponent a showman could ask for."],
rv_faded:["Haven't seen {short} in a while. The crowds miss us. I miss the crowds."],
rv_words:["Saw {short}'s press conference. Loved it. Will be bowling at {his} helmet.","Great quote from {short}. I'm having it printed on a T-shirt. My face on the front."],
rv_dig:["Big day for {short}. Huge. Almost as big as my last big day.","Congrats to {short}! Nice to see another name in the headlines for once. Enjoy it while it lasts."],
rv_gloat:["Tough day for {short}. Sending love. And a highlights package of my last match."],
rv_news:["Another day, another headline. {short}, this one's for you. It's about me."],rv_farewell:["{short} retires. The show goes on."],
rv_any:["Not saying {short} is overrated. My agent is."],retort:["Content.","Let the people decide. The people have decided. Me."]
};
L.rv_silent={
rv_born:["\u2026","Noted. {short}."],rv_out:["Noted.","Again.","Two."],rv_smashed:["\u2026","Fine."],rv_got:["Hm.","Good ball."],rv_hit:["Fine.","Mm."],
rv_show_won:["Well played."],rv_show_lost:["OK.","Yes."],rv_respect:["Done. Thanks, {short}."],rv_faded:["Quiet."],rv_words:["No comment, also.","Heard."],
rv_dig:["Congrats.","Saw it."],rv_gloat:["Shame.","Tough."],rv_news:["Good day."],rv_farewell:["Respect."],rv_any:["Watching.","Next time."],retort:[".","Right."]
};
L.rv_veteran={
rv_born:["Young {short} has a lot to learn. I'll be teaching it. Mostly by getting {him} out."],
rv_out:["Good player, {short}. Getting {him} out is a hobby of mine now.","Got young {short} again. {He}'ll learn. I'll still be here when {he} does."],
rv_smashed:["Proper innings. I bowled badly and {he} was better."],rv_got:["Out to {short}. Good ball. I'd tell {him} so, if {he} asked."],
rv_hit:["Took a few off young {short}. Lovely bowler. Lovely to face."],
rv_show_won:["Lost the final to {short}. The {lad} has earned it. I've earned a sit-down."],
rv_show_lost:["Won the final. Told {short} {his} time will come. Probably after I've retired."],
rv_respect:["That's me done. {short}, it was a pleasure. Some of it was your batting."],rv_faded:["Not faced {short} in a while. A quiet season. My knees agree."],
rv_words:["Let the cricket do the talking. Mine is louder.","Heard what {short} said. I said worse at {his} age. Then I got good."],
rv_dig:["Well played, {short}. Reminds me of me. Before I was any good."],rv_gloat:["Tough day for {short}. We've all been there."],
rv_news:["Still got it. {short}, take notes."],rv_farewell:["{short} retires. A fine career. Not as long as mine."],
rv_any:["Saw {short} in the nets. Working hard."],retort:["Experience, {son|love}.","Been doing this since you were a baby."]
};
L.teen={
hundred:["{short} with a hundred. I told my friends I don't care about cricket anymore. I care about cricket.","Literally screamed at {short}'s hundred. Mum came in. I said it was homework."],
fifty:["Not me refreshing the score in a maths test. It was me. Fifty for {short}."],
duck:["{short} gets a duck the one day I wear the shirt to school. Thanks. Thanks a lot."],cheap:["{runs}. Cool. Fine."],
won:["Big win. Not that I'm still a fan or anything. I'm a fan."],lost:["We lost. Listening to one sad song on repeat. It's about a breakup but I'm using it for cricket."],
fivefor:["{fig}. Showed my mates. They said \"is that good\"."],
season_start:["I'm {kidAge} now. Still have the {short} poster. Moved it inside the wardrobe door."],
general:["Should be studying. Watching {short} instead. This is studying."],callup_nat:["{short} in the {nation} squad. Called it when I was 9. Nine-year-old me was a genius."],
injury:["{short} is injured and I have a mock exam. Today is cancelled."],dropped:["They dropped {short} and honestly the selectors have no taste."],
farewell:["{short}'s last match. I'm {kidAge}. I've been a fan for half my life."],
retired:["{short} retired and I'm meant to be doing coursework. Doing a tribute video instead. It's coursework now."],
re_mum:["Hi Mrs {short}. It's Alfie. I'm {kidAge} now."],re_doom:["Derek you've said this every week since I was nine."],
re_dev:["Imagine being this mean about cricket. Couldn't be me."],re_any:["Facts."],retort:["Ok, cool, whatever."],
gem:["Got picked for my school team. Batting number four. Same as {short}."]
};
L.grown={
season_start:["Alfie here, {kidAge} now. Playing for {club0} 2nds this year. Same club as {short}."],
hundred:["{short} with a hundred. Been a fan since I was 9. I'm {kidAge}."],
duck:["{short} gets a duck. I got one for {club0} 2nds on Saturday, so I know the feeling."],won:["Big win. Watched it at work behind a spreadsheet."],
lost:["Lost. I'm {kidAge}, I have a job and a pension plan, and this still ruins my weekend."],farewell:["Watching {short}'s last match. I was 9 when I first saw {him} at {club0}. I'm {kidAge}."],
retired:["{short} retires. I'm {kidAge}. I've got a job, a mortgage application and a {short} poster."],
hof:["{short} into {hof}. Told my 9-year-old self this would happen. He didn't believe me."],
general:["Reminder that I've followed {short} since I was a kid. Some people have a hobby. I have a {short}."],re_mum:["Hi Mrs {short}! It's Alfie."],
re_any:["Speaking as a fan since season 1: yes."],retort:["I've been here since I was nine. I'll be here when I'm ninety."],
gem:["Made my debut for {club0} today. Got a duck. Like {short} did once."]
};



function more(r,o){var t=L[r]||(L[r]={});for(var k in o)t[k]=(t[k]||[]).concat(o[k]);}

more('mum',{press_provocative:["{first} told the papers \"{quote}\". {He} gets that from {his} father's side. {His} father's side are all like that."],
press_confident:["{first} says {he}'ll do well. I believe {him}. I also packed {him} extra sandwiches."],
press_humble:["{first} thanked the groundsman by name. I nearly cried."],
press_deadpan:["{first} answered every question in four words. When {he} was little {he} used one word. \"No.\""],
press_silent:["No comment, {he} says. {He}'ll comment to me on Sunday. Over Sunday lunch."],
press:["{first} was on TV talking to the press. {He} looked tired. Early night, love."]});
more('kid',{press_provocative:["{short} said \"{quote}\" and my teacher said that is \"a bit much\". I said that's the point."],
press_confident:["{short} says {he}'s going to win. {He}'s going to win. I'm going to stay up."],
press_deadpan:["I tried answering my teacher like {short}. \"Yes.\" \"No.\""],
press_silent:["{short} said no comment. I'm going to say no comment to my homework."]});
more('teen',{press_provocative:["\"{quote}\" is going in my bio. Sorry, Mum."],press_deadpan:["{short}'s press conference is the funniest thing I've seen, and I've seen my dad dance."],
press_silent:["\"No comment\" is so iconic. Using it at the parents' meeting."]});
more('hype',{press_provocative:["{short} just said what we were all thinking. I was thinking about lunch, but still."],
press_humble:["Humble too. Brilliant AND humble. Leave some for the rest of us, {short}."],
press_deadpan:["Four words per answer. Efficient."],
press_silent:["No comment. {He} doesn't need to comment. The runs comment."],press:["Another masterclass. In talking. {He} can do that as well."]});
more('doom',{press_provocative:["{He} said \"{quote}\". Now the other lot will be angry. Angry teams win."],
press_confident:["Confident. That's how it starts. Then the wheels come off."],
press_humble:["Humble. {He} knows. {He} knows it's all about to go wrong."],press_deadpan:["Short answers. {He}'s given up. I know the look."],
press_silent:["No comment. That's a bad sign. Everything is a bad sign."],press:["{He} talked to the press. It never helps."]});
more('goblin',{press_provocative:["Provocative quotes this season: I have a column for them. It's filling up. The column is thrilled."],
press_confident:["Confident quotes against runs in the next match: a correlation of 0.4. I'll be checking. I'm always checking."],
press_humble:["Words per answer: lots. Credit given to others: 94 per cent. Credit given to {himself}: 6 per cent."],
press_deadpan:["Words per answer at today's press conference: 4.2. A career low. Possibly a world record.","Shortest answer today: \"Yes.\" Longest: \"It was fine, yes.\" The distribution is a spike."],
press_silent:["Words said at today's press conference: two. \"No\" and \"comment\". I have them in a cell each."],
press:["Press conferences this season: all transcribed. I don't know why. I can't stop."]});
more('cordon',{press_provocative:["Bold words. Bolder if the runs follow."],press_confident:["Backing {himself}. Good. The best ones do."],
press_deadpan:["Dry as a bone, {short}. The press don't know what to do with {him}. Neither do I."],
press_silent:["Silence. Sometimes the best answer. Sometimes the only answer."],
press_humble:["Says the right things, does the right things. Annoying, frankly, for those of us in the media."]});
more('harold',{press_provocative:["\"{quote}\". I couldn't have said it better. I'd have said it louder."],
press_confident:["\"{quote}\"? Fine. I'll hold {him} to it."],
press_silent:["No comment? NO COMMENT? I comment on everything!"],press_humble:["Humble? Nobody's that humble. What's {he} hiding?"]});
more('oldpro',{press_confident:["Confident. In my day we were confident too. Then we batted."],press_deadpan:["Says nothing and means nothing. A proper cricketer."],
press:["Press conference. In my day the press conference was a man with a notepad in the car park."]});
more('prof',{press_confident:["Confident words. My prediction: {he}'ll be proved right. My predictions: rarely right."],
press_deadpan:["My analysis of {short}'s answer \"{quote}\": layered. Complex. Possibly about the weather."],
press_silent:["No comment. I predicted this. I predicted {he} would say something."],
press_provocative:["I predicted {short} would say something like that."]});
more('dev',{press_confident:["\"{quote}\". We'll see. We'll see on the scorecard."],press_humble:["Humble. Suspiciously humble."],
press_deadpan:["Asked about the match, {short} said \"it was a match\". Hard to argue."],press:["{short} talks to the press. The press nods."]});
more('fan',{press_provocative:["\"{quote}\". I've had it printed on a T-shirt. Front and back."],
press_confident:["{He} believes it. I believe it. My neighbour doesn't believe it."],
press_humble:["Thanked the tea lady by name. The tea lady has framed it."],press_deadpan:["\"{quote}\" is my new answer to everything. My boss asked about the report. \"{quote}.\""],
press_silent:["No comment. Mysterious. I like a mystery."],
press:["Press conference over. {short} got through it.","Love a {short} press conference. Better than the cricket some days."]});
more('post',{press_confident:["\"{quote}\": {short} makes {his} intentions clear"],press_humble:["\"Just doing my job\": modest {short} shrugs off the praise"],
press_deadpan:["\"Fine\": {short}'s press conference in full"],press_silent:["{short} stonewalls the press"],press_provocative:["WAR OF WORDS: {short} fires a warning"],
press_headline:["TODAY'S BACK PAGE: {headline}","IN THE PAPERS: {headline}","{headline} (full story, page 64)"]});
more('gravy',{press_provocative:["Wilf's Gravy doesn't endorse \"{quote}\". Wilf's Gravy endorses gravy."],press_confident:["Confidence is like gravy. Best when it is thick."],
press_humble:["{short} thanked everyone. {He} didn't thank gravy. We understand."],
press_deadpan:["Asked about {short}'s press conference, Wilf's Gravy said: \"Gravy.\" We're learning."],
press_silent:["Wilf's Gravy also declines to comment. In solidarity. And on legal advice."]});
more('bot',{press_provocative:["AUTOMATED: QUOTE DETECTED: \"{quote}\". SPICINESS: HIGH. THIS BOT HAS ADDED MILK."],press_confident:["AUTOMATED: CONFIDENCE LEVEL HIGH. EVIDENCE: PENDING."],
press_humble:["AUTOMATED: HUMILITY DETECTED. THIS BOT IS ALSO HUMBLE. THIS BOT IS JUST A BOT."],
press_deadpan:["AUTOMATED TRANSCRIPT: \"{quote}\". END OF TRANSCRIPT. THIS BOT HAS NEVER RELATED TO A HUMAN MORE."],
press_silent:["AUTOMATED TRANSCRIPT: \"NO COMMENT.\" WORD COUNT: 2. THIS BOT HAS ALREADY POSTED MORE WORDS THAN THAT ABOUT IT."],
press:["AUTOMATED: PRESS CONFERENCE CONCLUDED. QUESTIONS: SEVERAL. ANSWERS: ALSO SEVERAL."]});
more('superfan',{press_provocative:["The Society has voted to adopt \"{quote}\" as its motto. The previous motto was \"Is it lunch yet\"."],
press_confident:["Confidence noted. The Society is also confident. It's in the constitution."],
press_humble:["The Society notes the humility. The Society will be humble about it. Very loudly."],
press_deadpan:["The Society has set \"{quote}\" to music. It's a short song."],press_silent:["The Society respects the silence. The Society will now sing about the silence."]});
more('mate',{press_provocative:["{short} said \"{quote}\" in the press room. We have all agreed to stand behind {him}. Quite far behind {him}."],
press_confident:["{short} in the press room: confident. {short} in the dressing room: asking where {his} left glove is."],
press_deadpan:["{short}'s press conference lasted three minutes. Two of them were the microphone being adjusted."]});
more('lunch',{press_provocative:["{short} said a spicy thing in the press conference. Lunch was also spicy."],
press_humble:["{short} thanked the kitchen staff. Finally. The lunches have been carrying this team."],
press_deadpan:["{short} kept {his} answers short because lunch was ready. We all respect it."]});
more('pies',{press_provocative:["{short} has stirred it up. Pie sales are up. Controversy is hungry work."],press_confident:["{short} says big things are coming. So is a new pie. Mine is a certainty."]});

L.head={
debut:["Congratulations to {name} on a first XI debut against {opp}. Assembly will be a little longer tomorrow. I apologise in advance.",
"{first} made the first XI today. I've asked the caretaker to find a blazer badge. The caretaker says there's one."],
fifty:["{runs} for {first} against {opp}. A fine innings. Homework is still due on Thursday.","A half-century from {first} today. I watched from my office window. The window has never been more useful."],
first50:["A first fifty for {first} against {opp}. I mentioned it in assembly. I also mentioned the litter."],
hundred:["A HUNDRED for {name} against {opp}. Well batted, that {lad}.","{runs} for {first}. I've written to the parents. All of them."],
first100:["{name}'s first hundred: {runs} against {opp}. The old bell has been rung."],
big:["{runs}. I've checked the honours board and there's room."],
duck:["A duck for {first} today. It happens to the best of us. Chin up."],
golden:["First ball. I've been there. The walk back is the longest walk in school."],
threefor:["{fig} for {first} against {opp}. Well bowled. The nets will be repaired this week, the school office assures me."],
fivefor:["FIVE WICKETS for {first}: {fig} against {opp}. The figures will be read out in assembly."],
first5:["A first five-wicket haul for {name}: {fig} against {opp}. Tea and a biscuit in my study."],
firstwkt:["A first wicket for the first XI, {first}. The ball is being kept in the trophy cabinet. It'll need a label."],
potm:["Player of the Match against {opp}: {first}. A book token is on its way. A good book."],
firstpotm:["A first Player of the Match for {name}. The book token is on my desk. Come and collect it."],
won_close:["{team} win {margin}. A very close finish. I watched the last over through my fingers."],
won_big:["{team} win {margin}. A fine all-round display. Spirit of cricket, good manners and the tea was excellent."],
lost_big:["We lost {margin} to {opp}. Disappointing. Extra nets on Thursday."],
lost_close:["Beaten {margin}. So close. A credit to the school, every one of them."],
drawn:["A draw in the Big Match after three days and two declarations. A credit to the school."],
semi_won:["Into the final! I've cancelled double maths on Friday. I'll deny this if asked."],
semi_lost:["Out in the semi-final. Heads up. A fine season."],
final_won:["{team} are champions. The trophy is in the front hall, next to the photograph of the school dog. Both are very happy."],
final_lost:["Runners-up. Proud of every one of them. The runners-up medals are in my drawer."],
catch:["A good catch from {first}. Safe hands. Like the school's finances, according to the school accountant."],
drop:["A dropped catch. We have all done it. I once dropped the school trophy at prize day."]
};
L.mag={
debut:["FIRST XI: {name} debuts against {opp}. Full report page 4, after the canteen menu and a reminder about the uniform."],
fifty:["FIRST XI: {first} {runs} v {opp}. A fine innings. Also this week: the chess club are looking for a new board."],
first50:["FIRST XI: a maiden fifty for {first}, {runs} v {opp}. Photograph on page four."],
hundred:["FRONT PAGE: {name} {runs} v {opp}. Year 7 have started practising the celebration in the corridor. Please walk in the corridor."],
first100:["FRONT PAGE: A FIRST HUNDRED. {name}, {runs} v {opp}. Please stop asking the caretaker to repeat the story."],
duck:["FIRST XI: out for nought v {opp}. The newsletter would like to remind readers that cricket is a game of many days."],
threefor:["FIRST XI: {first} takes {fig} v {opp}. Well bowled. The ball has been returned to the PE office."],
fivefor:["FRONT PAGE: {first} {fig} v {opp}. Five wickets! The art department is making a banner."],
first5:["FRONT PAGE: a first five-for, {first} {fig} v {opp}. The headmaster read it out twice."],
potm:["FIRST XI: Player of the Match, {first}. The prize is a book token. The book will be reviewed in the next issue."],
won:["RESULT: {team} beat {opp} {margin}. Tea was provided by the Parents' Association. The scones were the talk of the boundary."],
won_close:["RESULT: {team} win a thriller {margin}. Three parents fainted."],
lost:["RESULT: {team} lost to {opp} {margin}. The newsletter notes the fielding was enthusiastic, the tea excellent."],
lost_big:["RESULT: a heavy defeat to {opp}. The team bus was quiet. The driver put the radio on."],
drawn:["THE BIG MATCH: drawn after three days. Two scorers, one rain delay and a great deal of cake."],
final_won:["SPECIAL EDITION: {team} ARE CHAMPIONS. The newsletter has printed extra copies. Please take one."],
final_lost:["FINAL: runners-up. A season to remember. The newsletter would like to thank the scorers, the tea volunteers and the man who fixes the roller."],
semi_won:["SEMI-FINAL: through to the final! The school song is being practised in the corridors. It isn't going well."]
};
L.oldboys={

callup_dom:["{OLD BOYS'|OLD GIRLS'} NEWS: {name}, of {school}, has been called up by {team}. The first XI cap is on display in the front hall.",
"{OLD BOYS'|OLD GIRLS'} NEWS: a call-up for {name}. The {school} nets are being repainted in celebration. They needed it anyway."],
signed_fr:["{OLD BOYS'|OLD GIRLS'} NEWS: {name} has signed for {team}. The {school} Year 9s have asked for autographs."],
cap:["{OLD BOYS'|OLD GIRLS'} NEWS: an international cap for {name}, the {school} {old boy|old girl}. The headmaster has cancelled the afternoon. Not all of it."],
first100:["{OLD BOYS'|OLD GIRLS'} NEWS: a hundred for {name}. {school} would like it known that the cover drive was taught in the bottom nets."],
retired:["{OLD BOYS'|OLD GIRLS'} NEWS: {name} retires. {school} has kept the first XI cap. It's still slightly too big."]
};
more('reg',{press_provocative:["Strong words from {short}. I said something like that to my roller once. We don't speak now."],press_humble:["{short} thanked the ground staff. Doesn't happen often."]});
more('larry',{press_provocative:["Say that on the pitch, {son|love}."],press_confident:["Big words. We'll see if the runs follow."]});
more('hist',{press_provocative:["On this day, the most provocative quote in cricket history: \"{quote}\". Until tomorrow, probably."]});

more('fan',{fifty:["{runs} for {short}. I've stopped pretending to be busy. I was never busy.","Fifty! The dog and I did a little lap of the kitchen table. The dog did two."],
start:["{runs} from {short}. Not {his} biggest day. Not {his} smallest.","Got a start, {short}. Starts are lovely. Finishes are lovelier."],
cheap:["{runs}. Brief but elegant. Like a sneeze.","{short} out for {runs}. I had just found the remote."],
golden:["Out first ball. Very decisive of {him}. I respect a decisive {man}."],not_out:["{runs} not out. {He} stayed till the end. Like a good guest."],
big:["{short} has batted longer than my last relationship. And looked happier doing it."],bad_shot:["Out {how}. I've decided not to have seen that. My eyes were closed."],
run_out:["Run out. Everyone pointed at everyone."],blitz:["{runs} off {balls}! I've had to open a window."],crawl:["{runs} off {balls}. Patience is a virtue. So is getting on with it."],
sixes:["{sixes} sixes. I've started a fund for the neighbouring gardens."]});
more('mum',{fifty:["Fifty for {first}. I've bought a cake. It's a fifty cake."],
start:["{runs} for {first} today. A good start, the commentator said. I said it was a good middle as well."],
cheap:["{first} only got {runs} today. Never mind. {He}'s still my favourite {son|daughter}."],
golden:["First ball. {first}, love. I saw it."],not_out:["{first} was still there at the end. Like when {he} was little and wouldn't leave the park."],
blitz:["{first} scored very fast today. Slow down, love. You'll hurt yourself."]});
more('hype',{fifty:["{runs}. I've booked the open-top bus."],
start:["{runs} runs of pure promise. The hundred is coming. It's just running late."],not_out:["Not out. Can't get {him} out. Physics can't get {him} out."],
run_out:["Run out because {he} was too fast for {his} partner. Too fast for the game. Too fast for us."],crawl:["{runs} off {balls}. Patience."],
golden:["Golden duck. GOLDEN. Even {his} ducks are gold."],big:["{runs}. Before today, people were just hitting a ball."]});
more('doom',{fifty:["{runs}. Better than nothing. Not much better."],golden:["First ball. I said this in season one. I say it every season."],
not_out:["Not out. That just means the getting out is still to come. {He}'ll get there."],sixes:["{sixes} sixes. All those balls, gone."]});
more('goblin',{start:["{runs} ({balls}b) for {short}. {His} scores ending in that digit average higher than the rest. I'm not saying it means something."],
not_out:["{runs}* for {short}. Not-outs this season: I have them. They're making {his} average look very smart."],
run_out:["Run out for {runs}. Run-outs this career: a number I won't be saying out loud."],
blitz:["{short}: {runs} off {balls}, strike rate {sr}. My spreadsheet asked me to slow down."],
crawl:["{short}: {runs} off {balls}. Strike rate {sr}. I've checked if the scoreboard was stuck."],
sixes:["{sixes} sixes from {short}. Distance travelled by the ball today: I've estimated it. About a small town."],
bad_shot:["{short} out {how} for {runs}. Shot selection score: I don't have a column for it. I've made one."]});
more('cordon',{not_out:["Unbeaten {runs}. Knew where {his} off stump was, and where the finish line was. That's the job."],
blitz:["{runs} off {balls}. Clean striking."],sixes:["{sixes} sixes. Hit through the line, didn't try to murder it. The ball died anyway."],
golden:["First ball. A good ball, to be fair. You won't see a better one this summer."]});
more('harold',{start:["{runs}. Gets in, gets out. Every single time."],not_out:["Not out. Hid at the other end and took the easy runs."],
bad_shot:["That shot. THAT SHOT. I've shouted at my TV."],run_out:["Run out. Both of them should be fined. The umpire should be fined."],
blitz:["{runs} off {balls}. Slogging."],golden:["Golden duck. Pack your bags."]});
more('oldpro',{start:["{runs}. In my day you got to twenty and then you thought about your mortgage. Then you were out."],
blitz:["{runs} off {balls}. In my day that would have taken a week. And a stern word from the captain."],golden:["First ball. In my day that was called \"a learning experience\". We learned a lot."]});
more('dev',{start:["{runs}. Average. Like {his} average.","{runs} from {short}. The bowlers will be telling their friends about it. The fun bits."],not_out:["Not out. Very good at not getting out. Less good at scoring."],
sixes:["{sixes} sixes on a road. Let's see that on a green top."]});
more('kid',{not_out:["{short} did NOT get out. I'm going to not get out tomorrow. Unless it's my sister bowling."],sixes:["{sixes} SIXES. I hit one six in the garden. Into the neighbour's garden."]});
more('teen',{start:["{runs}. Mid. Not mid."],not_out:["Not out. Unbothered."]});
more('larry',{start:["{runs}. Could be worse. Usually is."],fifty:["A fifty. Alright."]});
more('bot',{blitz:["AUTOMATED UPDATE: {short} {runs} ({balls}b). STRIKE RATE {sr}. THIS BOT'S FANS ARE NOW AT MAXIMUM SPEED."],
run_out:["AUTOMATED UPDATE: {short} RUN OUT FOR {runs}. MIX-UP PROBABILITY: 100%. BLAME: UNASSIGNED."],bad_shot:["AUTOMATED UPDATE: {short} {runs}, {how}. SHOT RATING: PROCESSING. PROCESSING."]});
more('mate',{start:["{short} {runs}. Came in, looked brilliant, got out, made a sandwich. Classic {short}."],not_out:["{short} saw us home. {He}'s now told us about it four times."],
golden:["{short} out first ball. {He}'s gone very quiet. We've hidden {his} bat for {his} own safety."]});
more('carol',{not_out:["Not out and at least four cover drives. I forgot to drink my tea."]});

more('fan',{threefor:["{wkts} wickets! I did a little bowling action in the queue at the post office.","{nw} for {short}. {He} makes it look easy.",
"{fig}. {nw} batters, {nw} long walks. Lovely to see."],
fivefor:["{fig}! I've had to sit on the stairs.","{nw} wickets. {NW}. The batters were queueing up."],
tidy:["Tight as a drum from {short}. Economy {econ}. I don't know what that means but it sounds tidy."],maiden:["A maiden! Nothing happened and I've never been more excited."],
wicketless:["No wickets, but {overs} overs of pure effort. That deserves a wicket of its own."],hammered:["{short} had a bad day. We all have them. I once locked myself out in my dressing gown."],
hattrick:["THREE IN THREE. I've had to lie on the floor."]});
more('mum',{threefor:["{nw} wickets for {first}. Lovely. I hope {he} said sorry to them."],
wicketless:["No wickets for {first} today. {He} bowled very nicely, though. {He} always bowls very nicely."],
hammered:["The batters hit {first}'s bowling a lot today. I've decided not to watch the highlights. I've watched the highlights."]});
more('hype',{threefor:["{fig}. {nw} wickets. In my book that's a five-for.","{nw}-for. Best spell of the decade. The decade is young."],
hammered:["{runsc} off {overs}. {He} was just letting them have some fun."],wicketless:["No wickets. They were scared to get out to {him}."]});
more('doom',{threefor:["{nw} wickets. The other {nwRest} were too good for {him}. That's how I see it."],tidy:["Economy {econ}. Tidy. Tidy is what you say before it all falls apart."],
hattrick:["A hat-trick. Lovely. That's {his} luck used up."]});
more('goblin',{threefor:["{fig} for {short}. {His} third-wicket balls are usually short and wide. I have a heat map.","{nw} wickets: {fig}. Wickets per match this season: up. I've drawn a little arrow."],
wicketless:["{short}: {overs} overs, 0 for {runsc}. A wicketless spell. I've logged it in a sheet called \"character building\"."],
tenfor:["Ten wickets in the match for {short}. I've had to merge two cells. I never merge cells."]});
more('cordon',{wicketless:["No luck for {short} today. Beat the bat a dozen times. Some days the edge just doesn't come."],maiden:["A maiden in a {format}. That's bowling with your brain. Rare, these days."],
hattrick:["A hat-trick for {short}. Three balls, three plans, three walks. You can't coach that."],tenfor:["Ten in the match. Proper stamina, proper skill. {He}'ll be stiff tomorrow."]});
more('harold',{threefor:["{fig}. {nw} wickets against THOSE batters? I've seen tougher line-ups at a bus stop."],tidy:["Economy {econ}. Boring. Effective."],
wicketless:["Wicketless. Bowled like {he} was waiting for a bus."],hattrick:["A hat-trick. Fine."]});
more('dev',{threefor:["{nw} wickets. Bowl enough balls and some of them will be good. Even by accident."],wicketless:["No wickets. The batters thank you, {short}."],tidy:["Economy {econ}. Hard to score off a {man} who never gives you anything to hit."]});
more('oldpro',{threefor:["{nw} wickets. In my day you got {nw} wickets and they made you bowl the next eighteen overs as a thank you."],
tidy:["Tidy. In my day every bowler was tidy. You had to be."],hattrick:["Hat-trick. In my day they gave you a hat. A real one."]});
more('kid',{tidy:["{short} bowled really well and nobody could hit it. I bowled at my dad and he hit it into the pond."],hammered:["They hit {short}'s bowling a lot. I'm not watching the rest. I'm watching the rest."]});
more('teen',{threefor:["{fig}. Elite. {He}'s literally {him}."],hattrick:["HAT-TRICK. Screamed so loud the dog left the room. The dog hasn't come back."]});
more('mate',{threefor:["{short} with {wkts} today. I took the catch for one of them. I'd like that noted."],
hammered:["Tough day for {short} with the ball. We have all been there. {He}'s been there today."],tidy:["{short} bowled {overs} for {runsc}. I'd rather face a wall. The wall is easier to score off."]});
more('bot',{tidy:["AUTOMATED UPDATE: {short} {overs}-{runsc}. ECONOMY {econ}. RUNS ALLOWED: FEW."],wicketless:["AUTOMATED UPDATE: {short} {overs} OVERS, 0 WICKETS. EFFORT: DETECTED. REWARD: NOT DETECTED."]});
more('pies',{tidy:["Tidy spell from {short}. Pie sales steady. People relax when the bowling is tidy."],wicketless:["No wickets for {short}. Sold {pies} pies, though."]});
more('superfan',{threefor:["{nw} wickets. The Society's bell has been rung {nw} times. The neighbours have asked about the bell."]});

more('fan',{catch:["Caught! I've watched it back. {He} was looking at the ball the whole time.","{short} took a catch and I spilled my tea. One of us was holding on to things."],
catches:["{catches} catches. If you hit it in the air near {short}, that's your own fault now."],drop:["Dropped. We go again."]});
more('mum',{catches:["{first} caught {catches} today! {He} never caught anything at school. Except a cold."],drop:["{first} dropped a catch. I dropped a plate watching it. We're both fine."]});
more('hype',{catches:["{catches} catches. Safest hands in the game."],catch:["That catch. Frame it. Frame the air it went through."]});
more('doom',{catch:["Caught one. {He}'ll drop the next. It's the law of catches."],catches:["{catches} catches. {He}'s used up all {his} catches. There are only so many in a career."]});
more('goblin',{catch:["Catch taken by {short}. Catches per chance this season: up."]});
more('harold',{drop:["Dropped it. A sitter."],catch:["Took a catch. Well done, but that's literally the job."]});
more('oldpro',{catch:["Caught. In my day we caught everything."]});
more('kid',{catches:["{short} caught {catches} people out!!! I caught 0 people out. I caught a frog."]});
more('mate',{catches:["{short} caught everything today. Hands like glue."],drop:["{short} dropped one. We haven't mentioned it. We've mentioned it."]});
more('bot',{catches:["AUTOMATED UPDATE: {short} CATCHES: {catches}. HANDS: OPERATIONAL. THIS BOT IS JEALOUS OF HANDS."]});
more('reg',{catch:["Lovely catch from {short}. Didn't damage the outfield. That's all I ask."],drop:["Dropped catch. Ball went straight into my lovely outfield. At least the grass caught it."]});

more('fan',{runout_field:["{short} ran one out. Picked it up, threw it, gone. I was still putting my tea down.","Run out by {short}. The batter wanted a run. {short} wanted the wicket more."],
direct_hit:["DIRECT HIT. {short} had one stump to aim at and used it."],
dive_made:["{short} dived for the line and made it. My heart wasn't consulted.","In by a whisker. {short} is fine. I need a sit down."]});
more('mum',{runout_field:["{first} ran someone out today. {He} was always quick to tidy up. Not {his} room."],
direct_hit:["{first} hit the stumps from miles away! {He} once hit our greenhouse from the same distance. We don't talk about the greenhouse."],
dive_made:["{first} dived full length in {his} whites. I've seen the replay. I've also seen the washing."]});
more('hype',{runout_field:["{short} with the run-out. What an arm."],
direct_hit:["Direct hit. Best arm in the world."]});
more('doom',{direct_hit:["Direct hit. That's {his} luck used up for the season. Possibly the decade."],
dive_made:["Made {his} ground with a dive. {He} won't be so lucky next time. There's always a next time."]});
more('goblin',{runout_field:["Run out involving {short}. Good arm."],
direct_hit:["Direct hit by {short}. Direct hits this season: more than none. An increase of infinity per cent."],
dive_made:["{short} made {his} ground diving. Margin: small. Grass stains: significant."]});
more('harold',{runout_field:["Ran one out. Fine. The batter did most of the work, if we're honest."],
direct_hit:["Direct hit. Lovely. Now do it every ball."],
dive_made:["Had to DIVE to make {his} ground. Run properly and you never need to dive. I said this in 1998."]});
more('bot',{runout_field:["AUTOMATED UPDATE: RUN OUT EFFECTED BY {short}. RUNNING BETWEEN THE WICKETS: NOT RECOMMENDED."],
direct_hit:["AUTOMATED UPDATE: DIRECT HIT BY {short}. STUMPS: DISASSEMBLED. BATTER: ELSEWHERE."],
dive_made:["AUTOMATED UPDATE: {short} SAFE. DIVE DETECTED. DIGNITY: PARTIAL."]});
more('reg',{direct_hit:["Direct hit from {short}. I'll be putting the stumps back in myself."],
dive_made:["{short} dived in at my crease. Took a fair bit of my crease with {him}. I'll be out with the roller tonight."]});
more('kid',{direct_hit:["{short} hit the stumps!!! I tried it at home with the bin. Missed."],
dive_made:["{short} did a dive and {he} was IN!!! I did a dive on the carpet."]});
more('mate',{runout_field:["{short} ran their man out, then acted like it was nothing. It was something. We've told {him} it was something."],
dive_made:["{short} dived to make it and came back wearing half the outfield. Lunch is delayed while {he}'s hosed down."]});
more('oldpro',{direct_hit:["Direct hit. In my day we hit the stumps every time. Or so I tell people."]});
more('cordon',{runout_field:["Good work from {short}. Low, flat, at the stumps."],
direct_hit:["A proper direct hit from {short}. Side-on, one stump, no time to think. You can't coach that."]});
more('pies',{dive_made:["{short} dived for {his} ground. Three pie sales lost to people diving for cover from the dive."]});



more('fan',{spell_two:["Two in the over. {short} stays on."],
spell_more:["{short} was meant to bowl a few. {He} kept taking wickets. They kept giving {him} the ball."],
spell_turn:["The others went round the park. The captain turned to {short}."],
spell_off:["{short} had one of those overs. The captain had a quiet word. The word was thanks."]});
more('mum',{spell_two:["{first} took two in one over and they let {him} carry on. Quite right. {He} hates being stopped halfway through things."],
spell_more:["{first} was only meant to bowl a little bit today. {He} bowled a lot. {He}'s never once stopped when asked."],
spell_turn:["Everyone else was having a bad day, so they asked {first} to bowl more. {He}'s always been the sensible one."],
spell_off:["{first} was taken off after one over. I'm sure the captain had his reasons. I'd like to hear them."]});
more('doom',{spell_two:["Two in the over and {he} stays on. That's how it starts. Then the next one goes for twenty."],
spell_turn:["Everyone else got smashed, so they turned to {short}. That isn't a compliment. That's a last resort."],
spell_off:["{short} went for plenty and came off. I saw it coming. I see most things coming."]});
more('goblin',{spell_two:["Two wickets in one over from {short}. The captain didn't even look round. Neither did I."],
spell_more:["Overs planned for {short}: some. Overs bowled: more than some. The difference: {his} bowling."],
spell_turn:["Economy of the other bowlers: alarming. Economy of {short}: not alarming. The captain read the same numbers I did."],
spell_off:["{short}'s expensive over: one. Overs after it: fewer. The captain is also capable of maths."]});
more('harold',{spell_two:["Two in the over. Kept on."],
spell_more:["Another over for {short} because {he} bowled well. Picking on merit. I've waited forty years for this."],
spell_turn:["When it all goes wrong, you go to the one who isn't going wrong. {short}. I've been saying this about life for years."],
spell_off:["Taken off after one expensive over. In my day you got two."]});
more('bot',{spell_two:["AUTOMATED UPDATE: TWO WICKETS IN THE OVER. {short} REMAINS ON. CAPTAIN: FUNCTIONING."],
spell_more:["AUTOMATED UPDATE: {short} OVERS: ABOVE PLAN. REASON: GOOD. NO ACTION REQUIRED."],
spell_turn:["AUTOMATED UPDATE: OTHER BOWLERS: EXPENSIVE. CAPTAIN HAS SELECTED {short}. LOGIC: SOUND."],
spell_off:["AUTOMATED UPDATE: {short} REMOVED FROM THE ATTACK. RUNS CONCEDED: EXCESSIVE. MORALE: CHECKING."]});
more('cordon',{spell_two:["Two in the over and {short} kept the ball. That's captaincy. Some days it's that simple."],
spell_more:["Bowl well and you bowl more. {short} bowled well. {short} bowled more."],
spell_turn:["Everyone else was going at ten an over. The captain threw it to {short}. Obvious, but you would be amazed."],
spell_off:["One bad over and the captain took {short} off. Harsh, maybe. {He}'ll bowl again."]});
more('oldpro',{spell_more:["They gave {short} another over because {he} earned it. In my day you earned it by being the captain's cousin."],
spell_off:["Taken off after one over. In my day the captain didn't notice for three."]});
more('kid',{spell_two:["{short} got TWO in ONE over and they let {him} keep going!!! I got two in one over once. Against my sister."],
spell_more:["{short} bowled EXTRA overs because {he} was good!!! I asked for extra dessert because I was good. Different rules apparently."]});
more('mate',{spell_off:["{short} got taken off and spent the rest of the innings at fine leg pretending {he} wanted to be there."],
spell_turn:["Captain turned to {short} when it was all going wrong. {short} hasn't stopped mentioning it. It's been an hour."]});

more('fan',{won:["We won! I've made a celebratory sandwich.","Win! Texted my sister. She replied \"who\".",
"Another win. I've stopped saying \"we\". No, I haven't."],
won_big:["Won {margin}. I almost feel bad. I don't.","That was a battering. A polite battering."],
won_close:["{margin}! I've had to put my head between my knees. I've stayed there."],
lost:["Lost. Quiet night in for me.","We lost. I'm going to be very brave about it. Tomorrow.","Beaten by {opp}. Never mind. I mind."],
lost_big:["Beaten {margin}. I've taken the batteries out of the remote so I can't watch the highlights."],
lost_close:["Lost {margin}. I'd like the last over back, please. I'll return it in good condition."],
tied:["A tie! I don't know who to be cross with. I'm cross with the scoreboard."],drawn:["Drawn. I'm calling it a moral victory. Morally, we won."],
rain:["Rain stopped play. Rain stopped me. I'm back in bed."],final_won:["CHAMPIONS. I can't feel my face. I think I've been smiling for three hours."],
final_lost:["Lost the final. Proud of them."],semi_won:["We're in the final! I've cleared my diary. I didn't have a diary."],
semi_lost:["Out at the semi. I'm taking down the bunting."],wc:["Watching {short} at the {comp}. My heart is in my mouth. My dinner is on my lap."],
cap_won:["Captain {short} leads them to a win! {He}'s the captain now. I've told everyone. They know."],cap_lost:["Lost with {short} as skipper. Captaincy is lonely. I'll keep {him} company."]});
more('mum',{won_big:["Very big win today. I hope {first} was nice to the other team afterwards. {He} was."],
lost_close:["They lost by a tiny bit. I've told {first} it doesn't matter. It matters."],
won:["Another win! {first} sounded happy on the phone. Then {he} asked for money."],semi_won:["{first} is in a FINAL. I've bought a new hat. It's a hat for finals."],
semi_lost:["They lost the semi-final. {first} is very sad. I'm making {his} favourite."],cap_won:["{first} was the captain and they WON. {He} used to boss {his} cousins about in the garden."],
cap_lost:["{first} was captain today and they lost. It isn't {his} fault."]});
more('hype',{won_close:["Won {margin}. {He} planned it to be close. For the drama."],lost_close:["Lost {margin}. Morally, a win. Spiritually, a big win."],
lost_big:["Lost {margin}. A temporary setback on the road to everything."],tied:["A tie. Nobody beat us. That's basically a win."],
semi_won:["Into the final. I've already written the victory speech. For {short}."],wc:["{short} at the {comp}. The rest of the world is about to find out."],
cap_won:["Captain {short} wins it. Next stop: captain of everything. Captain of the year."]});
more('doom',{won_big:["Won big. It never lasts. Big wins are just losses that haven't happened yet."],won_close:["Won {margin}. Should have lost. Will lose next time."],
semi_won:["Into the final. Where it'll all go wrong, in front of everyone."],semi_lost:["Out in the semi. I said so. I say so every time."],
wc:["{short} at the {comp}. More people to watch it go wrong."],cap_lost:["Lost as captain. The armband is cursed. All armbands are cursed."]});
more('goblin',{won_close:["Won {margin}. Margin of victory: small. My heart rate: large."],lost_big:["Lost {margin}. A heavy defeat. I've filed it under \"we don't talk about it\"."],
drawn:["A draw. Matches drawn this career: I have the number. The number is fine."],rain:["Rain. Overs lost: many. Runs I'd have logged: unknowable."],
final_won:["{team} win the {comp}. I've updated the roll of honour."],
cap_won:["Win as captain for {short}. Captaincy win percentage: rising. I have a separate sheet for captaincy."]});
more('cordon',{won:["Professional win. Nothing flashy. They did the basics better than {opp} for longer."],lost:["Beaten by the better side on the day. Back to the nets, back to basics."],
tied:["A tie. Cricket's way of saying \"I can't decide either\"."],drawn:["A good, hard draw. Not everyone likes them. I do."],
semi_won:["Into the final. Composed when it counted."],cap_won:["Good captaincy from {short} today. Changed the bowling at the right time. Kept the field honest."]});
more('harold',{won_close:["Won {margin}. Shocking. They nearly threw it away."],lost_close:["Lost {margin}. Had it in the bag. Then lost the bag."],
lost_big:["Lost {margin}. Embarrassing."],semi_lost:["Out in the semi. Choked. Had the game in their hands and let it go."],
cap_lost:["Captain {short} loses. I said the captaincy would ruin {him}. It took one match."]});
more('oldpro',{won_big:["Won big. In my day we didn't rub it in. We rubbed it in quietly."],tied:["A tie. In my day we'd have played on."],rain:["Rain. In my day we played in the rain. And the snow."]});
more('dev',{won_close:["Won {margin}. Not because of {short}. Despite {short}."],lost_close:["Lost {margin}. Nearly. The story of {short}'s career."],drawn:["Five days and a draw. Thrilling. Cancel the rest of sport."],
tied:["A tie. About right for this lot."],cap_lost:["Captain {short} loses. The toss went well, though."]});
more('larry',{won_big:["Big win. They'll be insufferable now."],lost_close:["Lost by that much. Course we did."],drawn:["A draw. Five days. Back where we started."],rain:["Rain. Course it rained."]});
more('kid',{won_big:["WE WON BY LOADS. I've done a lap of the garden. The dog did two laps."],won_close:["We won but it was SO close I hid behind the sofa. Then I came out. Then I went back."],
lost_big:["We lost by a lot. I'm not talking about it. I'm drawing instead."],tied:["It was a TIE. I didn't know that could happen."],rain:["Rain. Mum says we can play cards instead. Cards isn't cricket."]});
more('teen',{won_close:["Won {margin}. My heart rate isn't okay. Nothing is okay."],lost_big:["We got absolutely cooked."],final_won:["CHAMPIONS. I'm crying in the library. Nobody look at me."]});
more('mate',{won_big:["Easy win. Changing room was all smiles. Even the physio smiled."],won_close:["Won {margin}. Didn't breathe for the last hour."],
lost_big:["Heavy one. The coach gave a speech. It was mostly silence."],drawn:["Drawn. Five days of fielding. My legs are filing a complaint."],
semi_won:["Into the final! {short} has started a team chant. It's one word."],cap_won:["Skipper {short} gets the win. {He} did a little fist pump."]});
more('club',{won_close:["Result: {team} beat {opp} {margin}. Members are advised that the defibrillator is in the hall, as ever."],lost_big:["Result: {team} lose to {opp} {margin}. We go again. Nets are at six."],
semi_won:["INTO THE FINAL. Members wishing to travel: the minibus has fourteen seats and a smell."],final_lost:["Runners-up. Proud of every one of them. The tea urn is on."]});
more('post',{won_big:["CRUISE CONTROL: {team} sweep {opp} aside","{team} hammer {opp} {margin}"],lost_close:["SO NEAR: {team} lose to {opp} {margin}"],drawn:["STALEMATE: {team} and {opp} share the spoils"],
semi_won:["FINAL BOUND: {team} beat {opp}"],semi_lost:["SEMI SORROW: {team} out"],wc:["{short} on the big stage at the {comp}"]});
more('bot',{won_big:["AUTOMATED RESULT: {team} BEAT {opp} {margin}. MARGIN: LARGE. OPPOSITION: LARGELY QUIET."],lost_big:["AUTOMATED RESULT: {team} LOSE {margin}. THIS BOT IS PROGRAMMED TO SAY \"CHIN UP\". CHIN UP."],
won_close:["AUTOMATED RESULT: {team} WIN {margin}. HEART RATES ACROSS THE NATION: ELEVATED. THIS BOT HAS NO HEART."],semi_lost:["AUTOMATED RESULT: KNOCKED OUT. RECOMMENDED ACTION: LIE DOWN."]});
more('pies',{won_big:["Big win. Sold {pies} pies."],tied:["A tie. Sold exactly half of what I expected. I have no idea how."],drawn:["A draw. Five days. I've sold so many pies I've started dreaming about pastry."],
semi_won:["Into the final! I'm making a special pie. It's the same pie with a new name."]});
more('reg',{tied:["A tie. Even the pitch couldn't decide. Honest pitch, that."],won_big:["Easy win. The square held up beautifully. Not that anybody mentioned the square."]});
more('gravy',{lost:["Wilf's Gravy stands with {team} in defeat. Gravy is there for you on bad days. Gravy is especially there on bad days."],tied:["A tie. Wilf's Gravy is proud of both teams."]});
more('superfan',{lost:["The Society has held an emergency meeting about today. The Society has agreed it wasn't {short}'s fault."],final_won:["CHAMPIONS. The Society will now meet every day for a week. There'll be cake."]});
more('lunch',{won_close:["Won {margin}. I couldn't eat my snack in the last over. That's how close it was."],drawn:["A draw. Five lunches, five teas."]});
more('hist',{won_big:["On this day: {team} beat {opp} {margin}. Entered in the almanack with a small, respectful tick."],tied:["A tie. The almanack has a special section for ties."]});

more('fan',{debut:["Debut for {short}! I've bought a programme. It doesn't have {his} name in it yet."],tenfor:["Ten wickets. TEN. I've run out of fingers and started on my toes."],
first100:["A first hundred. I've told the woman next door. She's told the man next door to her."],first5:["{His} first five-for! I've done a little dance. I'll be doing it again later."],
firstpotm:["{His} first Player of the Match! The first of many mugs. {He}'ll need a shelf."],fastest:["{His} fastest {fastWhat} ever: {fastBalls} balls. I hadn't even found my glasses."],
milestone:["Another milestone for {short}! I've marked it on the calendar. The calendar is mostly {short} now."]});
more('mum',{first50:["{first}'s first fifty! I've kept the newspaper. I've kept three newspapers."],first100:["{first}'s FIRST hundred. I've told Brenda. I've told Brenda's sister."],
firstwkt:["{first} got {his} first wicket! I hope the batter {he} got out is all right. They looked all right."],firstpotm:["{first}'s first Player of the Match. I'm going to frame the mug."],
runs_mile:["{mile} runs for {first}. I have no idea how many that is. It sounds like a lot of running."],wkts_mile:["{mile} wickets for {first}. That's {mile} batters {he} has upset. I hope they're all right."],
record:["{first} has broken a WORLD record. I've told the whole street. Most of the street knew."],best:["{first} did {his} best ever today. {bestWhat}. {He} always does {his} best."],
caps_mile:["{mile} caps for {first}! I have them all in a drawer. {He} has them."]});
more('hype',{first50:["FIRST FIFTY. The first of a thousand. Write that down."],first100:["FIRST HUNDRED. History."],
runs_mile:["{mile} career runs. That's basically all of them. All the runs."],wkts_mile:["{mile} wickets. The batters of the world are sending {him} a card."],
caps_mile:["{mile} caps. Bigger number than {great} had at {great.his} age. I haven't checked."],best:["{bestWhat}. Personal best. Not {his} best."],
fastest:["{His} fastest {fastWhat}: {fastBalls} balls. Fastest ever."]});
more('doom',{first100:["First hundred. Never be another one. That's how firsts work."],runs_mile:["{mile} runs. All behind {him} now. That's the problem with runs."],
record:["A world record. Records are made to be broken. {His} will be."],best:["Career best. Peaked."]});
more('goblin',{first50:["First career fifty for {short}: {runs} off {balls}. Cell C14. A historic cell."],first100:["First career hundred for {short}. I have a celebration spreadsheet ready for this. I made it in season one."],
first5:["First five-for: {fig}. Bowling figures cell now formatted gold. Gold is reserved."],firstwkt:["First career wicket for {short}. Bowling average: now a number. It wasn't a number before."],
fastest:["{His} fastest {fastWhat} in this format: {fastBalls} balls."],milestone:["Milestone for {short}. I have a milestones tab. It has its own milestones tab."]});
more('cordon',{debut:["Debut for {short}. Nerves will be there. Use them."],cap:["Cap #{capno}. They can never take that away from {him}."],
record:["A world record. Rare air up there. Enjoy it, {short}."],runs_mile:["{mile} career runs. Sustained excellence. That's the hardest bit."]});
more('oldpro',{debut:["Debut. In my day your debut was also your last game."],record:["World record. In my day we didn't keep track of things like that."],
runs_mile:["{mile} runs. In my day we didn't count runs after a thousand. We ran out of fingers."]});
more('harold',{debut:["Debut. Too early."],cap:["Cap #{capno}. Deserved, I suppose. Took long enough."],record:["A world record. Against THOSE bowlers?"]});
more('kid',{debut:["{short} played {his} first big game today. I watched it all. Mum let me."],cap:["{short} got a CAP. I have a cap. It's a sun cap."],
record:["A WORLD RECORD!!! I'm going to break a world record. For eating cereal."],first100:["{short}'s FIRST hundred!!! I'm going to remember this when I'm old. Like 20."]});
more('teen',{record:["World record. I'm telling everyone at school."],cap:["Cap #{capno}. Nine-year-old me just screamed."]});
more('grown',{record:["{short} has broken a world record. I've been following since I was 9. I'm putting this on my CV."],cap:["Cap #{capno} for {short}. I remember {him} in the nets at {club0}. I was 9."]});
more('dev',{debut:["Debut. Enjoy it, mate. It's the only time nobody has any data on you."],cap:["Cap #{capno}. They must have run out of other people."],record:["World record. I'd check the scoreboard."],
best:["Career best: {bestWhat}. Low bar, cleared."]});
more('pies',{debut:["{short}'s debut. Special pie today: the Debut. It's the {pie}, but I've written {short} on the box."],cap:["Cap #{capno}. Made a pie in the shape of a cap. It's a normal pie."],
record:["WORLD RECORD. Free pies for everyone. One each."]});
more('reg',{debut:["{short}'s debut. I gave {him} one piece of advice at {club0}: never trust a pitch that looks friendly. {He} nodded."],record:["World record for {short}. On a surface I'd describe as \"adequate\". Imagine what {he} would do on mine."]});
more('bot',{debut:["AUTOMATED: DEBUT REGISTERED. {short}. DATA POINTS: 1."],cap:["AUTOMATED: CAP #{capno} ISSUED TO {short}. HEAD SIZE: ESTIMATED. CAP SIZE: OPTIMISTIC."],
runs_mile:["AUTOMATED: {short} PASSES {mile} CAREER RUNS. THIS BOT HAS COUNTED EVERY ONE. THIS BOT IS TIRED."],wkts_mile:["AUTOMATED: {mile} CAREER WICKETS. SAD WALKS GENERATED: {mile}."]});
more('post',{debut:["DEBUT: {short} steps up for {team}"],cap:["CAPPED: {short} becomes {nation}'s number {capno}"],runs_mile:["{mile} UP: {short} reaches career landmark"],first100:["MAIDEN TON: {short} reaches three figures for the first time"]});
more('club',{first100:["FIRST CAREER HUNDRED for {name}! The scorebook has been placed under glass. Please stop touching the glass."],firstpotm:["First Player of the Match award for {name}! The mug has been washed. It wasn't washed before."]});
more('mate',{first100:["{short}'s first hundred. {He} didn't know what to do with {his} helmet. {He}'s still holding it."],debut:["Debut for {short} today. {He} was so nervous {he} put {his} pads on the wrong legs. Twice."]});
more('gravy',{debut:["Wilf's Gravy welcomes {short} to the big time."],runs_mile:["{mile} career runs. Wilf's Gravy salutes {short}."]});
more('superfan',{debut:["The Society was founded today. Agenda: {short}. Any other business: none."],record:["The Society has declared a holiday. The Society can't declare holidays. The Society has declared it anyway."]});
more('hist',{first100:["On this day: {short}'s first hundred. The almanack has started a fresh page. It needed a fresh page."],record:["On this day: a world record. The almanack has drawn a little star next to it. We rarely draw stars."]});

more('fan',{callup_nat:["Called up for {nation}! I've ironed a shirt. I'm not going anywhere."],callup_fr:["The {team}! I've looked them up."],
callup_dom:["{team} have called up {short}! I'm going to need a bigger fridge door for all the fixture lists."],recall:["They've brought {him} back. Of course they have. {He} never really left."],
event_squad:["{short} at the {comp}. I've booked the week off."],left_out:["Left out of the {comp} squad. I'm boycotting the {comp}. I'll be watching it."],
dropped:["Dropped. I'm not angry. I'm disappointed."],captain:["{short} is captain! {He}'ll be wonderful. {He}'ll be grumpy at the toss."],
captain_stripped:["No longer captain. Still my captain. That's how it works on here."],captain_resigned:["{He}'s stepped down as captain. A big decision. A brave decision."],
signed_dom:["{short} has signed for {team}! Brilliant news."],signed_central:["A central contract for {short}! Paid by the nation. I'm the nation."],
transfer:["{short} to {team}. I've bought the new shirt. I'm keeping the old shirt."],
injury:["Injured. Get well soon, {short}. I've sent good thoughts and a fruit basket."],comeback:["{He}'s back! I've put the bunting back up. The bunting never really came down."],
purchase:["{short} has bought {item}. I hope it makes {him} happy."],sponsor:["{short} has signed with {brand}. I'll be supporting {brand} with all my wallet. Some of my wallet."],
awards:["{short} has won {award}! Clapped at the TV. The TV didn't clap back."],form_peak:["{He} can't stop scoring. I can't stop watching. Neither of us is complaining."],
form_slump:["Bit of a dip for {short}. We all have dips."],farewell:["The last match. I won't cry. I'm crying."],
retired:["{He}'s retired. I'm going to frame my ticket stubs. All of them."],hof:["{hof}! I always said. I said it in season one."]});
more('mum',{recall:["{first} is back in the {nation} team. I knew it. I said to Brenda, I said \"they'll be back\"."],
event_squad:["{first} is going to the {comp}. I've told {him} to take a sweater. It doesn't matter where it is."],
captain_resigned:["{first} has stopped being captain. Good. All that responsibility."],signed_central:["{first} has a contract with the whole country. I hope the country gives {him} a proper lunch."],
signed_dom:["{first} has signed a contract with {team}. I've read it. I didn't understand it."],
comeback:["{first} is playing again. I'm watching from behind a cushion in case {he} gets hurt again. {He} hasn't got hurt again."],
form_peak:["{first} is doing ever so well. I've stopped watching in case I jinx it. I've started watching again."],left_out:["They haven't picked {first}. I'm not angry. I'm writing a letter."]});
more('hype',{callup_dom:["{team} have called up {short}. Next week: the world. The week after: also the world."],recall:["Recalled. Obviously. They couldn't cope without {him}."],
event_squad:["{short} at the {comp}. The {comp} doesn't know what's coming. The {comp} is about to find out."],left_out:["Left out of the {comp}. The {comp} will regret this. The {comp} is already regretting this."],
captain_stripped:["Captaincy gone. Good. More time for being brilliant without the paperwork."],signed_fr:["{team} have signed {him}. Best signing in the history of signings. And of pens."],
transfer:["{short} to {team}. {team} have won the transfer window. And the next one."],purchase:["{short} has bought {item}. A legend's purchase. I've bought the same thing."],
sponsor:["{brand}. Good choice, {brand}. Best choice you have ever made."],awards_none:["Didn't win {awardCat}. A scandal. A crime against awards."],
retired:["Retired. The greatest career since careers began. I've started a fan club."]});
more('doom',{callup_dom:["Called up. Higher level."],callup_fr:["Franchise cricket brings lots of money and lots of pressure."],
recall:["Recalled. Which means {he} can be dropped again."],event_squad:["In the {comp} squad. Global embarrassment, here we come."],
captain_stripped:["Captaincy gone. Told you."],captain_resigned:["Resigned. Jumped before {he} was pushed."],
transfer:["Moving to {team}. New team, same problems. Mostly the same problem."],sponsor:["{brand}. Sponsor curse."],
awards:["{award}. The awards curse starts now. Next season will be awful."],comeback:["Back from injury. Rushed back. It's always rushed."],hof:["{hof}. Nice. It's all over now, though."]});
more('goblin',{callup_dom:["{short} called up by {team}. Numbers at the time of the call: very good. Spreadsheet at the time: thrilled."],
event_squad:["{short} picked for the {comp}. {His} numbers in global events: none yet. A beautiful empty column."],
dropped:["Dropped. {His} last few international scores: I have them. I won't be posting them."],
captain:["{short} named captain. {His} batting average as captain: not a number yet. My favourite kind of number."],
injury:["{short} injured. Matches missed: pending. I have a column ready."],awards:["{award}. I have the voting data. I don't have the voting data."],
signed_fr:["{short} signs for {team}. Value per run at {his} old team: I have it. At the new team: I'll have it."],transfer:["{short} joins {team}. New team, new tab. I love a new tab."]});
more('cordon',{recall:["Recalled. Earned it the hard way, with runs. Selectors should always be made to eat their words."],event_squad:["Picked for the {comp}. Big stage. {He} has the game for it."],
left_out:["Left out of the {comp} squad. Tough. {He}'ll use it."],captain_stripped:["Lost the captaincy. Happens to the best of us. Happened to me."],
captain_resigned:["Stepped down. Knowing when to go is a skill. Most captains don't have it."],injury:["Injured. Frustrating, but rest it properly."],
comeback:["Back from injury and looking sharp. Good sign. Rest is a skill too."],signed_fr:["{team} have done well to get {short}. {He}'ll fit that dressing room. Works hard, no fuss."]});
more('harold',{recall:["Recalled? {He} should never have been dropped. {He} should have been dropped earlier."],callup_fr:["Franchise money for {short}. Grotesque."],
dropped:["Dropped. FINALLY."],injury:["Injured. Typical."],awards:["{award}? Rigged. Correct, but rigged."],
captain_resigned:["Resigned. I can't decide if that's weak or brave."],transfer:["{short} to {team}. Money talks. It's shouting, actually."]});
more('oldpro',{dropped:["Dropped. In my day you found out from the newspaper."],captain:["Captain. In my day the captain was whoever owned the ball."],
callup_dom:["Called up by {team}. In my day the call-up was a man on a bicycle. He was usually late."],comeback:["Back from injury. In my day injuries healed themselves. Mostly out of fear."],
awards:["{award}. In my day the award was a handshake and a bus fare."]});
more('prof',{callup_dom:["{team} have called up {short}. I said they never would. In my defence, I say that about everyone."],event_squad:["{short} in the {comp} squad. My {comp} predictions are ready. Please don't trust them."],
injury:["{short} injured. I predicted this. I predicted a groin."],comeback:["Back from injury. My prediction: a slow return. Expect a big score immediately, then."],
signed_fr:["{short} to {team}. The worst signing of the decade. Which, given my record, makes it the best."],awards:["{award}. Exactly as I didn't predict."]});
more('dev',{callup_nat:["{nation} have called up {short}. Must be a long injury list."],callup_fr:["{team} have signed {short}. Their scout must have seen the one good innings."],recall:["Recalled. The selectors have short memories. Lucky for {him}."],
event_squad:["{short} at the {comp}. The rest of the world is about to see what we've had to watch."],injury:["Injured. Finally, a break for the bowlers."],
comeback:["{He}'s back. Bowlers, hide your full tosses."],purchase:["{short} has bought {item}. I hope it came with a manual on playing spin."],sponsor:["{brand} have sponsored {short}. Bold marketing strategy."],
awards:["{award}. Were the others busy?"],form_peak:["In form. Enjoy it. I'm enjoying waiting for it to end."],retired:["Retired. I'll have to find a new player to moan about. It won't be the same."]});
more('kid',{callup_dom:["{short} is playing for {team} now!!! That's a big team. Bigger than our garden."],recall:["They picked {short} AGAIN. I knew it. I said it."],
event_squad:["{short} is going to the {comp}!!! I'm going to the {comp} in my head. And on TV."],comeback:["{short} is better!!! My card worked. It had a bandage on it."],
purchase:["{short} bought {item}. I bought a lollipop. We're both doing well."],awards:["{short} won {award}!!! I made {him} a trophy out of a toilet roll. It's better."],
season_end:["The season is over and I'm {kidAge}. Next season I'll be {kidAge} AND a bit."],form_slump:["{short} is a bit sad at cricket right now but {he}'ll be happy again soon because I said so."]});
more('teen',{callup_fr:["{short} signing for {team} is my entire personality this week."],event_squad:["{short} at the {comp}. I'm studying with it on. I'm not studying."],
injury:["{short} is injured. I'm fine. I'm not fine."],season_start:["Season {season}. I'm {kidAge}."],
awards:["{award}!!! Told my mates. They said \"who\"."]});
more('grown',{callup_nat:["{short} in the {nation} squad. Watched it at work."],
injury:["{short} injured. I've stretched more today in solidarity than in the last ten years."],awards:["{award} for {short}. I've been saying it since I was 9. Literally, since I was 9."]});
more('mate',{callup_dom:["{short} off to {team}. Lunch here won't be the same. It'll be more."],signed_fr:["{short} has gone to {team}. {He}'s left {his} flip-flops. We're keeping the flip-flops."],
injury:["{short} is injured. We're all signing {his} cast. {He} doesn't have a cast."],comeback:["{short} is back from injury. First thing {he} did was ask about lunch."],
awards:["{short} won {award}. {He}'s unbearable. We're so proud."],purchase:["{short} has bought {item}. {He}'s offered us all a go. {He} hasn't offered us all a go."]});
more('club',{recall:["Congratulations to {name} on {his} recall to the {nation} squad. The club flag is up. The club flag is a tea towel."],left_out:["{name} has been left out of the {comp} squad. The club stands by {him}. The club has also written to them."],
dropped:["{name} has been dropped by {nation}. {He}'s welcome at nets any time. We've kept {his} peg."],
comeback:["{name} is fit again! The physio has been thanked. The physio said \"oh\" again, but nicely."],awards:["Congratulations to {name}: {award}! The noticeboard has been updated."]});
more('post',{left_out:["SNUBBED: no {comp} for {short}"],captain_stripped:["CAPTAINCY AXE: {short} out as {team} skipper"],captain_resigned:["{short} quits as {team} captain"],
signed_dom:["{short} pens deal with {team}"],callup_dom:["{short} handed {team} call-up"],callup_fr:["{short} lands {team} deal"],event_squad:["{short} in the {comp} squad"],
purchase:["{short} splashes out on {item}"],sponsor:["{short} inks {brand} deal"],form_peak:["UNSTOPPABLE: {short} in the form of {his} life"],form_slump:["{short} searching for form"]});
more('bot',{recall:["AUTOMATED ALERT: {short} RECALLED BY {upnation}. PREVIOUS STATUS: DROPPED. CURRENT STATUS: UNDROPPED."],dropped:["AUTOMATED ALERT: {short} DROPPED. THIS BOT HAS ALSO BEEN DROPPED ONCE. ON A FLOOR."],
captain:["AUTOMATED: {short} APPOINTED CAPTAIN. COIN-TOSSING MODULE: LOADED."],signed_fr:["AUTOMATED: {short} SIGNS FOR {team}. NEW KIT SIZE: UNKNOWN. NEW KIT PRICE: KNOWN."],
comeback:["AUTOMATED: {short} STATUS: AVAILABLE. INJURY: RESOLVED. THIS BOT DID NOT WORRY."],purchase:["AUTOMATED: {short} HAS PURCHASED {item}. RECEIPT: NOT PROVIDED."],
awards:["AUTOMATED: AWARD RECEIVED: {award}. ACCEPTANCE SPEECH LENGTH: SHORT. THIS BOT APPROVES."]});
more('pies',{injury:["{short} is injured. Pie of the week: the Get Well Soon. It's the {pie} with extra gravy."],comeback:["{short} is back. The Comeback pie is back on the board."],
awards:["{award} for {short}! Award pie: the {pie}. It has a little rosette on it."],callup_dom:["{short} to {team}. I'll miss {him} here. The pies will miss {him}."],
purchase:["{short} has bought {item}. I bought a new oven glove. We're both investing in the future."]});
more('gravy',{callup_nat:["{short} called up for {nation}. Wilf's Gravy is pleased to be the nation's favourite gravy."],captain:["Captain {short}. Wilf's Gravy salutes leadership. Our gravy also leads."],
dropped:["Wilf's Gravy stands by {short}."],comeback:["{short} is back. So is our winter blend."],
awards:["{award}. Wilf's Gravy also won an award this year. For \"gravy\"."]});
more('reg',{callup_nat:["{short} for {nation}. I said at {club0} {he} had a good eye."],injury:["{short} injured. Probably a dodgy outfield. I have opinions about outfields."],
captain:["{short} named captain. A captain must know {his} pitch. I've offered lessons."],comeback:["{short} back from injury. Outfields everywhere: be gentle with {him}. Not too gentle."]});
more('hist',{callup_nat:["On this day: {short} called up by {nation}. Ink is drying in the almanack as we speak. It smells lovely."],captain:["On this day: {short} named captain. The almanack has a list of every captain. Some of them were good."],
injury:["On this day, cricket's most famous injury: a batter who sprained his ankle walking out to bat in 1932. Today, {short}. Get well."],awards:["On this day: {short} wins {award}. Filed under A, for awards. Also under S, for shiny."]});
more('lunch',{injury:["{short} is injured. {He}'s still coming to lunch. That's the main thing."],awards:["{short} won {award}. {He}'s buying lunch. {He} doesn't know yet."]});
more('superfan',{injury:["The Society has sent flowers. Then more flowers. The Society has been asked to stop sending flowers."],awards:["{award}. The Society's banner has been updated. The banner is now two banners."],
dropped:["The Society won't be commenting on the selectors. The Society has commented on the selectors. In capitals."]});

more('fan',{season_start:["Season {season} starts and I'm already nervous. I've bought a new scarf. It's for nerves.","New season. Same flask as last year."],
season_end:["Season over. I don't know what to do with my weekends. I'll probably clean something.","What a season. Every match circled on the calendar. The calendar is now mostly circles."]});
more('hype',{season_end:["Season over. Best season of anyone's life."]});
more('doom',{season_start:["New season. I give it a month before the first disappointment."]});
more('goblin',{season_end:["Season {season} wrapped: {seasonRuns} runs for {short}. I've rounded nothing. I never round."]});
more('cordon',{season_start:["New season for {short}. The question isn't ability. It never is."],season_end:["A season of learning for {short}. Some of it was runs. Some of it was lessons."]});
more('harold',{season_start:["Season {season} prediction: {short} disappoints. Hot take: {he} also delights."]});
more('prof',{pred_season:["Season {season}: I predict {short} will average under twenty. I've been wrong before. Every time, yes."]});
more('mate',{season_end:["End of season. {short} has organised a team meal. {He}'s chosen the restaurant."]});
more('club',{season_end:["That's the season! Thank you to everyone who played, scored, made the teas and rolled the square."]});
more('superfan',{season_start:["A new season. The Society's membership fees are due. The fee is a smile and a biscuit."],season_end:["Season over. The Society goes into hibernation. Under a blanket."]});
more('lunch',{season_start:["Pre-season: three weeks of salads. Season: everything else. Back to normal."]});more('bot',{career_start:["AUTOMATED: NEW PLAYER DETECTED: {name}. CLUB: {club0}. THIS BOT WILL BE WATCHING."]});
more('pies',{career_start:["New {lad} at {club0}. Bought a pie on {his} first day. Good {lad}."]});
more('hype',{career_start:["Watched the new {lad} at {club0} in the nets. One ball. One ball was all I needed."]});
more('doom',{career_start:["New {lad} at {club0}. They all start like this."]});
more('hist',{career_start:["On this day: a young {name} joins {club0}. The almanack makes a small note in pencil. Pencil, for now."]});

more('mum',{farewell:["{first}'s last match. I've bought a new handkerchief. I've bought four."],retired:["{first} has retired. I've asked {him} what {he}'ll do now. {He} said \"sleep\"."]});
more('hype',{farewell:["Last match. They should retire the sport."],retired:["Retired. I haven't retired. I'll be posting about {him} forever."]});
more('doom',{hof:["Hall of Fame. Lovely, but it's downhill from here."]});
more('goblin',{farewell:["Last match for {short}. Career: {matches} matches, {careerRuns} runs. The spreadsheet has been backed up four times."],
retired:["{short} retires: {matches} matches, {careerRuns} runs. Final cell filled. I've locked the sheet."],
hof:["{short} into {hof}. Final career numbers framed."]});
more('cordon',{farewell:["Last match for {short}. A proper career. A proper cricketer."],retired:["{short} retires. Well played. Enjoy the quiet."],
hof:["{hof} for {short}. Deserved."]});
more('harold',{farewell:["{His} last match. Overrated career, underrated career, I've said both. I'll miss shouting about {him}."],retired:["Retired. Too early."]});
more('oldpro',{farewell:["Last match. In my day we didn't have farewells. We just didn't come back after lunch."],hof:["Hall of Fame. In my day the Hall of Fame was a corridor. With one photo."]});
more('prof',{farewell:["{short}'s last match. I predicted {his} career would last two seasons. It lasted {season}."],retired:["{short} retires. As I predicted, eventually. Everyone retires eventually."]});
more('dev',{farewell:["Last match. I'll miss {him}. I won't miss the cover drives."],hof:["{hof}. Fine."]});
more('kid',{retired:["{short} has retired. I'm going to be a cricketer so there's still one."]});
more('teen',{hof:["{short} in {hof}. I've been a fan since I was 9. This is basically my achievement too."]});
more('mate',{retired:["{short} has retired. The dressing room will be quieter."],hof:["{hof}! I batted with {him}. Ask me about it."]});
more('club',{retired:["Thank you, {name}. A career that started in our nets. The nets are being renamed."],hof:["{name} enters {hof}! The clubhouse will have a plaque. The plaque will be next to the lost property box."]});
more('bot',{farewell:["AUTOMATED: FINAL MATCH OF {short}. MATCHES: {matches}. THIS BOT WILL MISS {HIM}."],retired:["AUTOMATED: {short} STATUS CHANGED: RETIRED. THIS BOT WILL NOW WATCH REPEATS."],hof:["AUTOMATED: {short} ADDED TO {hof}. ACCESS LEVEL: LEGEND."]});
more('pies',{retired:["{short} has retired. The {short} pie retires with {him}. Final sales: lots."],hof:["{short} in {hof}. Commemorative pie: on sale now. It's a normal pie with a medal drawn on in ketchup."]});
more('superfan',{farewell:["The Society will gather outside the ground tonight. Bring a scarf. Bring a song."],retired:["The Society will continue. The Society's purpose was {short}. The Society's purpose is still {short}."],
hof:["The Society congratulates {short} on {hof}. The Society had already inducted {him}. In season one."]});
more('gravy',{hof:["{short} into {hof}. Wilf's Gravy has been in the Gravy Hall of Fame since forever. It's a cupboard."]});
more('lunch',{farewell:["{short}'s last match. Last lunch together. {He} had {lunch}."],
retired:["{short} retires. Our lunches will never be the same. Lunches will continue, though."]});
more('reg',{season_end:["Season over. The square at {myGround} gets its winter blanket. So do I."]});

more('reg',{weather_sunny:["Lovely sun at {groundShort}. Good for batting, hard work for me."],
weather_cloudy:["Patchy cloud at {groundShort}. The pitch will do a bit."],
weather_overcast:["Overcast at {groundShort}. Grass staying green. Bowlers staying smug."],weather_humid:["Muggy at {groundShort}. My shed is also muggy. We're in this together."],
lights:["Night cricket at {groundShort}. The grass never sleeps. Neither do I, during a night game."],windy:["Wind across {groundShort}. Hold on to your hats."],
dew:["Dew at {groundShort}. Damp ball, damp outfield, damp spirits."],
ground:["Had a look at the pitch at {groundShort} on TV. Lovely. Two millimetres off perfect."]});
more('mum',{weather_sunny:["Sunny at {groundShort}. {first}, a hat. A proper hat."],
weather_cloudy:["Cloudy at {groundShort}. Could go either way. Take the sweater, love."],weather_humid:["Very muggy at {groundShort}. Drink water, {first}. Not fizzy drinks."],
dew:["The man says there's dew at {groundShort}. {first}, dry your hands. On a towel."]});
more('fan',{weather_sunny:["Sunshine at {groundShort}. I'm watching in the garden. In a deckchair."],weather_hot:["{temp} degrees at {groundShort}. I have a fan pointed at my face and another pointed at the TV."],
weather_cloudy:["Clouds over {groundShort}. Clouds over my house. We're connected, me and {short}."],weather_overcast:["Grey day at {groundShort}. Grey day here. Perfect for sitting very still and watching cricket."],
weather_damp:["Damp at {groundShort}. Damp here too. I have the heating on and the cricket on."],windy:["Very windy at {groundShort}. My washing has gone. I'm still watching."],
dew:["Dew at {groundShort}. I don't know what dew does. The commentators are very worried about it."],ground:["Watching from {groundShort}! Well. From my sofa."]});
more('pies',{weather_cloudy:["Cloudy. Pie weather. Most weather is pie weather."],lights:["Night match. The pies are the same as the day pies."],
windy:["Very windy at Gate C. Lost two paper plates and a regular. The regular came back."]});
more('doom',{weather_sunny:["Sunshine. It won't last."],weather_overcast:["Overcast. That's seam bowling weather, which sounds like trouble."],
weather_damp:["Damp. Of course. The sky has been against us since season one."],lights:["Under the lights. Shadows everywhere."]});
more('goblin',{weather_hot:["{temp} degrees at {groundShort}. Strike rates rise with temperature. I have a graph."],weather_overcast:["Overcast at {groundShort}. Swing-bowling averages under cloud: lower. My mood under cloud: higher."],
windy:["Wind at {groundShort}: {wind} km/h. I've started recording the wind. I didn't need another column."]});
more('kid',{weather_sunny:["It's sunny! I'm wearing my sun cream and my {team} shirt. Mostly the shirt."],weather_hot:["It's SO hot. {short} must be melting. I'm melting and I'm only watching."]});
more('bot',{weather:["AUTOMATED WEATHER: {temp} DEGREES AT {groundShort}. SKY STATUS: {sky}. THIS BOT HAS NO SKIN."],
lights:["AUTOMATED: FLOODLIGHTS ON AT {groundShort}. POWER CONSUMPTION: HIGH. THIS BOT FEELS A KINSHIP."]});
more('gravy',{weather_hot:["{temp} degrees. Some say this isn't gravy weather. They're wrong."],weather_sunny:["Sun out at {groundShort}. Gravy on everything. That isn't related."]});
more('hist',{ground:["On this day, {groundShort} hosted its first match. The almanack's page on it is stuck to the page about scones."],
ground_grand:["The Grand: the almanack has 900 pages on The Grand. Page 412 is just about the sightscreen."],
ground_village:["Lower Dozing Green, founded on a slope in 1874 by a man who didn't own a spirit level."],
ground_megabowl:["The Megabowl: the almanack's entry is short. It just says \"big\"."],ground_mirage:["The Mirage Arena. The almanack's entry is in pencil. We're still not sure it is there."]});
more('goblin',{ground_westville:["{short} at Westville Oval: a ground I have a spreadsheet for. It's a short spreadsheet. It's a short boundary."],
ground_megabowl:["The Megabowl: capacity, enormous. My spreadsheet for it: also enormous. We're well matched."]});
more('pies',{ground_westville:["Westville Oval. My home ground."],ground_docks:["Docks Park today. They sell fish pies there. I won't be commenting further."]});
more('mum',{ground_beach:["{first} is playing by the beach. Don't go in the sea, {first}. You're there to play cricket."],ground_snowline:["{first} is playing near the mountains. Take a coat. A big coat."]});
more('dev',{ground_mirage:["The Mirage Arena. Fitting. {short}'s technique is also an illusion."],ground:["{groundShort}. Lovely ground. Shame about some of the cricket on it."]});
more('cordon',{ground_koppie:["Koppie Park. True bounce. Good for the brave."],ground_grand:["The Grand. Played there once."]});
more('oldpro',{ground:["{groundShort}. I played there once. It rained."]});

more('fan',{cb_redemption:["Remember the nought against {pastOpp}? Look at {him} now. LOOK AT {HIM}."],cb_ground:["Last time {short} played at {pastGround} it was {pastWhat}. Today, different story."],
cb_again:["Another duck against {opp}. They're {his} bogey side. I've bought a candle that's supposed to keep bogey sides away."],cb_hundred_again:["Another hundred against {opp}! {He} does like them. They don't like {him}."],
cb_good:["Season {pastSeason}: {pastWhat} against {pastOpp}. I still have the newspaper. It's yellow now."],
cb_bad:["Still thinking about {pastWhat} against {pastOpp}. It was {ago}. It's still in my dreams."],cb_promise_broken:["{He} said \"{quote}\". Then {he} didn't. I still believe."]});
more('mum',{cb_redemption:["{first} got nothing against {pastOpp} in season {pastSeason}. I told {him} they were very rude bowlers. Look at {him} now."],
cb_bad:["People keep bringing up {pastWhat} against {pastOpp}. That was {ago}. Let it go."],
cb_good:["{ago}, {first} had {pastWhat} against {pastOpp}. I have the newspaper cutting on the fridge. Next to {his} school photo."]});
more('doom',{cb_good:["Everyone remembers {pastWhat} against {pastOpp}. I remember what came after. I always remember what came after."],
cb_ground:["Back at {pastGround}. Last time: {pastWhat}. I can't watch."],cb_again:["Another duck against {opp}. Same as season {pastSeason}."]});
more('goblin',{cb_redemption:["Against {pastOpp}, season {pastSeason}: 0. Today: {runs}."],
cb_hundred_again:["Another hundred against {opp}. {His} average against them is now something I can only describe as rude."],
cb_ground:["Back at {pastGround}, where in season {pastSeason} it was {pastWhat}. I have a ground-by-ground memory sheet. Of course I do."],
cb_good:["Data from the archive: season {pastSeason}, {pastWhat} against {pastOpp}. Still one of my favourite cells."]});
more('hype',{cb_good:["{ago} it was {pastWhat} against {pastOpp}. I said then: future legend. I'm saying it now: present legend."],cb_redemption:["Duck against {pastOpp} in season {pastSeason}. {runs} today. The greatest comeback since comebacks."]});
more('larry',{cb_bad:["Still not over {pastWhat}. Never will be."],cb_good:["Yes, yes, {pastWhat} against {pastOpp}. We know."]});
more('dev',{cb_bad:["Never forget {pastWhat} against {pastOpp}. I won't let you forget. It's my only hobby."],cb_promise_broken:["\"{quote}\". I have it on a fridge magnet now. For the wrong reasons."]});
more('kid',{cb_good:["My favourite {short} memory is {pastWhat} against {pastOpp}. I was {kidAge}. Or younger."]});
more('teen',{cb_good:["Throwback to {pastWhat} against {pastOpp} in season {pastSeason}. I was a child. I'm still a child."]});
more('grown',{cb_good:["Season {pastSeason}: {pastWhat} against {pastOpp}. I was a kid with a poster. I'm a grown man with the same poster."]});
more('cordon',{cb_promise_kept:["Said {he} would, then did. You would be amazed how rare that is."],cb_redemption:["Duck against {pastOpp} in season {pastSeason}, {runs} now. That's called learning. Few do it."]});
more('superfan',{cb_good:["The Society's archive committee reminds members of {pastWhat} against {pastOpp}, season {pastSeason}. A moment of silence. Then a moment of singing."]});
more('mate',{cb_ground:["Back at {pastGround}. {short} remembers {pastWhat}. {He} brought it up on the bus."]});

more('prof',{pred_flop:["My prediction for {short} against {nextOpp}: not much. My track record: also not much. Two \"not much\"es make a certainty."],
pred_ton:["{short} to make a big score against {nextOpp}. I've studied {his} feet. I've studied my own feet."],
pred_win:["{team} will beat {nextOpp}. My computer model agrees. My computer is a calculator."],
pred_loss:["{team} to lose to {nextOpp}. I say this with a heavy heart and a light grasp of the facts."],
pred_five:["Prediction: five wickets for {short} against {nextOpp}. Not three. Not four."],
pred_none:["{short} won't take a wicket against {nextOpp}. The data is clear. The data is in my head."],
pred_wrong:["Wrong about {predOpp}. In fairness, the match went differently from how I saw it in my head. My head was very sure.",
"{pred}, I said. Not even close. I'd like to formally blame the toss.","I got the {predOpp} match wrong. I'd like to remind everyone I also got the last one wrong. Consistency."],
pred_right:["Right again. Again? Right for the first time in a while."],
pred_season:["Season {season} forecast: {short} will have a quiet season. A whisper of a season. I can already hear it not happening."]});
more('goblin',{re_prof:["Clive: {predWrong} wrong, {predRight} right. A coin would do better, Clive."]});
more('dev',{re_prof:["Clive, have you considered predicting the opposite? Just to see what happens."]});
more('harold',{re_prof:["Clive, even I think you're wrong. And I think everyone is wrong."]});
more('fan',{re_prof:["Clive, love, just stop. For your own sake."]});

more('fan',{w_upset:["{upsetWinner} beat {upsetLoser}! I love an upset. As long as it isn't us."],w_regen:["Everyone is talking about {regen}. {regenAge}! I was still eating crayons at {regenAge}."],
w_retired:["{retiree} has retired. A proper player. I'll miss {retiree.him}."],w_champions:["{champion} win the {comp}. Well done to them. I suppose."],
w_record:["Another world record. Not ours this time."]});
more('hype',{w_champions:["{champion} win the {comp}. Wait until {short} gets there. Then we'll see a {comp}."],w_record:["A world record. Enjoy it while it lasts. {short} is coming for it."],
w_hero:["{hero} retires. A legend. Not the legend."]});
more('doom',{w_hero:["{hero} has retired. They all go eventually."],w_retired:["{retiree} retires at {retireeAge}. Comes to us all. I'd retire from Mondays if they let me."],
w_champions:["{champion} won the {comp}. Good for them. It won't last."],w_dropped:["{star} dropped. If they can drop {star}, they can drop anyone."]});
more('goblin',{w_upset:["{upsetWinner} beat {upsetLoser}. By my numbers that's the upset of the season."],
w_hero:["{hero} retires. Career numbers: archived. In a special folder."],
w_retired:["{retiree} retires at {retireeAge}. Moved to the \"retired\" tab. It's a sad tab."],w_dropped:["{star} dropped. {star.His} recent numbers: I have them. They aren't good."]});
more('oldpro',{w_retired:["{retiree} retires at {retireeAge}. In my day we played until our knees gave up. Then on one knee."],w_upset:["{upsetWinner} beat {upsetLoser}. In my day that would have made the front page. Of the village newsletter."],
w_champions:["{champion} win the {comp}. In my day the trophy was a cup of tea."]});
more('harold',{w_champions:["{champion} win the {comp}. Lucky. The luckiest {comp} winners I have ever seen."],w_regen:["{regen} is the next big thing? {regen.He} is {regenAge}. At {regenAge} I was the next big thing."],
w_record:["A world record? On those pitches?"]});
more('mum',{w_hero:["{hero} has retired. {first} had {hero.his} poster on the wall. Then on the ceiling."]});
more('kid',{w_regen:["There's a {regen.boy} called {regen} who's {regenAge} and is really good. I'm {kidAge}. I have time."],w_hero:["{hero} has retired. I don't know who that is. Dad is sad."]});
more('teen',{w_regen:["{regen} is {regenAge} and everyone's obsessed. I'm {kidAge}. Not jealous."]});
more('prof',{w_regen:["{regen}, {regenAge}: a future star. I'm sure of it. Please check my record first."],w_record:["A world record. I predicted this wouldn't happen. It happened."],
w_hero:["{hero} retires. I predicted {hero.he} would play until {hero.he} was fifty. {hero.He} has proved me wrong."]});
more('dev',{w_regen:["{regen}, {regenAge}, is \"the next big thing\". So was {short} once."],w_upset:["{upsetWinner} beat {upsetLoser}. Even {upsetLoser} saw that coming. No, they didn't."]});
more('hist',{w_upset:["On this day: {upsetWinner} beat {upsetLoser}. The almanack has written \"!\" in the margin."],w_regen:["A name for the future: {regen}, {regenAge}. The almanack has pencilled {regen.him} in."],
w_record:["A world record falls. The almanack has crossed out the old one."]});
more('cordon',{w_champions:["{champion} win the {comp}. Deserved. Best side over the whole thing."],w_retired:["{retiree} retires. Good career. Hard to keep going that long."]});
more('bot',{w_record:["AUTOMATED: WORLD RECORD UPDATED. OLD RECORD ARCHIVED. OLD RECORD IS FINE."],w_upset:["AUTOMATED: UPSET DETECTED: {upsetWinner} OVER {upsetLoser}. PREDICTION MODELS: IN THE BIN."]});
more('wire',{w_regen:["One to watch: {regen} ({regenAge}).","{text}"],w_dropped:["{text}"]});



more('wire',{w_status:["{text}"]});
more('post',{w_status:["TEST STATUS: {statusNation} become a full member","A THIRTEENTH TEST NATION? {statusNation} GET THE CALL"]});
more('hist',{w_status:["{statusNation} are a Test nation. The almanack has started a new section for them."]});
more('cordon',{w_status:["{statusNation} get Test status. Earned, not given. They beat Test sides, they climbed the rankings."]});
more('harold',{w_status:["{statusNation} a Test nation? I've read the announcement twice."]});
more('oldpro',{w_status:["{statusNation} get Test status. In my day you had to ask nicely and own a roller. Now you just have to win."]});
more('goblin',{w_status:["{statusNation} are a TEST NATION. I've refreshed the announcement eleven times. It keeps saying it."]});
more('prof',{w_status:["{statusNation} with Test status. I said it would take twenty years. I'd like those twenty years back."]});
more('fan',{w_status:["{statusNation} are a Test nation! I've never been to {statusNation}. I'm buying a flag anyway."]});
more('doom',{w_status:["{statusNation} get Test status. Now the hard part: five days against the big sides. Enjoy the first one."]});
more('hype',{w_status:["{statusNation} get Test status. Good for them. More Tests in the world, more Tests for {short} to win."]});
more('bot',{w_status:["AUTOMATED: TEST NATIONS +1: {statusNation}. FULL MEMBER: YES. ANNOUNCEMENT CHECKED: TWICE."]});


more('fan',{fmt_retire:["{short} has retired from {fmt}. I've taken it well. I've taken it to bed with a hot water bottle.",
"No more {fmt} for {short}. More {rest}, though. I've bought a smaller flask.",
"{short} done with {fmt}. I'll be at every one of the {rest}. I've already booked the bus."],
fmt_comeback:["{short} is BACK in {fmt}. I never unpacked the flask.","The comeback is on. {short} and {fmt}, together again. I'm crying into my scarf."]});
more('mum',{fmt_retire:["{first} has retired from {fmt}. I said \"good, you can come for Sunday lunch\". {He} said \"I'm still playing {rest}\".",
"No more {fmt} for {first}. I'm pleased. Five days is a long time to worry."],
fmt_comeback:["{first} is going back to {fmt}. I haven't been consulted. I've bought new knitting for the long days."]});
more('hype',{fmt_retire:["{short} leaves {fmt}. {fmt} will never recover. {rest} can't believe their luck.","Retiring from {fmt} at the peak. Legends do that. Legends and {short}."],
fmt_comeback:["{short} returns to {fmt}. The format has been given a second chance. It should take it."]});
more('doom',{fmt_retire:["First {fmt}. Then the rest. Then the golf course.","{short} quits {fmt}. The beginning of the end. Or the end of the beginning."],
fmt_comeback:["A comeback. Comebacks never work. Except when they do."]});
more('goblin',{fmt_retire:["{short} retires from {fmt} after {matches} matches in all cricket. I've closed the {fmt} tab of the spreadsheet. I haven't deleted it."],
fmt_comeback:["{short} un-retires from {fmt}. The spreadsheet tab is open again. It was never really closed."]});
more('cordon',{fmt_retire:["Sensible call from {short}. You can't do everything for ever. Pick your battles, keep the legs."],
fmt_comeback:["Back to {fmt}. Brave. The selectors will want runs first, and they're right to."]});
more('harold',{fmt_retire:["{short} RUNS AWAY FROM {upfmt}. Scared of the red ball. I said it.","Quitting {fmt}? In my day you played everything and complained about none of it."],
fmt_comeback:["{short} wants back in {fmt}. Make {him} earn it. Make {him} earn it twice."]});
more('oldpro',{fmt_retire:["Retired from {fmt}. I retired from {fmt} too. Got a lot less coverage."]});
more('dev',{fmt_retire:["{short} retires from {fmt}. {fmt} retires from {short}. Mutual.","Picking and choosing formats now. I pick and choose too. I choose not to watch."]});
more('pies',{fmt_retire:["{short} retires from {fmt}. Pie sales will dip."]});
more('post',{fmt_retire:["{short} RETIRES FROM {upfmt} to focus on {rest}","FORMAT FAREWELL: {short} calls time on {fmt}"],fmt_comeback:["U-TURN: {short} comes out of {fmt} retirement"]});
more('club',{fmt_retire:["A statement from the board: we thank {name} for everything in {fmt}. {His} cap stays on the honours board. {His} locker stays {his}, for the {rest}.",
"The board respects {name}'s decision to step back from {fmt}, and has filed it under \"understandable, if inconvenient\"."],
fmt_comeback:["The board welcomes {name}'s availability for {fmt}. The selectors will decide. The board has reminded the selectors of this."]});

more('fan',{qualified:['{upnation} ARE GOING TO THE {upcomp}. I\'ve booked the time off work. I haven\'t told work.',
'We qualified! For the {comp}! I hugged a stranger at the bus stop.']});
more('mum',{qualified:['{first} is going to the {comp}! I\'ve packed {his} sandwiches. The {comp} isn\'t for a while.']});
more('hype',{qualified:['Qualified for the {comp}. Next: winning it. Then: a statue.']});
more('doom',{qualified:['We\'ve qualified. Now we have to play the good teams. I was happier when we were losing to the others.']});
more('post',{qualified:['{upnation} BOOK THEIR PLACE AT THE {upcomp}','THROUGH: {nation} qualify for the {comp}']});
more('club',{qualified:['We\'re going to the {comp}. The board would like to thank everyone, and would like the receipts for the flights on its desk by Friday.']});
more('cordon',{qualified:['Job done. The qualifier is the hardest tournament nobody watches. {nation} kept their nerve.']});
more('goblin',{qualified:['{nation} qualify for the {comp}. I\'ve added a column to the spreadsheet. It says YES in green.']});


more('mum',{callup_u19:['{first} is in the {team} squad! I have sewn {his} name into every piece of kit.',
'Under-19s for {first}. {He} says I\'m not allowed to come to the airport. I\'ll be at the airport.'],
u19_qualified:['{first} and the {team} squad are going to the Under-19 World Cup! I\'ve bought a suitcase. For {him}.'],
u19_champs:['UNDER-19 WORLD CHAMPIONS. {first} rang me from the dressing room. I couldn\'t hear a word.']});
more('fan',{callup_u19:['{short} in the {team} squad. Remember the name. I have.'],
u19_champs:['The {team} have won the Under-19 World Cup. {short} will be playing for the big side in no time.']});
more('hype',{callup_u19:['{short} to the {team}. The Under-19s today, the world tomorrow.'],
u19_qualified:['{team} through to the Under-19 World Cup. The youth of this nation is in safe hands.']});
more('doom',{callup_u19:['Under-19 call-up. They all peak at nineteen. Then it\'s all office jobs.']});
more('goblin',{callup_u19:['{short} named in the {team} squad. A brand new tab in the spreadsheet: YOUTH. It\'s mostly empty.'],
u19_champs:['Under-19 World Cup won. The YOUTH tab now has a trophy column. It has one entry.']});
more('kid',{callup_u19:['{short} is playing for {team}!!! That\'s nearly my age. Nearly.'],
u19_champs:['{short} WON A WORLD CUP!!! The little one. It still counts.']});
more('oldpro',{callup_u19:['Under-19s. Enjoy it. It\'s the last time anybody else pays for your dinner.']});
more('post',{callup_u19:['{short} handed {team} call-up','YOUTH CALL: {short} in the {team} squad'],u19_qualified:['{upnation} U19 BOOK THEIR PLACE AT THE UNDER-19 WORLD CUP'],
u19_champs:['{upnation} U19 ARE UNDER-19 WORLD CHAMPIONS','YOUTH GLORY: {team} lift the Under-19 World Cup']});
more('club',{callup_u19:['The club congratulates {name} on selection for the {team}. {His} peg in the dressing room will be kept warm.'],
u19_champs:['The club is proud to say {name}, one of our own, is an Under-19 world champion. The tea urn is on. The tea urn is always on, but today it means it.']});

more('fan',{bat_up:['{short} moves up to {slot}. I\'ve moved up too: two rows nearer the front.','Batting {slot} now, {short}. About time. I\'ve written to the coach to say thank you.'],
bat_trial:['{short} gets a go at {slot}. Three matches. I\'ll be at all three.'],
bat_stuck:['{short} KEEPS THE SPOT. {runs} runs in three. I said it.'],
bat_back:['Back down the order for {short}. {runs} runs in three.']});
more('mum',{bat_up:['{first} is batting {slot} now. I\'ve told the whole street. The street said "where".']});
more('goblin',{bat_up:['{short} to {slot}. The batting order column has been unlocked for the first time this season.'],bat_stuck:['Trial passed: {runs} runs in three at {slot}. The spreadsheet has turned the cell green.']});
more('doom',{bat_up:['Moving up the order. Higher up, further to fall.'],bat_back:['Back down the order. I did say.']});
more('cordon',{bat_trial:['A trial at {slot} for {short}. Fair. Make the runs and the argument is over.']});
more('harold',{bat_back:['{short} had three goes at {slot} and didn\'t take them. Back down the order to learn some more.']});
more('post',{bat_stuck:['{short} NAILS DOWN THE {upslot} SPOT'],bat_up:['{short} PROMOTED: {upslot} IN THE ORDER']});


more('fan',{nat_switch:['{short} plays for {nation} now. I\'ve bought the new shirt. I kept the old one.'],
nat_eligible:['The wait is over: {short} can be picked for {nation}. I counted every day of it. Don\'t ask how many.'],
trail_done:['{short} did EXACTLY what the selectors asked. Every bit of it. Now pick {him}.']});
more('mum',{nat_switch:['{first} is playing for {nation} now. I\'m learning the new anthem. So far, mostly the tune.'],
nat_eligible:['{first} can play for {nation} now. I\'ve ironed the new shirt. Twice, to be sure.'],
trail_done:['{first} did what they asked. I knew {he} would. I\'ve sent the chairman of selectors a card.']});
more('hype',{nat_switch:['{nation} have just signed the future of cricket. {was} will regret this for a hundred years.'],
nat_eligible:['{nation}, you lucky things. {short} is all yours now.'],
trail_done:['The comeback trail is done. The comeback is certain. I\'ve pencilled in the statue.']});
more('doom',{nat_switch:['New country, same {short}. The runs don\'t follow you across a border. They never do.'],
trail_done:['{short} has done the comeback trail. Now the hard part: actually coming back.']});
more('post',{nat_switch:['{short} SWITCHES TO {upnation}','FROM {upwas} TO {upnation}: {short} MAKES THE MOVE'],
nat_eligible:['{short} CLEARED TO PLAY FOR {upnation}','THE WAIT IS OVER: {short} ELIGIBLE FOR {upnation}'],
trail_done:['{short} DOES WHAT THE SELECTORS ASKED','THE COMEBACK IS ON: {short} TICKS EVERY BOX']});
more('cordon',{nat_switch:['Big call from {short}. The rules allow one change of country, and {he}\'s used it. Now the performances have to come.'],
nat_eligible:['{short} is eligible for {nation}. The paperwork is done, so the selectors have no excuse. Pick {him} if {he}\'s good enough.'],
trail_done:['Credit to {short}. The selectors set the terms in writing and {he} met every one. That\'s how a recall should work.']});
more('goblin',{nat_switch:['{short} changes nations. I\'ve started a new column for {nation}. The {was} column stays.'],
nat_eligible:['{short}: eligible for {nation} from today. The {nation} column of the spreadsheet is ready.'],
trail_done:['Selectors\' target: met. The comeback trail cell has turned green. I may print the spreadsheet and frame it.']});
more('dev',{nat_switch:['{short} has switched to {nation}. {nation} haven\'t asked for a refund. Yet.']});
more('wire',{w_quit:['{text}']});
more('cordon',{w_quit:['{retiree} steps back from one format. Sensible. The body gets tired, and the diary is full.']});
more('goblin',{w_quit:['{retiree}, {retireeAge}, leaves a format. The spreadsheet gets a new column: PART-TIME. I\'ve coloured it amber.']});
more('rv_sledger',{rv_fmt:["{short} quitting {fmt}. Scared of me in the long stuff.","No more {fmt} for {short}. My average against {him} just froze where it is."]});
more('rv_showman',{rv_fmt:["{short} leaves {fmt}. Less competition for the highlights. I'll try to cope."]});
more('rv_silent',{rv_fmt:["Noted.","Fine. {rest} then."]});
more('rv_veteran',{rv_fmt:["Smart, {short}. I did the same at your age. My knees sent a thank-you card.","Pick your formats, {son|love}. You only get one pair of legs."]});

more('fan',{rv_hit:["{rival} hit {short} around a bit. I've unfollowed {rival}. I never followed {rival}."],
rv_got:["{short} got {rival}. Out."],rv_smashed:["{short} has taken {rival} apart. I've watched it four times. I'll watch it four more."],
rv_out:["Out to {rival} again. Not again. Again.","{rival} gets {short} AGAIN. I've written {rival}'s name on a potato. I'm going to mash it."],
rv_news:["{rival} had a good day. I'm not interested. I looked, but I'm not interested."],rv_gloat:["{rival} has posted. I haven't read it. I've read it."],
rv_dig:["{rival} has posted something \"nice\" about {short}. In inverted commas."],rv_farewell:["Even {rival} has said nice things. That's how you know it's the end."]});
more('mum',{rv_got:["{first} got that {rival} out. Good. I have nothing against {rival.him}."],rv_smashed:["{first} hit that {rival} for a lot of runs today. I hope {rival.his} mother saw. I hope she was proud of {first}."],
rv_hit:["{rival} was very unkind to {first}'s bowling. I've added {rival.him} to my list. It's a short list."],
rv_dig:["{rival} says well done to {first}. Thank you, {rival}. I don't trust it."]});
more('hype',{rv_out:["Out to {rival}. Letting {rival.him} have one."],rv_got:["{short} owns {rival}. Owns {rival.him}. Has the paperwork."],rv_hit:["{rival} hit {him} for a few. Lulling {him}. Classic {short}."],
rv_dig:["{rival} pretending to be gracious. We see you, {rival}. We all see you."]});
more('doom',{rv_smashed:["{He} smashed {rival}. Now {rival} will be angry."],rv_hit:["{rival} again. It's always {rival}. It'll always be {rival}."],
rv_born:["A rival. That's all we needed. Another way for it to go wrong."],rv_faded:["The rivalry has faded. Like everything."]});
more('goblin',{rv_out:["{rival} has now dismissed {short} more times than I can count. And I count everything."],rv_smashed:["Head-to-head update: {short} has taken {rival} for plenty today. The head-to-head sheet is having a lovely afternoon."],
rv_born:["New rivalry detected: {short} v {rival}. Head-to-head sheet created."],rv_got:["{short} dismisses {rival}. The head-to-head cell has gone green. I love it when cells go green."]});
more('dev',{rv_out:["{rival} owns {short}. Has owned {him} for a while. Should charge rent."],rv_smashed:["{short} finally gets one over {rival}. Took {him} long enough."],rv_born:["{short} has a rival now. Good luck to them."]});
more('kid',{rv_got:["{short} got {rival} OUT. I've put a gold star in my sticker book. On {short}."],rv_smashed:["{short} smashed {rival}!!! I've done a dance. My sister says it wasn't a dance."]});
more('teen',{rv_out:["{rival} again. I'm going to have to start a petition. Against {rival.him}."],rv_smashed:["{short} absolutely cooked {rival} and I'm here for it."]});
more('mate',{rv_out:["{rival} got {short} again. {short} came in and stared at the wall for ten minutes. We let {him}."],
rv_smashed:["{short} took {rival} apart today. {He} didn't say a word about it in the dressing room. Until {he} said every word about it."]});
more('superfan',{rv_born:["The Society has noted the existence of one {rival}. The Society won't be learning how to spell {rival.his} name."],rv_smashed:["The Society's choir has added a verse about {rival}. It isn't a nice verse."]});
more('harold',{rv_born:["{short} v {rival}. Finally."],rv_out:["Out to {rival} again. Clearly scared of {rival.him}."]});
more('post',{rv_born:["RIVALS: {short} v {rival}, and this time it's personal"],rv_show_won:["SHOWDOWN: {short} wins the battle with {rival}"],rv_show_lost:["{rival} wins the showdown"]});


more('rv_sledger',{
rv_first:["Got out to {short}. First time. Enjoy it, {son|love}.","{short} got me. Once. I have a long memory and a short run-up."],
rv_revenge:["{short} made a few against us. They're calling it revenge. I'm calling it a flat pitch."],rv_hundred:["Apparently {short} has a hundred off me now. Over years. YEARS, people."],
rv_dropped:["Thanks for the drop, {short}. I've sent a card. It says \"butterfingers\" in gold."],rv_duel_won:["{short} had the better of it today. I'm told it counts. I've asked for a recount."],
rv_duel_lost:["Had {short} again. Nobody is surprised. Least of all {short}."],rv_next:["The {showStage}. {short}."],
rv_last:["Last season for me. One more go at {short}. Then the golf."],rv_hand:["Shook {short}'s hand. A proper one. Don't make a thing of it."],
rv_tribute:["That's me done. {short}, you were a pain. The good kind."],rv_won:["{short} has had the better of me lately. Lately. Write that down: lately."]
});
more('rv_showman',{
rv_first:["{short} finally got me. Great content. For {him}."],rv_revenge:["{short} with the revenge story. Love a revenge story. Better when I'm the hero."],
rv_hundred:["A hundred runs off me, all told, for {short}. I've had them framed."],rv_dropped:["{short} dropped me! Thank you for the second act."],
rv_duel_won:["Round to {short}. The crowd loved it. I loved the crowd."],rv_duel_lost:["Me 1, {short} 0. Today's episode. Like and subscribe."],
rv_next:["The {showStage} v {short}. Tickets selling fast. Mostly to see me."],rv_last:["Final season. Farewell tour. {short} is on the poster."],
rv_hand:["Handshake with {short}. Lovely moment. The cameras were on me, so you'll have seen it."],rv_tribute:["The curtain comes down. {short}: the best co-star a showman ever had."],
rv_won:["{short} has stolen the show lately. I'm demanding a rewrite."]
});
more('rv_silent',{
rv_first:["Fine.","Once."],rv_revenge:["Noted."],rv_hundred:["A hundred. Noted."],rv_dropped:["Thanks."],rv_duel_won:["{His} day."],rv_duel_lost:["Mine."],
rv_next:["Ready.","Soon."],rv_last:["Last season.","One more."],rv_hand:["Respect.","Good game. All of them."],rv_tribute:["Done. Thanks, {short}."],rv_won:["Fair."]
});
more('rv_veteran',{
rv_first:["Young {short} got me today. Took {him} long enough. I'd have got me years ago."],rv_revenge:["{short} owed me one. Paid it back with interest. Good {lad}."],
rv_hundred:["{short} has a hundred off me now. I've given worse players more."],rv_dropped:["{short} put me down. Happens. Happened to me in 1999."],
rv_duel_won:["{short} won that one. I taught {him} that. Not on purpose."],rv_duel_lost:["Got young {short} again. Experience, {son|love}. You can't buy it."],
rv_next:["The {showStage} against {short}. I've played in a few. {He}'s played in fewer."],rv_last:["My last season. Told {short} first. {He} tried not to look pleased."],
rv_hand:["Shook {short}'s hand. Should have done it years ago. {He} was annoying then."],rv_tribute:["That's me. {short}, it was a pleasure. Some of it was your batting."],
rv_won:["{short} has the better of me now. Happens to us all. Happened to me later than most."]
});
more('fan',{
rv_first:["{short} has got {rival} out! First time! I'm being calm about it.","First blood to {short}. I've written the date on the fridge."],
rv_revenge:["{rival} got {him} cheap last time. Not today. Not today, {rival}.","Revenge. It took a while. It was worth the wait."],
rv_hundred:["{short} has taken a hundred runs off {rival} now. Keep going."],rv_dropped:["{He} dropped {rival}. Of all the people to drop. I've had to go for a walk."],
rv_duel_won:["{short} won the duel with {rival}. I've watched the highlights. I'm watching them again."],rv_duel_lost:["{rival} won that one. I'm not discussing it. I'm discussing it."],
rv_next:["The {showStage}. {short} v {rival}. I haven't slept.","{rival} in the {showStage}. Big one. Nobody talk to me until it's over."],
rv_last:["{rival} retires at the end of the season. One last {short} v {rival}. I'll miss hating {rival.him}."],
rv_hand:["{rival} shook {short}'s hand. Properly. I need a minute.","Respect between {short} and {rival}. I'm not crying. There's something in my eye."],
rv_tribute:["{rival} has played {rival.his} last. Goodbye, {rival}. You were the worst."],rv_won:["{rival} has no answer to {short} any more. I've framed the head-to-head."],
sel_rival:["The selectors are comparing {short} with {selRival}. I've compared them. {short} wins.","{selRival} is after {short}'s place. Not on my watch. I'm watching."],
sel_race:["{short} v {selRival} for one place. I've made a spreadsheet. My spreadsheet says {short}.","The selection race is close. My nerves aren't."],
cap_rival:["{capRival} has set a field just for {short}. Flattering. Rude, but flattering."],cap_beat:["Beat {capRival}'s lot again. The field didn't work. Nothing works against {short}."],
cap_lost:["{capRival} had a plan and the plan worked. I have a plan too. It involves sulking."],
bogey_again:["{opp} again. Never beaten them. I've tried everything.","Lost to {opp}. Again. It's a curse."],
bogey_broken:["WE HAVE BEATEN {opp}. AT LAST. The lucky scarf can retire.","Finally beaten {opp}. Took years."]
});
more('mum',{
rv_first:["{first} got that {rival} out. I have nothing against {rival.him}. I have quite a lot against {rival.him}."],rv_dropped:["{first} dropped that {rival}. It was a hard catch. I've decided it was a hard catch."],
rv_next:["The {showStage} against that {rival}. I've ironed {first}'s whites twice."],rv_hand:["That {rival} shook {first}'s hand. Properly. I might invite {rival.him} for Sunday lunch."],
rv_tribute:["That {rival} has retired. I hope {rival.he}'s happy."],sel_rival:["Somebody called {selRival} wants {first}'s place. {selRival.He} can want it."],
bogey_broken:["{first} has finally beaten {opp}. I've rung everyone."]
});
more('goblin',{
rv_hundred:["Head-to-head update: {short} has passed a hundred runs off {rival}. The cell is green. The cell is very green."],
rv_duel_won:["Duel logged: {short} over {rival}. The tally sheet has a new column. It's called WINS."],rv_duel_lost:["Duel logged: {rival} over {short}. I've filed it under Temporary."],
rv_next:["Head-to-head before the {showStage}: {short} v {rival}. I've printed it."],sel_race:["Selection race, {short} v {selRival}: I have the numbers. The numbers have opinions."],
cap_rival:["{capRival}'s fields against {short}, plotted. There's a pattern. The pattern is about {short}."],
bogey_again:["{short} v {opp}: played plenty, won none. The cell is red. It's always been red."],bogey_broken:["{short} v {opp}: first win logged. The cell turned green."]
});
more('hype',{rv_first:["{short} got {rival}. Saw it coming."],rv_revenge:["Revenge innings. Called it. Called it years ago, in a dream."],
rv_duel_won:["{short} won the duel. Obviously."],rv_next:["The {showStage} v {rival}. Already won it. In my head."],
rv_won:["{short} has finished {rival}. Retired {rival.him} from the rivalry."],sel_race:["There's no race. {short} is the race."],bogey_broken:["{opp} beaten. They were never a bogey. They were a warm-up."]});
more('doom',{rv_dropped:["Dropped {rival}. Of course. It was always going to be {rival}."],rv_duel_lost:["{rival} won the duel. It begins. The end, I mean."],
rv_next:["The {showStage} against {rival}. Can't watch. Will watch."],sel_race:["{selRival} is after the place. {selRival.He} will get it. They always get it."],
cap_lost:["{capRival} out-thought us. We were a step behind all day."],bogey_again:["{opp} again. Lost again. Some things are forever."]});
more('dev',{rv_dropped:["Dropped {rival}. Butterfingers. At the worst possible moment."],rv_duel_lost:["{rival} owns {short}. Has the deeds."],bogey_again:["Never beaten {opp}. Never will."],
sel_race:["Pick {selRival}. Saves time."]});
more('post',{rv_next:["THE SHOWDOWN: {short} v {rival}, with everything on it"],rv_hand:["RESPECT: {rival} and {short} end it with a handshake"],
rv_tribute:["FAREWELL: {rival} bows out, {short} {rival.his} last opponent"],rv_won:["{short} wins the long war with {rival}"],
sel_rival:["ONE PLACE, TWO {MEN|WOMEN}: {short} and {selRival}"],bogey_broken:["AT LAST: {short}'s side beat {opp}"]});
more('kid',{rv_first:["{short} got {rival} OUT. I've put a gold star in my sticker book. On {short}."],rv_hundred:["{short} has a HUNDRED off {rival}. Not in one go. Still counts."],
bogey_broken:["We beat {opp}!!! I did a dance. It was a dance."]});
more('mate',{rv_revenge:["{short} came in after that one and said nothing about {rival}. For four seconds."],sel_rival:["Everyone in the dressing room is pretending not to talk about {selRival}."],
cap_beat:["{capRival} moved {capRival.his} fielders around for {short} all day. {short} moved the ball around them."],
rv_last:["{short} hasn't mentioned that it is {rival}'s last season. {He}'s mentioned it nine times."]});
more('prof',{cap_rival:["{capRival} sets {capRival.his} field to {short}, not to the bowler. Tactically fascinating. Personally, a bit much."],
cap_beat:["{capRival}'s plan for {short} was sound. {short}'s answer was sounder. I've written a paper on it."],
sel_rival:["{short} or {selRival}: the selectors' dilemma. My view: pick both. I'm told that isn't how it works."],
rv_last:["{rival}'s final season. Expect a farewell spell aimed squarely at {short}. Sentiment is a strong tactic."]});
more('harold',{cap_rival:["{capRival} has worked {short} out. Took {capRival.him} a season. Took me a minute."],
cap_beat:["Beat {capRival}'s side. Lucky. They had a bad day."],
sel_rival:["Pick {selRival}. Never seen {selRival.him} play. That's how sure I am."]});
more('hist',{rv_last:["On this day, rivals retire. {rival} is next. History will file {rival.him} under {short}."],
rv_tribute:["On this day: {rival} bows out. The almanack notes that {rival.his} best days came against {short}."],
cap_rival:["On this day, captains have always set a field for one {man}. {capRival} has chosen {short}. A long tradition of rudeness."]});
more('bot',{cap_rival:["AUTOMATED: FIELD SET FOR {short} DETECTED. CAPTAIN: {capRival}. INTENT: PERSONAL."],
cap_beat:["AUTOMATED UPDATE: {capRival}'S SIDE BEATEN. THE CAPTAIN'S PLAN HAS BEEN FILED UNDER: DID NOT WORK."]});
more('reg',{rv_last:["{rival}'s last season. I'll miss {rival.him}. I won't miss {rival.his} footmarks."]});
more('pies',{sel_rival:["{short} and {selRival}, one place. Pie sales are split. The cheese and onion is selling for {short}."]});
more('goblin',{rv_last:["{rival}'s last season. The final head-to-head with {short} is to be logged. I've bought a new pen."]});

more('fan',{quiet:["Not a big day for {short}. Not a small one. A day.","{He} was there. I was here. We were both doing our best."],
general:["Bought a new mug. It says \"{short}\". It wasn't easy to find.","Following {short} is my cardio."],
good:["Lovely stuff from {short}. I've told the plants.","Another good one. I've run out of ways to say it."],bad:["Not today. Next match, maybe.","Rough one. Chin up."]});
more('mum',{quiet:["{first} didn't do very much today. {He} said {his} legs were tired. I said eat some fruit."],general:["{first} sent me a photo of {his} lunch. There was no vegetable in it. I've rung {him}."]});
more('doom',{quiet:["Quiet match. The calm before the duck."],good:["Good day. Lovely. Here comes the bad day."],bad:["There it is."]});
more('hype',{quiet:["A quiet one. Even legends rest."],good:["Again. AGAIN."]});
more('larry',{good:["Alright, alright. {He}'s alright."],bad:["Typical."]});
more('goblin',{quiet:["Quiet match for {short}. Fewer numbers to log. I've logged that there were fewer numbers to log."],general:["Matches of {short}'s I've logged: {matches}. Matches of mine I've played: 0."]});
more('dev',{quiet:["Quiet one from {short}. The bowlers didn't even notice {he} was there. Neither did I."],general:["Checking in on {short}. Still {short}. Still here."]});
more('mate',{quiet:["Quiet one for {short}. {He} fielded at fine leg all afternoon and told a seagull about {his} technique."]});
more('lunch',{quiet:["Quiet day. Lunch was the main event. {short} agreed."]});
more('superfan',{quiet:["A quiet day. The Society has held a quiet meeting."]});
more('reg',{quiet:["Quiet match. I like a quiet match."]});
more('bot',{quiet:["AUTOMATED UPDATE: {short}: NOT MUCH. THIS BOT HAS ALSO DONE NOT MUCH TODAY. THIS BOT IS ON A BREAK."]});
more('kid',{quiet:["{short} didn't do much today. That's OK. I didn't do much today either."]});

more('mum',{re_superfan:["Thank you, Society. I'll be joining. Do I need a scarf?"],re_kid:["Alfie, love, go to bed. You have school."],re_any:["Please be nice. {He} reads these. {He} says {he} doesn't."]});
more('hype',{re_any:["Exactly. EXACTLY.","Finally. I've been saying it for years."],re_larry:["Larry, you'll see. You'll all see."]});
more('doom',{re_any:["Give it a week.","Enjoy it while it lasts. It won't last."],re_goblin:["The numbers are going the wrong way, Goblin. I don't need a spreadsheet to see it."],re_fan:["Don't get too attached."]});
more('goblin',{re_any:["I have the data on that.","Correct, to two decimal places."],re_fan:["Technically correct. My favourite kind of correct."]});
more('dev',{re_fan:["You lot will defend anything.","Calm down."],re_superfan:["How many members does the Society have? Asking for the census. One?"],re_doom:["Derek, even I think you need a holiday."],re_any:["Bold of you."]});
more('fan',{re_fan:["Exactly what I said!","Same. Same same same."],re_superfan:["Can I join the Society? I have a scarf and a voice."],re_club:["Up the {team}!"],re_mate:["Look after our {boy}!"],
re_lunch:["Never change, lunch man."],re_pies:["Pat, save me a pie."],re_reg:["Reg, you're a national treasure."],re_kid:["This child gets it."],re_gravy:["Wilf, mate, read the room."],re_bot:["Thank you, bot."],
re_oldpro:["In your day, mate, there was no internet. Bliss, honestly."],re_cordon:["Very sensible. Too sensible, if you ask me. I want chaos."]});
more('kid',{re_any:["{short} is the best and that's all I have to say. Also hello."],re_mate:["Can you get me {short}'s autograph? On a bat. Or a hand."]});
more('harold',{re_hype:["Neil, mate. Steady. {He}'s good."],re_doom:["Derek, cheer up. No, don't. You're the only one I agree with."]});
more('cordon',{re_doom:["It isn't over, Derek. It's one match. There's another one on Saturday."],re_hype:["Steady on, Neil. Let the {lad} breathe."]});
more('oldpro',{re_dev:["In my day we didn't have trolls. We had my uncle. Same thing."],re_goblin:["In my day the stats were a scorebook and a pencil."]});
more('prof',{re_hype:["Neil, my model agrees: {he}'ll be the greatest ever. My model also said it would rain yesterday."],re_doom:["Derek, my models agree with you. That should worry you."]});
more('reg',{re_lunch:["Lunch is fine. I'll be out with the roller while they eat."],re_gravy:["Gravy and grass don't mix. I've tried."]});
more('pies',{re_mum:["Mrs {short}, a free pie is waiting for you at Gate C. Don't tell anyone."],re_goblin:["Goblin, you can have the pie chart. You can't have a pie. Pies are for paying customers."]});
more('lunch',{re_mate:["Lunch, mate. Focus."]});
more('mate',{re_lunch:["Mate, you've eaten my yoghurt again."],re_any:["Ha. Classic.","Speak for yourself."]});
more('superfan',{re_hype:["The Society welcomes Neil as an honorary member. Neil was already a member. Neil is several members."],re_mum:["The Society would be honoured, Mrs {short}. Your scarf is ready."]});
more('bot',{re_hist:["DATE VERIFIED. FACT: UNVERIFIED. THIS BOT ENJOYED IT ANYWAY."],re_reg:["GRASS LENGTH LOGGED. THIS BOT HAS NO LAWN. THIS BOT WOULD LIKE A LAWN."]});
more('hist',{re_goblin:["The almanack has your number, Goblin. It's in the appendix."]});
more('gravy',{re_any:["Wilf's Gravy agrees with that. We agree with everyone. It's good for business."]});

more('fan',{threefor:["{nw} for {short}! I've put the good biscuits out. Not the very good ones.","{fig}. Lovely bowling.",
"{nw} wickets and a lot of glaring. The glaring wasn't in the scorebook. It should be."],
fifty:["{runs}! I clapped so long the cat left the room in protest.","Half-century for {short}. I've treated myself to a whole biscuit."],
cheap:["{runs} for {short}. Gone before the kettle boiled."],golden:["One ball. That was it. I've had longer sneezes."],
potm:["Player of the Match. I knew. I knew before the match."],wicketless:["No wickets today. Plenty of overs. The wickets are saving themselves for next week."]});
more('mum',{threefor:["{first} took {wkts} wickets. {He} was always good at getting people out. Of the bathroom, mainly."],fifty:["{runs} for {first}! Brenda asked if that's a lot. I said yes."],
potm:["Another Player of the Match for {first}! The little shelf is full. I'm getting a bigger shelf."],tidy:["{first} didn't give them many runs at all. {He} gets that from me. I never give anyone anything."]});
more('hype',{threefor:["{nw} wickets. {NW}. The batters will need counselling."],cheap:["{runs}. Short and sweet. Like a haiku."],
potm:["Player of the Match. They should rename the award after {him}. The {short}."],tidy:["Economy {econ}. A wall. A beautiful wall."]});
more('doom',{threefor:["{nw} wickets. {nwRest} batters got away with it. {nwRest}."],fifty:["Fifty. The halfway point to nothing in particular."],potm:["Player of the Match. Enjoy the mug. The bad match always comes after the mug."],
wicketless:["No wickets. Of course. The universe and I are aligned on this."]});
more('goblin',{threefor:["{nw} wickets for {short} ({fig}). Bowling average this season: going down. Down is good."],
fifty:["{short}: {runs} off {balls}. This fifty contained {fours} fours. I've filed it next to the other fifties."],
golden:["{short} out first ball. Average balls faced per innings: down by a lot. I'll be adjusting the y-axis."]});
more('cordon',{threefor:["{fig}. Good areas, good wrist, good captain. {nw} wickets is what happens when all three line up."],fifty:["{runs} from {short}. Patient start, sensible acceleration."],
cheap:["Out for {runs}. The good ones shrug it off by the time they've taken their pads off. Watch {his} pads."]});
more('harold',{threefor:["{nw} wickets. Against tail-enders, mostly."],potm:["Player of the Match? Robbery. The other lot's number nine was better."]});
more('dev',{threefor:["{nw} wickets. Somebody tell the batters they're allowed to hit it."],fifty:["Fifty. Didn't see that coming. Neither did {he}, by the look of it."],potm:["Player of the Match. Generous. Everyone else must have been injured."]});
more('oldpro',{fifty:["Fifty. In my day you raised the bat for fifty only if the captain asked. {He} never asked."],potm:["Player of the Match. In my day the man of the match got to sit in the front of the bus. That was it."]});
more('pies',{threefor:["{fig} for {short}. Wicket-pie correlation holding strong. {nw} wickets, {nw} pies to the man in the blue hat."],golden:["First ball. I hadn't even lit the oven. The oven took it personally."]});
more('kid',{threefor:["{short} got {NW}. I got {nw} too. {nw} biscuits."]});
more('mate',{threefor:["{nw} wickets for {short}. {He}'s now explaining {his} slower ball to anyone who'll listen."]});
more('post',{threefor:["{short} grabs {nw} as {team} tighten the screw"],fifty:["{short} hits a stylish {runs}"],cheap:["{short} falls cheaply for {runs}"]});
more('bot',{fifty:["AUTOMATED UPDATE: {short} REACHES 50. FIFTY DETECTED. ADJUSTING CELEBRATION TO HALF STRENGTH."],potm:["AUTOMATED: PLAYER OF THE MATCH: {short}. MUG COUNT INCREMENTED. SHELF CAPACITY: WARNING."]});

more('mum',{first5:["{first} got {nw} wickets! {His} first five-wicket day. I've put the ball {he} used in the fruit bowl."],firstpotm:["{first} is Player of the Match for the first time! I've phoned {his} grandma. She thought it was a quiz show."],
tenfor:["{first} got ten people out in one match. TEN. I hope they all had a nice lunch at least."],fastest:["{first} has done {his} fastest {fastWhat} ever. {He} was always quick. Quick out of the door, mostly."]});
more('hype',{first5:["First five-for. Hall of Fame, please."],firstwkt:["First wicket. The first of five thousand. I've done the maths."],
tenfor:["TEN WICKETS. Ten. {He} did everything."],milestone:["Another milestone. {He}'s basically all milestones now. A walking milestone."]});
more('goblin',{first50:["First fifty for {short}: {runs} ({balls}b). I've waited {matches} matches for this cell."],firstpotm:["First Player of the Match for {short}. I've started a new column. I won't need to start it again."],
wkts_mile:["{mile} wickets. I've plotted how they fell."],caps_mile:["{mile} caps. I have {his} caps-per-season graph. It goes up."]});
more('cordon',{first5:["First five-for for {short}. The first is the hardest. After that you know you can."],firstwkt:["First wicket. Always special. I remember mine."],
tenfor:["Ten in the match. You need skill, stamina, and the captain to forget you're tired. All three, today."],fastest:["Fastest {fastWhat} of {his} career: {fastBalls} balls. Clean hitting, no slogging."]});
more('fan',{first50:["FIRST FIFTY for {short}! I've saved the date."],firstwkt:["First wicket! {He}'ll never forget it. I'll never forget it."],
caps_mile:["{mile} caps for {short}. I've made a little hat chart. It's mostly hats."],wkts_mile:["{mile} career wickets for {short}! I've done a little lap of honour. Round the coffee table."],tenfor:["TEN wickets in the match. I've run out of superlatives. I've started making up words."]});
more('oldpro',{first5:["First five-for. In my day your first five-for came with a tie."],fastest:["Fastest {fastWhat}: {fastBalls} balls. In my day the fastest anything was the captain leaving before the washing-up."]});
more('bot',{first5:["AUTOMATED: FIRST FIVE-WICKET HAUL: {short}. ACHIEVEMENT UNLOCKED. THIS BOT HAS ADDED A SMALL TROPHY ICON."],milestone:["AUTOMATED: MILESTONE REACHED BY {short}. THIS BOT HAS UPDATED THE MILESTONES TABLE. THE TABLE IS GROWING."]});
more('dev',{firstpotm:["First Player of the Match. Somebody had to get it eventually."],milestone:["Another milestone. They'll be giving {him} one for turning up next."]});

more('goblin',{oddball:["New line in my ODDBALLS tab for {short}: {odd}. It's my favourite tab.","{short}, {odd}. Not the record anyone wanted, but it's a record, and I've written it down."]});
more('bot',{oddball:["AUTOMATED UPDATE: ODD RECORD FOR {short}. {odd}. FILED UNDER ODDBALLS."]});
more('hist',{oddball:["The almanack keeps a page for odd records. {short} is on it now: {odd}."]});

more('fan',{otd:["I was there for {pastWhat} against {pastOpp}, season {pastSeason}. Well. I was watching."],cb_promise_kept:["{He} said it. {He} did it. I've said things."]});
more('hist',{otd:["The almanack recalls: season {pastSeason}, {pastWhat} against {pastOpp}. The page still has a tea ring on it. A historic tea ring.","Season {pastSeason}: {pastWhat}, {short} against {pastOpp}. Unforgettable. We wrote it down anyway."]});
more('goblin',{cb_again:["Another duck against {opp}. Ducks against {opp}, career: I have a cell for it. The cell isn't happy."],cb_promise_kept:["Said \"{quote}\". Delivered. Promises kept this career: rising."],
otd:["From the archive, season {pastSeason}: {pastWhat} against {pastOpp}. Still my favourite row in that sheet."]});
more('hype',{cb_hundred_again:["Another hundred against {opp}. {He} owns {opp}. Has the deeds."],cb_promise_kept:["Said \"{quote}\". Then did it. A fortune teller."]});
more('doom',{cb_promise_broken:["{He} said \"{quote}\". I said it wouldn't happen. It didn't happen."],cb_hundred_again:["Another hundred against {opp}. They'll remember. They'll come back angrier."]});
more('mum',{cb_ground:["{first} is back at {pastGround}. Last time it was {pastWhat}. I've told {him} to take {his} lucky socks."],
cb_promise_kept:["{first} said {he} would do it and {he} did. {He} always did, as a {boy}. Except the washing-up."]});
more('harold',{cb_again:["Another duck against {opp}. {He} shouldn't be allowed to play {opp}."],cb_ground:["Back at {pastGround}. Last time: {pastWhat}. I'm predicting the same again."]});
more('prof',{pred_flop:["Prediction for {nextOpp}: {short} goes cheaply. I'm putting my reputation on it. My reputation is available at a discount."],
pred_ton:["Prediction: runs for {short} against {nextOpp}. Many runs. My confidence: high."],
pred_win:["Prediction: {team} beat {nextOpp}. A win."],
pred_loss:["Prediction: a defeat against {nextOpp}. Sad, but I've seen the numbers. I've seen them from a distance."],
pred_five:["Five wickets for {short} against {nextOpp}. I can see it now. I'm looking at a blank wall."],
pred_none:["No wickets for {short} against {nextOpp}. A dry day. I can taste it."],
pred_right:["I called it against {predOpp}. Called it! First time in a while."],
pred_season:["Season {season}: {team} will struggle. Struggle is my word for the season. Last season's word was also struggle."]});

more('reg',{weather_cloudy:["Clouds over {groundShort}. Not rain clouds."],weather_humid:["Sticky at {groundShort}. Grass loves it. Bowlers love it."],
weather:["Conditions at {groundShort}: fine. I'd have done it differently."],
ground_westville:["Westville Oval. Short boundary on the leg side. I measured it once."],ground_docks:["Docks Park. The tide comes up to the third-man boundary at certain times of year. Not a joke."],
ground_grand:["The Grand. Their groundsman wears a tie to mow. I respect it."],ground_village:["Lower Dozing Green. Slopes downhill, lunch is uphill. Everyone arrives at tea out of breath."],
ground_beach:["Bluebottle Bay Oval. Sea breeze across the ground. The swing bowlers like it."],ground_megabowl:["The Megabowl. Their roller has a name. And a parking space."],
ground_koppie:["Koppie Park. Fast outfield."],ground_snowline:["Snowline Oval. They mow it with a scarf on. I have nothing but respect."],
ground_cay:["Driftwood Cay. Sand blows in off the beach and gets into everything. Lovely place, though."],ground_fort:["Old Fort Esplanade. The walls are four hundred years old. The pitch is younger."],
ground_mirage:["The Mirage Arena. The pitch is grown in a hall next door and wheeled in. I'm not saying it's wrong."],
ground_patang:["Patang Park. One kite came down on the square in a final once. Groundsman there still has the string."]});
more('fan',{weather_cloudy:["A bit cloudy at {groundShort}. Perfect. No sunburn, no glare, no excuses."],weather_humid:["Muggy at {groundShort}. I have the window open and the cricket on."],dew:["Dew at {groundShort}. The ball will be slippery. So will my grip on reality by the last over."],
ground_westville:["Back at Westville Oval! Where it all began."],ground_grand:["The Grand! Proper ground."],
ground_megabowl:["The Megabowl. Biggest ground in the world. I'd get lost going to the toilet."],ground_beach:["Bluebottle Bay Oval. Cricket by the sea. What a time to be alive."]});
more('mum',{weather_cloudy:["Cloudy at {groundShort}, {first}. Take the sweater. You never take the sweater."],ground_westville:["{first} is at Westville Oval. I used to sit by the scorebox with a flask. I still have the flask."]});
more('goblin',{ground_koppie:["{short} at Koppie Park. Bounce data for this ground: lovely. I have a tab just for its bounce."],ground_grand:["The Grand: {short} has played there before. Numbers: I have them. Of course I have them."],
weather_humid:["Humidity at {groundShort} today: high. Swing data on humid days: tasty. I've plotted it."]});
more('hist',{ground_westville:["Westville Oval, est. a long time ago, when the pavilion was a shed and the shed was a hedge."],ground_docks:["Docks Park: once a dock, and before that the sea."],
ground_koppie:["Koppie Park: the almanack's photograph of it is mostly sky."],ground_patang:["Patang Park: named for the kites. The almanack has a kite in it."],
ground_fort:["Old Fort Esplanade: the oldest walls in the almanack. The almanack has a crush on them."],ground_snowline:["Snowline Oval: abandoned once due to a mountain goat. The goat wasn't out."],
ground_cay:["Driftwood Cay: the almanack notes one match where the tide took the boundary rope. It was given four."],ground_beach:["Bluebottle Bay Oval: home of the longest tea interval on record. Swimming was involved."]});
more('pies',{ground_grand:["{short} at The Grand. Their pies are fancy."],ground_megabowl:["The Megabowl. They sell four hundred thousand pies a match. I sell {pies}."]});

more('fan',{awards_none:["Nominated for {awardCat} and robbed. In broad daylight. In a ballroom."],signed_dom:["{short} has a contract with {team}! I've read it."],
signed_central:["Central contract for {short}. The whole country is paying {him}."],callup:["Another call-up for {short}! I've run out of flags. I've started drawing flags."]});
more('mum',{awards_none:["{first} was up for {awardCat} and didn't get it. They gave it to somebody else's {son|daughter}. That's all I'll say."],signed_central:["{first} is paid by the whole country now. I hope the country remembers to call {him}."]});
more('goblin',{awards_none:["Nominated for {awardCat}, didn't win. Vote share: I don't have it. I'd like it."],signed_central:["Central contract for {short}. Cost per run: I'll have it by the end of the season. Watch this space."]});
more('doom',{signed_dom:["A contract with {team}. Signed. Sealed."],callup:["Called up. Up is the first half of up and down."]});
more('club',{signed_dom:["{team} are pleased to confirm {name} has signed. Pre-season starts soon. The kit is in a bag."]});
more('post',{signed_central:["{short} handed national central contract"],awards_none:["Award snub for {short}"]});
more('harold',{awards_none:["Didn't win {awardCat}. {He} should have won. {He} shouldn't even have been there."]});
more('hype',{signed_dom:["{team} have signed {short}. Smartest thing {team} have ever done."]});

more('fan',{rv_respect:["{rival} has retired. I won't miss {rival.him}. I'll miss hating {rival.him}."],rv_faded:["{short} and {rival} haven't played each other for ages. I miss the drama. I've started watching soaps."],
rv_farewell:["Even {rival} said something nice about {short}. I need to sit down. I'm sitting down."]});
more('mum',{rv_respect:["That {rival} has retired. I hope {rival.he} has a nice time."],rv_farewell:["That {rival} said something nice about {first}. I've decided to forgive {rival.him}."]});
more('doom',{rv_respect:["{rival} retires. Rivals go."]});
more('goblin',{rv_respect:["{rival} retires. The head-to-head sheet is closed. I've printed it."]});

more('goblin',{w_milestone:["{star} has passed another landmark. My spreadsheet on {star} is now longer than my spreadsheet on me. I don't have one on me."]});
more('fan',{w_milestone:["{star} has done something big. Well done, {star}. Not as big as {short}."],w_dropped:["{star} has been dropped. Poor {star}. I don't know {star}."]});
more('oldpro',{w_dropped:["{star} dropped. In my day we found out we were dropped when somebody else turned up in our shirt."],w_milestone:["{star} reaches a landmark. In my day landmarks were for ships."]});
more('wire',{w_milestone:["{star} reaches another landmark.","{text}"]});
more('hist',{world:["The almanack notes: {text}"]});

more('reg',{career_start:["A {short} at {club0} again. I remember {legacy}. I still have {legacy.his} footmarks in a drawer."]});
more('hist',{career_start:["On this day: {name} joins {club0}. The almanack has turned back to the {legacy} pages. Same club, same surname."]});
more('oldpro',{career_start:["Another {short} at {club0}. I played against {legacy}. {legacy.He} got me out."]});
more('hype',{career_start:["The new {legacy}. Better than {legacy}. I haven't seen {him} play yet."]});
more('doom',{career_start:["Another {short}. It ended last time."]});
more('goblin',{career_start:["New file opened: {name}. Linked to the {legacy} file. The {legacy} file is very big."]});


more('fan',{purchase:["{short} has bought {item}. I've bought a new umbrella. We both have something to show off.",
"Saw that {short} has bought {item}. I hope {he}'s very happy with it. I hope it's insured.",
"{item}. For {amount}. I could have had a new kitchen.",
"{short} has treated {himself} to {item}. Lovely. I've treated myself to the good biscuits.",
"{amount} on {item}. I'm not jealous. I'm a little bit jealous."],
sponsor:["{short} is with {brand} now. I've looked them up. They make bats.",
"{brand} have signed {short}. I'll be buying a {brand} bat for my nephew. He's forty."],
sponsor_dropped:["{brand} have dropped {short}. Their loss. I've thrown away my {brand} keyring.",
"No more {brand} for {short}. I never liked the stickers. I liked the stickers.",
"{brand} have let {short} go. I'm writing a strongly worded letter. I'm on the third draft."]});
more('mum',{purchase:["{first} has bought {item}. I said what do you need that for. {He} said Mum.",
"{first} spent {amount} on {item}. I bought {his} first bat second-hand for the price of a sandwich. It had a crack."],
sponsor:["{first} is being paid by {brand} to use their bat. I paid for every bat until {he} was nineteen. Where's my sticker."],
sponsor_dropped:["{brand} have let {first} go. I've written to them."]});
more('kid',{purchase:["{short} bought {item}!!! When I grow up I'll buy {item} too. And a trampoline."],
sponsor:["{short} has {brand} stickers on {his} bat now!!! I put {brand} stickers on my bat. I drew them."],
sponsor_dropped:["{brand} don't want {short} any more?? Then I don't want {brand} any more. I've rubbed the pen off my bat."]});
more('teen',{purchase:["{short} has bought {item}. Cool. Not as cool as it would have been when I was eleven."]});
more('grown',{purchase:["{short} bought {item}. I remember when a sensible hatchback was big news."]});
more('hype',{purchase:["{short} has bought {item}. Every great has bought {item}."],
sponsor:["{brand}. The bat makers of the future have signed the future of batting. The future has stickers on."],
sponsor_dropped:["{brand} have dropped {short}. In ten years {brand} will be a museum about this mistake. I'll be the tour guide."]});
more('doom',{purchase:["{item}. That's how it starts. First {item}, then the slump.",
"Spent {amount} on {item}. Should have spent it on a forward defence."],
sponsor_dropped:["{brand} have dropped {him}. Sponsors always know first. They can smell a bad season coming."]});
more('pies',{purchase:["{short} has bought {item}. That's {amount}. I've done the maths."],
sponsor:["{brand} have signed {short}. Pat's Pies has also signed {short}. Verbally."],
sponsor_dropped:["{brand} have let {short} go. Pat's Pies never lets anyone go. Some of the regulars have tried."]});
more('prof',{purchase:["{short} has bought {item}. My models predicted this purchase."],
sponsor:["{brand} sign {short}. I predicted this."],
sponsor_dropped:["{brand} drop {short}. I predicted this wouldn't happen. Bold of it to happen anyway."]});
more('reg',{purchase:["{short} has bought {item}. Lovely for {him}. Could {he} buy the club a new roller."]});
more('bot',{sponsor:["AUTOMATED: SPONSORSHIP DETECTED. ATHLETE: {short}. BRAND: {brand}."],
sponsor_dropped:["AUTOMATED: {brand} PARTNERSHIP TERMINATED. STICKER STATUS: REMOVED. THIS BOT WILL MISS THE STICKERS."]});
more('hist',{purchase:["On this day a cricketer bought {item}. The almanack doesn't judge. The almanack records."]});
more('gravy',{purchase:["{short} has bought {item}. Wilf's Gravy is available in all good shops, and in the bad ones."],
sponsor_dropped:["{brand} have dropped {short}. Wilf's Gravy never drops anyone. Wilf's Gravy is too thick to drop."]});
more('goblin',{purchase:["Purchase logged: {item}. {short}'s spending is now its own spreadsheet. The spreadsheet has a spreadsheet."],
sponsor:["{brand} deal confirmed. Batting average with a bat sponsor: to be calculated. I've opened a new tab."],
sponsor_dropped:["{brand} out. The sponsored years are now a closed data set. I've laminated it."]});
more('cordon',{purchase:["{short} has bought {item}. In my day you bought one bat and it had to last you ten years."],
sponsor:["A {brand} deal for {short}. In my day the sponsor was the man who ran the chip shop."]});
more('harold',{purchase:["{item}?! That's the end of {short}. The great ones don't buy {item}."],
sponsor_dropped:["{brand} drop {short}. Called it. I call everything, eventually."]});
more('oldpro',{purchase:["{item}. In my day a big purchase was a pie and a bus ticket home."],
sponsor:["Paid to use a bat. We paid to use the bat. It was the club's bat."],
sponsor_dropped:["Dropped by {brand}. In my day a bat maker dropped you by not ringing. Now they email."]});
more('post',{purchase:["{short} in {amount} spending spree"],sponsor_dropped:["BAT MAKER CUTS TIES: {brand} drop {short}"]});
more('wire',{sponsor:["{short} signs a bat sponsorship with {brand}."],sponsor_dropped:["{brand} end their sponsorship of {short}."]});
more('dev',{purchase:["{item}? With what form? Oh, the money form."],sponsor:["{brand} must be desperate."],
sponsor_dropped:["{brand} finally watched the batting. Took them a while."]});
more('superfan',{purchase:["{short} bought {item}!!! I'm saving up for the same {item}. It'll take forty years."]});
more('mate',{sponsor:["{short} has a {brand} deal. {He}'s given us all a sticker."],
sponsor_dropped:["{brand} have dropped {short}. {He}'s asked for the sticker back. We aren't giving the sticker back."]});
more('club',{purchase:["Congratulations to {short} on {item}. The club would also accept a new sightscreen. No pressure."],
sponsor:["Congratulations to {short} on the {brand} deal. The club shop now stocks one {brand} bat. It's the display one."]});
more('lunch',{purchase:["{short} bought {item}. Did {he} buy lunch. {He} didn't buy lunch."],sponsor:["{short} has a {brand} deal. Does {brand} do lunch. Asking for the team."]});



more('kid',{autograph:["{short} SIGNED MY CAP after the game at {ground}!!! {He} asked my name and spelled it right. I'm never washing the cap.",
"I asked {short} for {his} autograph at {ground} and {he} said yes. Mum took a photo. I blinked."],
birthday:["It's {short}'s birthday!!! I made {him} a card. It has a bat on it."],
walked:["{short} walked even though the umpire said not out. My dad says that's what proper cricketers do. I'm going to walk too."],
stayed:["{short} didn't walk. My dad went quiet. I'm still {his} biggest fan."]});
more('teen',{autograph:["A kid got {short}'s autograph at {ground}. I got {his} autograph when I was that kid. Still got it."],
birthday:["Happy birthday {short}. I made you a card once. It had a cake on it."],
walked:["{short} walked. Didn't wait for the finger."]});
more('grown',{autograph:["A kid asked {short} for an autograph at {ground} today. Years ago that kid was me. {He} was kind then too."],
birthday:["Happy birthday to {short}. I've been posting this every year since I was eight. I see no reason to stop."]});
more('fan',{autograph:["A little lad asked {short} for {his} autograph at {ground}. {short} signed the programme, the cap and the lad's dad's arm.",
"After the game at {ground}, {short} stayed for the kids by the fence. Every one of them. The stewards gave up at seven.",
"Saw {short} sign a kid's scorecard at {ground}. The kid looked at it like it was a gold medal."],
birthday:["Happy birthday {short}! I've made a cake. It's in the shape of a bat.",
"It's {short}'s birthday. The scoreboard didn't say so. I've written to the scoreboard."],
walked:["{short} walked. The umpire said not out and {he} walked anyway. I had to sit down.",
"A thin edge, not given, and {short} walked. That's the game I grew up with."],
stayed:["{short} stayed. {He} hit it. We all saw it.",
"Not walking for that one is a choice. I'll be choosing to support {him} quietly for a while."]});
more('mum',{autograph:["A boy asked {first} for {his} autograph today. I have {his} first autograph on the fridge. {He} was four."],
birthday:["Happy birthday to my {boy}. I sent a cake to the ground. The team ate it before {he} got there.",
"{first} is another year older today. I have the photos from every birthday. The cricket ones are all blurred."],
walked:["{first} walked. {He} was always honest. {He} told me about every window {he} broke."],
stayed:["{first} didn't walk. I've rung {him}. {He} knows why I've rung {him}."]});
more('club',{autograph:["Lovely to see {short} with the young fans at {ground} today. Same {lad} who used to ask our captain for his."],
birthday:["Happy birthday to {short} from everyone at the club. There's cake in the pavilion. {He} isn't here."],
walked:["Proud of {short} today. The spirit of cricket, from a {lad} who learned it here."]});
more('mate',{birthday:["Cake in the dressing room for {short}. The physio cut it with a stump."],
walked:["{short} walked. Hit it, knew it, went. The rest of us looked at our shoes."],
stayed:["{short} stood there like a lamppost. Bold. Not sure the dressing room agreed."]});
more('post',{walked:["THE WALK OF THE SEASON: {short} walks for an edge nobody else heard"],stayed:["STAYING PUT: {short} stands {his} ground after missed edge at {ground}"]});
more('cordon',{walked:["{short} walked. In my day half the side walked and the other half waited. I was in the other half."],
stayed:["{He} hit that. {He} knows {he} hit that. The umpire will be told by the replay, and so will everyone else."]});
more('harold',{walked:["Walking is naive. Walking is also right. I'm furious about both."],stayed:["{short} didn't walk. Disgraceful. Also, technically, allowed."]});
more('dev',{walked:["Walked when {he} didn't have to? Must be a mistake."],stayed:["Didn't walk. Finally {he} does something I'd do."]});
more('hist',{walked:["On this day {short} walked for a thin edge the umpire missed at {ground}. The almanack has added a small star."],
autograph:["On this day a kid at {ground} got {short}'s first autograph as Player of the Match. The almanack has a copy. The kid has the original."]});
more('goblin',{walked:["Walks recorded for {short}: one. Umpires thanked: one. My spreadsheet has a new column."],
birthday:["{short}'s birthday. Career runs on {his} birthday: to be calculated. I've opened a new tab."]});
more('hype',{walked:["{short} walked. Every great walks. I said that before {he} did it."],
autograph:["That kid at {ground} has the first {short} autograph a Player of the Match ever signed. Future museum piece. I've offered him a biscuit for it."]});
more('doom',{stayed:["Didn't walk. That's how it starts. Seen it before."],birthday:["Another year older. The hamstrings know. Happy birthday though."]});
more('reg',{birthday:["Happy birthday {short}. I have mown a candle into the outfield. You'll need a helicopter to see it."]});
more('pies',{birthday:["Happy birthday {short}. One candle in a cheese and onion pie at Gate C. Not our best idea."]});

more('wire',{youngest:["RECORD: {short} becomes the youngest ever to play for {nation}. Aged fifteen.","{nation} have capped a fifteen-year-old. {short} is the youngest ever to play for them."]});
more('post',{youngest:["YOUNGEST EVER: {short}, fifteen, capped by {nation}"]});
more('goblin',{youngest:["Youngest ever {nation} international: {short}. The previous youngest was older. I've checked."]});
more('harold',{youngest:["Fifteen. FIFTEEN. In my day fifteen-year-olds carried the drinks."]});
more('mum',{youngest:["{first} is the youngest ever to play for {nation}. {He} still has homework. I've told the coach."]});
more('kid',{youngest:["{short} is only a bit older than me and {he} plays for {nation}. I'm starting tomorrow. After school."]});
more('oldpro',{youngest:["Fifteen and capped. At fifteen I wasn't allowed in the pavilion. I'm still not, actually."]});





var ADDED=[];
function grow(r,o){for(var k in o)o[k].forEach(function(t){ADDED.push(t);});more(r,o);}


grow('fan',{giant:["{runs}. I've had to sit down. I was already sitting down.","{runs} for {short}. I've rung everyone I know. Twice.",
"{runs}! I'll be telling my grandchildren about this. I'll be telling them every day."]});
grow('mum',{giant:["{runs} for {first}! Come home and have a proper meal, love. You've earned it."]});
grow('hype',{giant:["{runs}. Best innings in the history of the sport. I've checked the history."]});
grow('doom',{giant:["{runs}. {He}'ll never do that again. That's the trouble with a day like this."]});
grow('goblin',{giant:["{runs} for {short}. I've had to make the highest-score column wider."]});
grow('post',{giant:["HISTORY: {short} makes {runs} against {opp}","{short}'s {runs}: the biggest innings anyone at {groundShort} has seen"]});
grow('bot',{giant:["AUTOMATED UPDATE: {short} {runs}. VALUE NOT FOUND IN ANY TABLE. TABLE EXTENDED."]});

grow('fan',{season_start:["Season {season}. Fixture list printed, folded, and in my wallet.","First match of the season this weekend. I've checked the forecast eleven times.",
"New season, new seat. Same row, three seats along. It gets the afternoon sun.","Season {season} and {short} is still here, and so am I.",
"Bought the new shirt. It's the same as last year's but the collar is a different blue.","Pre-season friendly today. I watched it like it was a final."]});
grow('doom',{season_start:["Season {season}. I've lowered my expectations. They can go lower.","New season. Same old worries, in a new order."]});
grow('cordon',{season_start:["Season {season} for {short}. The real test is the second half of it, when the legs get tired."]});
grow('fan',{
threefor:["{fig} for {short}. I've written it on the kitchen calendar, in pen. Pen is for important things.",
"{nw} wickets for {short}. The cat watched the whole spell. The cat has never watched anything.",
"{fig}. I've explained to my neighbour what a three-for is. My neighbour has gone back inside.",
"{nw} wickets. I clapped each one at the window. The window cleaner took a bow.",
"{fig} from {short}. Tidy. Like a cutlery drawer after a good sort-out.",
"{nw} wickets, {nw} cups of tea. I'm now mostly tea.",
"{fig}. {short} bowled like {he} had a train to catch.",
"{nw} for {short}. I told the whole bus. The bus driver gave a little toot."],
press_provocative:["\"{quote}\". {short} said it, I clapped it, the cat looked worried.",
"Our {lad} has told the papers \"{quote}\". I've said it to the man at the newspaper stall as well.",
"\"{quote}\". Spicy. I've had to sit down with a biscuit.",
"{short} has stirred the pot. I'm all for it.",
"\"{quote}\". I'd never say that out loud. I'd think it very loudly, though.",
"A man at work said {short} was out of order. We're not speaking.",
"\"{quote}\". Put it on a tea towel. I'll buy six."],
press_confident:["{short} says {he}'s ready. I say {he} was born ready. Born late, actually, but ready.",
"Confidence like that should be bottled. I'd keep it next to the jam.",
"{He} said {he} would do well. I've already bought the scarf.",
"I love a confident answer. I'd like to see the bat back it up.",
"{short} believes in {himself}. I believe in {short}. My husband believes the weather forecast.",
"Big words from {short}. Lovely words."],
won_big:["Won {margin}. I put the radio on in the garden so the tomatoes could hear.",
"{team} won {margin}. I rang my sister. She already knew.",
"That was so one-sided they should have played it on a slope.",
"Won {margin}. {opp} were very gracious about it. They didn't have a lot of choice.",
"A thumping. I've seen closer games in the school playground.",
"Won {margin}. I told the postman. The postman says well done to everybody.",
"Big win. Opened the special biscuits. The tin with the lighthouse on it."]
});
grow('lunch',{snack:["Snack review: {snack}. The texture was a journey. The journey was short.",
"Had {snack} at the drinks break. The physio said \"not ideal\". The physio has never been this hungry.",
"{snack}. That was the whole menu today. I've written to the committee.",
"Somebody left {snack} on my kit bag. I ate it. If it was yours, it was lovely.",
"{format} day, so: {snack}. I've learned to be grateful. I haven't learned to be full.",
"Today's {snack}: four out of ten. Docked two points for the wrapper, which fought back.",
"{short} gave me half of {snack}. That's what a team-mate is. Write that down.",
"I'd like to thank {snack} for getting me through the last ten overs."]});
grow('post',{
press_provocative:["\"{quote}\": {short} lights the fuse","NO HOLDING BACK: {short} lets rip",
"{short}: \"{quote}\". The other dressing room is said to be \"reading it closely\"","THE GLOVES ARE OFF: {short} speaks",
"BOLD WORDS: {short} turns up the heat","TALKING POINT: {short} on the record, and on the attack",
"{short} REFUSES TO HOLD BACK: \"{quote}\""],
press_headline:["FROM OUR CORRESPONDENT: {headline}","STOP PRESS: {headline}","{headline} (reaction, analysis and a crossword, inside)",
"LATE EDITION: {headline}","WHAT THEY SAID: {headline}","{headline} (continued on the back page, then the inside back page)",
"{headline} (picture: our photographer, who was very nearly in the way)"]
});
grow('prof',{
pred_wrong:["{pred} against {predOpp}, I said. I've reviewed the match myself and found it to be incorrect.",
"My model gave {pred} against {predOpp}. The model has been sent to its room.",
"Wrong about {predOpp}. I remain the leading expert on what nearly happened.",
"That's {predWrong} wrong now. I prefer to call them early results from a long experiment.",
"I predicted {pred}. The players did something else entirely, without consulting me. Again.",
"Against {predOpp} I was, technically, wrong. Emotionally I was right. I'm writing a paper on the difference.",
"Another miss: {pred} against {predOpp}. My colleagues say I should stop. My colleagues have never been on television.",
"I said {pred}. In my defence, I said it with great confidence, which is most of the job."],
press_provocative:["{short}'s answer was provocative. I predicted humble. I was, as ever, nearly right.",
"A bold statement from {short}. My analysis suggests it'll either work or not work.",
"I've studied the quote closely. It has words in it. Several of them were aimed at me, I think.",
"\"{quote}\". In thirty years of expertise I've never heard anything like it. I've also never been right.",
"Psychologically, \"{quote}\" is what we experts call \"a lot\". I'll be writing it up for the journal."]
});
grow('harold',{press_provocative:["\"{quote}\". FINALLY. Somebody in this game with a pulse.",
"I've been saying \"{quote}\" for years. {short} says it once and it's news.",
"Give {short} a microphone every day. Give the rest of them a cup of tea and a nap.",
"\"{quote}\". Controversial? Good.",
"This is what the game needs. {short}, talking. Less bowling, more talking.",
"\"{quote}\". Absolutely right or absolutely wrong. Either way, I'm delighted."]});
grow('dev',{
cb_promise_broken:["Remember \"{quote}\"? {runs}. I remember.",
"\"{quote}\". Bold. Then {runs}.",
"Promises, promises. {runs} of them, apparently.",
"Got the screenshot of \"{quote}\" ready for every time {he} walks out. Today it fits nicely.",
"\"{quote}\" against {runs}. One of these is a lot smaller than the other.",
"Said {he} would. Didn't. Classic."],
press_provocative:["\"{quote}\". From a {man} with a season rating of {avg}. Sure.",
"Lots of chat. Let's see the bat do some talking. It's been very quiet.",
"\"{quote}\". Mate, I've seen your scorecards.",
"Strong words from a player averaging {avg}.",
"Keyboard warrior? Me? {short} is the one talking to newspapers.",
"\"{quote}\". Typed it into a calculator. It came out as nought."]
});
grow('doom',{press_provocative:["\"{quote}\". That's it. That's the end of everything.",
"{He}'s poked the bear. The bear will win. The bear always wins.",
"Never say things to newspapers. Newspapers remember. Newspapers are forever.",
"\"{quote}\". I give it three days before this comes back to bite us.",
"Lovely quote. It'll look lovely framed in the museum of our collapse.",
"{He} said \"{quote}\". That'll be on the opposition's dressing-room wall by tonight."]});
grow('hype',{threefor:["{fig}. Mark my words: they'll name a stand after {short}. Then a town.",
"{nw} wickets. I've seen the future and it's {short} with the ball, for ever.",
"{fig}. Best figures I have ever seen. I say that every time.",
"{nw}-for. Hall of Fame. I'm inducting {him} myself, in my kitchen, tonight.",
"{fig}. If the selectors aren't watching I'm sending them the clip. And a letter.",
"{nw} wickets and I've already ordered the commemorative mug."]});
grow('mum',{press_provocative:["{first} has been in the papers saying things. I've rung {him}. {He} didn't pick up.",
"\"{quote}\". I didn't teach {first} to talk like that. I taught {him} to write thank-you letters.",
"I've cut out what {first} said and put it in the scrapbook, under a sticky note that says \"we'll discuss this\".",
"{first} told the newspapers \"{quote}\". Your grandmother has asked me to say she's very proud and very cross.",
"Some people have been unkind about what {first} said. Some people can come and say it to my face. At the shops.",
"{He} gets the talking from me. I once told a netball umpire exactly what I thought. It was a long walk home."]});





grow('fan',{
won:["We won! I told everyone in the lift. Two people. Both very happy for me.",
"Win. I've watched the last ball four times. It ends the same way every time. Lovely.",
"We won. The scorecard is on the fridge, next to the good drawings.",
"Beat {opp}. My phone has more messages than on my birthday.",
"{team} win! I sang in the car with the windows up. Then I put them down and sang again.",
"A win. I'm making the good tea. The tin I only open for visitors.",
"Won. My neighbour heard me shout. She's asked me to shout a bit less next time.",
"We won! I've already started worrying about the next one. That's how I enjoy things."],
lost:["Lost to {opp}. I've switched my phone off. I switched it back on to post this.",
"Beaten. I'm eating my dinner standing up. I don't know why. It feels right.",
"{team} lost. I'll be fine by the morning. By lunch at the latest.",
"Lost. I'm going to clean the whole kitchen now. It always helps.",
"Beaten by {opp}. We'll get them next time. I've written \"next time\" on the calendar.",
"A loss. The cat sat on my lap without being asked. It knows.",
"We lost. I've put the shirt in the wash. It needed it anyway."],
won_close:["Won {margin}. My hands are still shaking. I've given up on the tea.",
"We won {margin}. I didn't breathe for the last over. I'm breathing now. Loudly.",
"Won {margin}! I hid behind the sofa for the last three balls. The cat was already there.",
"Won {margin}. Too close. Next time I'd like to win by more, for my health.",
"Won {margin}. I've aged a year since lunch. Worth it."],
lost_close:["Lost {margin}. One more run. One. I'd have run it myself.",
"Lost {margin}. I keep checking the score in case it's changed. It hasn't.",
"So close. I've gone for a long walk to calm down. I'm still on it.",
"Lost {margin}. I was sure we had it. My tea went cold while I was sure.",
"Lost {margin}. That one will keep me up tonight. And tomorrow night."],
lost_big:["Beaten {margin}. I'm not going to talk about it. I've talked about it twice already.",
"Heavy defeat. I watched every ball anyway. That's what fans are for.",
"Beaten {margin}. We'll learn from this. I've learned to look away sooner.",
"A big loss. I've put the kettle on. It's the only thing in this house that's working."],
won_big:["Won {margin}. I didn't need to watch the end. I watched the end.",
"A big win. I've rung everyone I know. Some of them twice.",
"Won {margin}. Easy. I don't trust easy, but I'll enjoy it.",
"Won {margin}. I kept waiting for it to get close. It never did. Lovely."],
threefor:["{nw} wickets for {short}. I've told the family group chat. Even my uncle replied.",
"{fig}. {short} kept hitting the same spot. I can't park in the same spot twice.",
"{nw} wickets! I jumped up and hit my head on the lampshade. Worth it.",
"{fig} for {short}. Every batter looked surprised. {short} didn't.",
"{nw} for {short}. I'm buying {him} a cake. If {he} doesn't want it, I'll eat it for {him}."],
press_provocative:["\"{quote}\". I read it out to the whole office. Then I went back to my desk very quickly.",
"{short} has said \"{quote}\". I'm hiding behind a cushion, but I'm proud.",
"\"{quote}\". Bold. Now {he} has to back it up. No pressure.",
"\"{quote}\". My sister says that's cheeky. She's right. I love it.",
"{short} said \"{quote}\" to the papers. I've cut it out and stuck it on the fridge."],
press_confident:["{short} says {he}'s ready. I've been ready since breakfast.",
"Confident words from {short}. I'm confident too, and also very nervous.",
"{He} says {he}'ll score runs. I've cleared a space on the fridge for the scorecard.",
"{short} believes in {himself}. Good. I believe in {him} more, but that's my job.",
"Big talk from {short}. I like big talk when it comes with big runs."],
fifty:["Fifty for {short}! I clapped in the supermarket. A lady clapped too. She didn't know why.",
"{runs} for {short}. I've saved the highlights to watch again at bedtime.",
"Fifty! I stood up for it. My knees made more noise than the crowd.",
"{runs} from {short}. I sent a thumbs-up to the family chat. Everyone sent one back. Even Dad."],
catch:["Caught by {short}! I caught my phone as it fell off the sofa at the same time. Two catches.",
"{short} took a catch. I stood up to cheer and the cat took my seat.",
"Brilliant catch from {short}. I'd have dropped it, then said sorry to everyone.",
"{short} held on. I didn't breathe until the ball was in {his} hands."],
potm:["Player of the Match for {short}. The photo is going on the wall, next to the last one.",
"Player of the Match! I'd give {him} two awards if I was in charge. I'm not in charge.",
"{short} is Player of the Match. I'm Proudest Fan of the Match. I didn't get a mug.",
"Player of the Match. I knew it from the first over. I say that every time. This time I'm right."],
general:["Checking {short}'s numbers again. Same as an hour ago. Still good.",
"I've set an alarm for {short}'s next match. Two alarms, in case.",
"Told a stranger at the bus stop about {short}. They're a fan now. They didn't have a choice.",
"My phone background is {short}. My lock screen is also {short}. I'm consistent."],
cheap:["{short} out for {runs}. The kettle and I are both disappointed.",
"{runs} for {short}. I'd only just sat down. I'm getting up again to make a sandwich.",
"Out for {runs}. Never mind. {He}'ll be back next match, and so will I."],
good:["Good day for {short}. I'm going to bed happy. Early, but happy.",
"Lovely game from {short}. I've told my mum. She's told her friends.",
"{short} had a good one. I had a good one too, from my sofa."],
fivefor:["{fig} for {short}! I counted the wickets on one hand. I needed all of it.",
"{NW} WICKETS. I rang my dad and we both cried.",
"{fig}. The batters kept coming in and {short} kept sending them back."],
re_any:["Couldn't agree more. I've tried.","Yes. Exactly that, every word.","Well put. I'm saving this post."]
});
grow('mum',{
won:["{team} won. {first} rang from the team bus. I could hear singing behind {him}.",
"Lovely win. I've told {first}'s grandmother. She's told the whole street.",
"We won! I've made {first}'s favourite dinner for when {he} gets home. {He} gets home in three weeks.",
"Another win. I'd like to say I've stopped being nervous. I haven't."],
lost:["They lost. {first} rang me. We didn't talk about cricket. We talked about {his} cousin's wedding.",
"A loss today. I've sent {first} a message. It says \"proud of you\". It always says that.",
"{first} lost today. {He}'ll be grumpy for an hour. Then {he}'ll want a sandwich.",
"Not our day. {first} played well. I'm {his} mother, so I would say that. It's still true."],
general:["{first} has rung twice this week. Once about cricket. Once to ask how to boil an egg.",
"A lady in the shop asked if I'm {first}'s mum. I said yes, quite loudly.",
"{first} is coming home for a week. I've made the bed. I've made it twice."]
});
grow('post',{
press_headline:["THE BIG STORY: {headline}","{headline} (photo: page 12; it's a good one)","MORNING EDITION: {headline}"],
press_provocative:["BIG CLAIM: \"{quote}\", says {short}","ON THE RECORD: \"{quote}\" ({short})","CHEEKY: {short} has a go",
"\"{quote}\": {short}'s words pinned to the other dressing room's wall"]
});
grow('lunch',{snack:["{snack}. Eaten standing up, in the rain, between overs. Five stars.",
"Fuel for today: {snack}. I bowled two overs on it. Maybe three.",
"{snack} for me today. {short} looked at it. I looked at {short}. I didn't share.",
"The team chef is off today, so we had {snack}. The team chef is very much missed."]});
grow('hist',{otd:["This day, season {pastSeason}: {short} against {pastOpp}. {pastWhat}. I still have the scorecard.",
"Season {pastSeason} at {pastGround}: {pastWhat}. The almanack marks it with a small star.",
"Looking back: {pastWhat} against {pastOpp}, season {pastSeason}. {short} was younger. So was I."]});
grow('reg',{ground:["{groundShort} on TV. The grass is cut well. I'd have gone a shade shorter on the edges.",
"The pitch at {groundShort} looks dry. I'd have watered it the night before.",
"{groundShort} today. Lovely outfield. My mower at {myGround} is jealous."]});
grow('goblin',{re_any:["Checked. The numbers agree.","I have a spreadsheet that says the same.","Noted, and added to the database."],
threefor:["{fig} for {short}. That's {nw} wickets in {overs} overs. I've added a new column.",
"{nw} wickets for {short}. Best day of the week in my spreadsheet."]});
grow('hype',{re_any:["Yes. And it's only the start.","Told you. Told everyone.","This is the post of the year."]});
grow('doom',{re_any:["It'll end in tears.","Wait for the next match.","We'll see. We'll see it go wrong."],
press_provocative:["\"{quote}\". Now every bowler in the country will be after {short}. Well done.",
"\"{quote}\". I'll be watching the next match from behind the sofa."]});
grow('harold',{press_provocative:["\"{quote}\". In my day we kept quiet and let the bat speak.",
"\"{quote}\". Cheeky. I've written to the club about it. A nice letter, for once."]});
grow('dev',{press_provocative:["\"{quote}\". Big words. Let's see the runs.","\"{quote}\". Saved. I'll post it again when it goes wrong."],
cb_promise_broken:["\"{quote}\". {runs}. I'm framing both.","Big promise, small score. {runs}.",
"\"{quote}\". Then {runs}. I don't even need to say anything. I'm saying it anyway."]});
grow('prof',{press_provocative:["\"{quote}\". I predict this will be read back to {short} by the end of the week.",
"\"{quote}\". My model says this ends badly. My model has never been right."],
pred_season:["Season {season}: {short} will have a poor year. My record suggests the opposite. I'm sticking with it.",
"My forecast for season {season}: {team} to lose more than they win. I say it every season. I'll be right one day."]});


more('fan',{callup_a:["{short} is in the {team} squad! The A team. I've looked it up."],
fast_dom:["{team} have called up {short} and {he}'s SIXTEEN. I was still losing my shoes at sixteen."],
fast_draft:["{short} drafted by the {team}. Uncapped! Which means the cap is still to come."]});
more('mum',{callup_a:["{first} is going on tour with the A side. I've labelled every sock. The A side will know whose socks they are."],
fast_dom:["{first} has been called up by {team} and {he}'s still doing {his} homework at the kitchen table. Homework first. Then the province."],
fast_draft:["A franchise has picked {first} in the draft. I had to look up what a draft is."]});
more('kid',{callup_a:["{short} is in the A team. That's the first letter. Next is the actual team."],
fast_dom:["{short} is playing for {team} and {he} isn't even a grown-up. I'm not a grown-up either. Watch this space."],
fast_draft:["{short} got picked in the DRAFT!!! I picked {him} first in the playground draft years ago. I'm a scout."]});
more('hype',{callup_a:["{team}. A for amazing. A for already better than the full side."],
fast_dom:["Sixteen and called up by {team}. Skipping steps."],
fast_draft:["Uncapped and drafted by the {team}. Uncapped for about five more minutes, I'd say."]});
more('doom',{callup_a:["The A side. One step from the real thing."],
fast_dom:["Called up at sixteen. Too soon."],
fast_draft:["Drafted uncapped. Big money, no cap. That's how it starts."]});
more('goblin',{callup_a:["{short} named in the {team} squad. A-team numbers: an empty column. My favourite kind of column."],
fast_dom:["{team} call up {short} at sixteen. Age at first call-up: I've started a new column for it. It's a very short column."],
fast_draft:["{short} drafted, uncapped, by the {team}. Uncapped draft picks this season: I have them. {He}'s my favourite one."]});
more('club',{callup_a:["Congratulations to {name} on selection for the {team} tour. The club flag goes up at the next home game."],
fast_dom:["{name} has been called up by {team}, straight from our first XI, at sixteen. We've framed the team sheet. And the scorebook page."]});
more('oldpro',{callup_a:["The A side. In my day the A side was whoever was left on the bus."],
fast_draft:["Drafted uncapped. In my day the draft was the thing under the dressing-room door."]});


more('teen',{heir_coach:["{short} is coaching me. Real nets. I've told everyone at school, and two of the teachers.",
"First session with {short} today. I got there so early the nets were still locked."],
heir_up:["I'm in the {heirTeam} squad. {short} said well done and then told me to get back to work.",
"Picked for the {heirTeam}. Mum cried, and I nearly did as well."],
heir_cap:["I'm playing for {nation} and I'm {heirAge}. {short} says I still have to do my homework."],
heir_copy_bat:["{short} got {runs}. I copied every shot at practice and got 31. Coach says that's progress.",
"Watched all {runs} of {short}'s runs. Then I practised the leave in my bedroom mirror for an hour."],
heir_copy_bowl:["{short} took {wkts} wickets. I tried the same run-up at practice and took two. One of them was the coach.",
"{short} got {wkts} wickets with the same length all day. I've marked that length on our garden with a sock."]});
more('grown',{heir_coach:["Big news. {short} is coaching me in the nets. I've followed {short} since I was nine and I'm still nervous.",
"First nets session with {short}. I was forty minutes early. {short} was forty-five minutes early."],
heir_up:["Picked for {heirTeam}. My first call was to {short}. My second call was to Mum.",
"I'm in the {heirTeam} squad. {short} told me to enjoy it and keep my elbow up. I'm doing both."],
heir_cap:["I've been picked for {nation}. I was nine when I first saw {short} in the nets at {club0}. I'm {heirAge} now.",
"Picked for {nation}. I can't think of anything clever to say, so: thank you, {short}."],
heir_copy_bat:["{short} made {runs}. I spent all of practice trying to play the same cover drive. I'm getting closer.",
"{runs} from {short}. I watched it twice, then batted for two hours at practice without trying anything silly."],
heir_copy_bowl:["{short} took {wkts}. I bowled the same length all through practice, and the batters weren't happy with me.",
"{wkts} wickets for {short}. I asked how. The answer was the same spot, all day, for years."]});
more('mum',{heir_coach:["{first} is helping young Alfie in the nets. I've made sandwiches for both of them."],
heir_up:["Young Alfie is in the {heirTeam}! {first} says it's no big deal and has checked the scores four times."],
heir_cap:["Alfie is playing for {nation}! I remember Alfie at nine, waiting by the nets for {first}."]});
more('hype',{heir_up:["Alfie in the {heirTeam}. I've seen the future, and {short} coached it in the nets."],
heir_cap:["Alfie for {nation}. The next legend, and {short} spotted the talent first."]});
more('doom',{heir_up:["Alfie's in the {heirTeam}. Enjoy it while it lasts. They pick you, and one day they stop."]});

more('fan',{gully_round:["Watched {short}'s street cricket video three times. The lane kids bowl better than some of our attack."]});
more('kid',{gully_round:["{short} played in a LANE with KIDS. That's what we do every day. We're basically pros."]});
more('mum',{gully_round:["{first} is on that street cricket channel. {He} still bats the way {he} did in our lane. Now people film it."]});
more('hype',{gully_round:["{short} in a lane with a tennis ball and still hitting it through the gate. Talent doesn't care where it is."]});
more('doom',{gully_round:["{short} playing street cricket for a video. Fine. I just hope {he} remembers there's a real match on Saturday."]});
more('goblin',{gully_round:["{short}'s street cricket round: tennis-ball sixes, so not in my tables. I've started a separate table."]});




more('fan',{
lg_sold:["{short} to the {team} for {price}! I've already bought the shirt. It's the wrong size. I'm keeping it.",
"SOLD! {short} is a {team} player. I've changed my profile picture to {him}. My mum asked who that is."],
lg_bargain:["Base price for {short}? The {team} got a bargain and they know it."],
lg_war:["A BIDDING WAR over {short}!! I couldn't watch. I watched."],
lg_abroad:["{short} is off to {country} to play for the {team}! I've set an alarm for the time difference."],
lg_picked:["{short} drafted by the {team}! {band} round. I've written it on the calendar in pen."],
lg_first:["FIRST PICK. {short}. I'm not crying, I've got something in my eye. It's pride."],
lg_unsold:["Unsold? The {league} sides need their eyes tested. I'll be there with a sign next year."],
lg_undrafted:["Not drafted?! I'm writing to the {league}. In capitals."],
lg_retained:["The {team} kept {short}! Same shirt next season. Mine still fits."],
lg_released:["The {team} let {short} go?! Fine. I'll support whoever signs {him} next."],
lg_repl:["{short} is in the {league} after all, as an injury replacement. Sorry about the injury. Not that sorry."],
lg_final_won:["{upleague} CHAMPIONS. I've been awake for two days. I'll sleep in the winter."],
lg_final_lost:["Lost the {league} final. I'm proud. I'm also lying on the floor."],
lg_top_bat:["Most runs in the {league}: {short}. I made a banner as wonky as my spelling."],
lg_top_bowl:["Most wickets in the {league}: {short}! The batters will be glad to see the back of {him}."]
});
more('mum',{
lg_sold:["{first} was sold at an auction tonight. I didn't like the word \"sold\". The {team} seem very nice though."],
lg_bargain:["Only one team bid for {first}. One is all you need. I only ever had one offer for the caravan, and it went fine."],
lg_war:["Lots of teams wanted {first}. I always knew {he} was popular. I said so at {his} school sports day."],
lg_abroad:["{first} is going to {country}. I've packed {him} a jumper. They say it's hot there. It's a thin jumper."],
lg_picked:["{first} was picked in a draft tonight. A lady with a microphone read out {his} name. I recorded it on my phone."],
lg_first:["{first} was the first name called in the whole draft. I've cut it out of the paper and put it on the fridge."],
lg_unsold:["No team bought {first} at the auction tonight. Good. {He} can come home for tea."],
lg_undrafted:["{first} wasn't picked in the draft. The draft's loss. {He} can mow my lawn instead."],
lg_retained:["The {team} want {first} back. I could have told them that."],
lg_released:["The {team} have let {first} go. Their loss. I've kept the cap they gave {him}."],
lg_repl:["{first} has been called in to replace an injured player. I hope the injured player is all right. I've sent a card."],
lg_final_won:["{first} has won the {league}! I've phoned everyone. Even Brenda."],
lg_final_lost:["They lost the final. {first} played well. I watched all of it through my fingers."],
lg_top_bat:["{first} scored the most runs in the whole {league}. I asked if there's a trophy. There's a plaque. I'll take the plaque."],
lg_top_bowl:["{first} took more wickets than anyone in the {league}. I don't fully understand wickets, but I understand \"more\"."]
});
more('hype',{
lg_sold:["{price}? The {team} have stolen {him}. In five years that'll look like pocket money."],
lg_bargain:["{price}. Daylight robbery. The {team} should be ashamed of themselves. And delighted."],
lg_war:["Sides fighting over {him} at the auction. Bidding wars are for future greats. I said so."],
lg_abroad:["{short} in the {league}. {country} won't know what's hit it. Mostly the ball."],
lg_picked:["{band} round? Should've been first. Next year, first."],
lg_first:["First pick. Having told everyone I know, I've started on strangers."],
lg_unsold:["Unsold now, priceless later. Write it down."],
lg_undrafted:["Undrafted. Plenty of great players were. Give it a year."],
lg_retained:["Retained. Obviously. You don't let a future great walk out the door."],
lg_released:["Released by the {team}. In a year they'll be bidding against everyone to get {him} back."],
lg_repl:["A replacement? The {team} haven't replaced anyone. They've upgraded."],
lg_final_won:["{league} champions. One league down. All of them to go."],
lg_final_lost:["Runners-up this year, champions next. I've seen it happen."],
lg_top_bat:["Top run-scorer in the {league}. The rest of the league has been informed."],
lg_top_bowl:["Leading wicket-taker in the {league}. I'd call {him} a once-in-a-generation bowler, but I've said that about {him} every year."]
});
more('doom',{
lg_sold:["{price}. Now every dropped catch has a price on it."],
lg_bargain:["Base price. No other side wanted {him}. Draw your own conclusions."],
lg_war:["{price}. The bidding war is over. The pressure starts now."],
lg_abroad:["The overseas player gets the blame first. Good luck in {country}."],
lg_picked:["Drafted in the {band} round. The rounds go down from there. So does everything."],
lg_first:["First pick. Nowhere to go but down the order."],
lg_unsold:["Unsold. The market has spoken. The market is quite rude."],
lg_undrafted:["Undrafted. Every round, every team, every chance. No."],
lg_retained:["Retained. Now {he} has to do it all again."],
lg_released:["Released. The franchise world moves fast. Mostly away from you."],
lg_repl:["Injury replacement. Somebody else's bad luck. Don't get used to it."],
lg_final_won:["Champions of the {league}. Next season every side wants to beat you."],
lg_final_lost:["{league} runners-up. The worst place to finish: close enough to see it."],
lg_top_bat:["Most runs in the {league}. Now the bowlers have a whole winter to work {him} out."],
lg_top_bowl:["Most wickets. The batters will have studied every ball of it by next season."]
});
more('goblin',{
lg_sold:["{short} to the {team}, {price}. I have divided it by every run {he} has ever scored. The answer has its own tab."],
lg_bargain:["{short} at base price, {price}. Value per run, projected: excellent. The projection is mine."],
lg_war:["{short}: base {base}, sold {price}. I have a graph. It only goes up."],
lg_picked:["{short}: {band} round, pick {pick}. I'd have had {him} two picks earlier, but I don't run a team."],
lg_first:["First pick of the {league} draft: {short}. My spreadsheet had {him} third. The spreadsheet has been corrected."],
lg_unsold:["{short}: unsold at the {league} auction. I have added a row called NEXT YEAR."],
lg_undrafted:["Rounds in the {league} draft: four. Picks of {short}: none. I have a column for it now."],
lg_retained:["{short} retained by the {team}. Retentions in my spreadsheet this year: one. Highlighted."],
lg_released:["{short} released by the {team}. Average match rating with them: not high enough. I have the exact number. I won't share it."],
lg_repl:["{short} joins the {team} as a replacement. Days between unsold and signed: I've counted them."],
lg_final_won:["{league} title for the {team}. I've put a gold star in the cell. I don't give out gold stars lightly."],
lg_final_lost:["{league} final: lost. Finals reached this season: one. Finals won: zero."],
lg_top_bat:["{short}: the {league}'s leading run-scorer ({award}). I checked it four times. It was right four times."],
lg_top_bowl:["{short}: most wickets in the {league} ({award}). I've coloured the cell green. Bright green."]
});
more('harold',{
lg_sold:["{price} for {short}. For hitting a ball. With a stick."],
lg_war:["{price}. Somebody needs to take the paddles away from these owners."],
lg_first:["First pick. Now every quiet game will be a story about a first pick."],
lg_bargain:["Base price is about right. I'd have gone lower."],
lg_released:["Released. I said at the auction they'd paid too much. I say that at every auction."]
});
more('oldpro',{
lg_sold:["Auctions. In my day you were sold at the club meeting for a bag of balls and a lift home."],
lg_abroad:["Playing abroad. In my day abroad was the next county, and we went by bus."],
lg_unsold:["Unsold. Happens to the best. Happened to me, and I was very nearly the best."],
lg_undrafted:["Not drafted. Good. Being hungry is the best coach. I was very hungry for years."],
lg_released:["Released. Happens. Shake hands, keep the tracksuit, move on."],
lg_top_bat:["Top of the {league} runs. Good. Do it in a Test and I'll be impressed."]
});
more('dev',{
lg_sold:["The {team} paid {price} for {short}. Someone check they were bidding for the right player."],
lg_bargain:["One bid. From the {team}. Must have been an accident with the paddle."],
lg_war:["{price} for {short}. The {team} owner must have dozed off with a hand up."],
lg_picked:["{team} picked {short}. Their first choice must have been injured."],
lg_unsold:["No bids for {short}. Even the auctioneer looked away."],
lg_undrafted:["Four rounds and not one side wanted {short}. Even the Tin round said no."],
lg_released:["The {team} released {short}. Can't think why. Yes I can."],
lg_repl:["The {team} were desperate. They rang {short}."],
lg_final_lost:["Lost the {league} final. Classic {team}."]
});
more('post',{
lg_sold:["AUCTION: {short} sold to {team} for {price}","{team} win the race for {short} at {price}"],
lg_war:["BIDDING WAR: {team} land {short} for {price}"],
lg_bargain:["{team} sign {short} at base price"],
lg_abroad:["OVERSEAS: {short} heads to {country} with the {team}"],
lg_picked:["DRAFT: {team} pick {short} in the {band} round"],
lg_first:["{short} goes first in the {league} draft"],
lg_retained:["RETAINED: {team} keep {short}"],
lg_repl:["REPLACEMENT: {team} call up {short}"],
lg_final_won:["{team} are {league} champions"],
lg_final_lost:["{team} beaten in the {league} final"],
lg_top_bat:["{short} tops the {league} run charts"],
lg_top_bowl:["{short} finishes as the {league}'s leading wicket-taker"]
});
more('bot',{
lg_sold:["AUTOMATED: LOT SOLD. PLAYER: {short}. PRICE: {price}. HAMMER: DOWN."],
lg_war:["AUTOMATED: BIDDING WAR DETECTED. FINAL PRICE: {price}. PADDLE TEMPERATURE: HIGH."],
lg_picked:["AUTOMATED: DRAFT PICK. ROUND: {upband}. PLAYER: {short}. CLOCK REMAINING: SOME."],
lg_final_won:["AUTOMATED: {team} WIN THE {upleague}. TROPHY: LIFTED. PLAYERS: DELIGHTED."]
});
more('kid',{
lg_sold:["{short} got SOLD for {price}!!! That's more than our whole street."],
lg_war:["Everyone wanted {short}! Like when we pick teams at break and everyone shouts {his} name."],
lg_picked:["{short} got DRAFTED!!! It's like picking teams at school but on TV."],
lg_unsold:["No team bought {short}. I would have bought {him} with my whole piggy bank."],
lg_abroad:["{short} is going to {country}!! I looked for it on the globe. I had to turn the globe round."],
lg_final_won:["We won the {league}!! I'm going to wear the shirt to school. Every day."]
});
more('teen',{
lg_sold:["{short} went for {price} and I can't afford the shirt. Happy for {him}. Sad for my wallet."],
lg_picked:["{short} drafted by the {team}. I watched the whole draft. I had homework. I did not do the homework."],
lg_unsold:["Unsold. The people at that auction know nothing about cricket. I know things."]
});
more('grown',{
lg_sold:["{short} sold to the {team}. Watched the auction on my lunch break. Got back late. Worth it."],
lg_first:["{short}, first pick of the {league} draft. I used to bowl at {him} in the nets. Now I tell people that at work."]
});
more('fan',{lg_picked_top:["Gold round for {short}! The top band. I've moved {his} photo to the top of the fridge."],
lg_picked_late:["A Tin-round pick for {short}. A late pick plays the same matches as everyone else."]});
more('goblin',{lg_picked_top:["{short} goes in the Gold round, pick {pick}. The top band of the draft. Expected value: high. My expectations: higher."],
lg_picked_late:["{short}, Tin round, pick {pick}. Late picks who top a team's runs: I have a list. It is short, for now."]});
more('mum',{lg_picked_top:["{first} was picked in the Gold round. I asked if that means a gold medal. It means more money, which is nearly as good."],
lg_picked_late:["{first} was picked near the end of the draft. The best things come last. That's what I say about pudding."]});
more('kid',{lg_retained:["The {team} want {short} AGAIN! They've got good taste. Like me."]});
more('dev',{lg_retained:["Retained by the {team}. They couldn't find the receipt."]});
more('oldpro',{lg_retained:["Retained. In my day you were kept on if you turned up to the club dinner in a tie."]});
more('bot',{lg_retained:["AUTOMATED: RETENTION CONFIRMED. PLAYER: {short}. SIDE: {team}. NEXT SEASON: BOOKED."]});
more('pies',{
lg_final_won:["{league} champions! The {pie} gets a little gold flag today."]
});
more('hist',{
lg_abroad:["A new page in the almanack: {short}, overseas player, the {team} of the {league}."],
lg_final_won:["For the almanack: the {team} win the {league}, and lift {lgTrophy}."]
});
more('prof',{
lg_sold:["I predicted {short} would go unsold. I've been asked to stop predicting auctions."],
lg_picked:["I had {short} going in the Tin round. The {team} took {him} in the {band} round. I remain an expert."]
});
more('mate',{
lg_sold:["{short}'s gone to the {team} for {price}. {He} still owes me for the sandwiches."],
lg_unsold:["{short} went unsold, so {he}'s here for the whole season. More of {his} jokes in the dressing room."]
});
more('club',{
lg_sold:["Welcome to the {team}, {name}. Your shirt is ready, and your locker has your name on it."],
lg_picked:["Welcome to the {team}, {name}. Training starts next week. Bring both pairs of boots."],
lg_retained:["{name} stays with the {team} next season. The shirt number is reserved."],
lg_repl:["The {team} welcome {name} as an injury replacement. {He} trains with the squad tomorrow."]
});

var CONTEXTS={
gully_round:'+ life',
heir_coach:'+ life',heir_up:'+ life',heir_cap:'+ life',heir_copy_bat:'+ life',heir_copy_bowl:'+ life',
hundred:'+ bat',big:'+ bat',giant:'+ bat',fifty:'+ bat',start:'0 bat',not_out:'+ bat',blitz:'+ bat',crawl:'- bat',sixes:'+ bat',
cheap:'- bat',duck:'- bat',golden:'- bat',pair:'- bat',bad_shot:'- bat',run_out:'- bat',
hattrick:'+ bowl',tenfor:'+ bowl',fivefor:'+ bowl',threefor:'+ bowl',maiden:'+ bowl',tidy:'+ bowl',hammered:'- bowl',wicketless:'- bowl',
catch:'+ field',catches:'+ field',drop:'- field',
runout_field:'+ field',direct_hit:'+ field',dive_made:'+ bat',
spell_two:'+ bowl',spell_more:'+ bowl',spell_turn:'+ bowl',spell_off:'- bowl',
debut:'+ mile',cap:'+ mile',youngest:'+ mile',first50:'+ mile bat',first100:'+ mile bat',first5:'+ mile bowl',firstwkt:'+ mile bowl',potm:'+ mile',
firstpotm:'+ mile',runs_mile:'+ mile',wkts_mile:'+ mile',caps_mile:'+ mile',best:'+ mile',record:'+ mile',fastest:'+ mile',milestone:'+ mile',
oddball:'0 mile',
won:'+ res',won_big:'+ res',won_close:'+ res',lost:'- res',lost_big:'- res',lost_close:'- res',tied:'0 res',drawn:'0 res',
rain:'0 res wx',final_won:'+ res',final_lost:'- res',semi_won:'+ res',semi_lost:'- res',wc:'0 res',cap_won:'+ res car',cap_lost:'- res car',
weather:'0 wx',weather_sunny:'0 wx',weather_hot:'0 wx',weather_cloudy:'0 wx',weather_overcast:'0 wx',weather_humid:'0 wx',
weather_damp:'0 wx',lights:'0 wx',dew:'0 wx',windy:'0 wx',ground:'0 gd',
general:'0 amb',good:'+ amb',bad:'- amb',quiet:'0 amb',lunch:'0 amb',snack:'0 amb',fact:'0 amb',gem:'0 amb',
otd:'0 cb',cb_redemption:'+ cb',cb_again:'- cb',cb_hundred_again:'+ cb',cb_promise_kept:'+ cb',cb_promise_broken:'- cb',
cb_good:'0 cb',cb_bad:'0 cb',cb_ground:'0 cb',
pred_flop:'0 pred',pred_ton:'0 pred',pred_win:'0 pred',pred_loss:'0 pred',pred_five:'0 pred',pred_none:'0 pred',
pred_wrong:'0 pred',pred_right:'0 pred',pred_season:'0 pred',
form_peak:'+ form',form_slump:'- form',
career_start:'+ life',season_start:'0 life',season_end:'0 life',awards:'+ car',awards_none:'0 car',
callup:'+ car',callup_dom:'+ car',callup_fr:'+ car',callup_nat:'+ car',recall:'+ car',event_squad:'+ car',left_out:'- car',dropped:'- car',
captain:'+ car',captain_stripped:'- car',captain_resigned:'0 car',
signed:'+ car money',signed_dom:'+ car money',signed_fr:'+ car money',signed_central:'+ car money',transfer:'0 car money',
injury:'- life',comeback:'+ life',purchase:'0 money',sponsor:'+ money',farewell:'+ life',retired:'0 life',hof:'+ life',
sponsor_dropped:'- money',
autograph:'+ life',birthday:'+ life',walked:'+ car',stayed:'- car',
press:'0 press',press_provocative:'0 press',press_confident:'+ press',press_humble:'+ press',press_deadpan:'0 press',press_silent:'- press',
press_headline:'0 press',
rv_any:'0 rv',rv_born:'0 rv',rv_out:'- rv',rv_smashed:'+ rv',rv_got:'+ rv',rv_hit:'- rv',rv_show_won:'+ rv',rv_show_lost:'- rv',
rv_respect:'0 rv',rv_faded:'0 rv',rv_words:'0 rv',rv_dig:'0 rv',rv_gloat:'- rv',rv_news:'0 rv',rv_farewell:'0 rv',

rv_first:'+ rv',rv_revenge:'+ rv',rv_hundred:'+ rv',rv_dropped:'- rv',rv_duel_won:'+ rv',rv_duel_lost:'- rv',rv_next:'0 rv',rv_last:'0 rv',
rv_hand:'+ rv',rv_tribute:'0 rv',rv_won:'+ rv',
sel_rival:'0 car',sel_race:'0 car',cap_rival:'0 res',cap_beat:'+ res',cap_lost:'- res',bogey_again:'- res',bogey_broken:'+ res',
world:'0 world',w_record:'0 world',w_champions:'0 world',w_hero:'0 world',w_retired:'0 world',w_upset:'0 world',w_regen:'0 world',
w_dropped:'0 world',w_milestone:'0 world',w_status:'0 world',w_quit:'0 world',
fmt_retire:'0 car life',fmt_comeback:'+ car life',rv_fmt:'0 rv',
qualified:'+ res car',
bat_up:'+ car',bat_trial:'0 car',bat_stuck:'+ car bat',bat_back:'- car bat',
callup_a:'+ car',fast_dom:'+ car',fast_draft:'+ car',
nat_switch:'0 car',nat_eligible:'+ car',trail_done:'+ car',


lg_sold:'+ car money',lg_bargain:'+ car money',lg_war:'+ car money',lg_abroad:'+ car',lg_picked:'+ car',lg_picked_top:'+ car',
lg_first:'+ car mile',lg_picked_late:'+ car',lg_unsold:'- car',lg_undrafted:'- car',lg_retained:'+ car money',lg_released:'- car',
lg_repl:'+ car',lg_final_won:'+ res',lg_final_lost:'- res',lg_top_bat:'+ mile bat',lg_top_bowl:'+ mile bowl'
};
var GROUNDS=['westville','docks','grand','village','beach','megabowl','koppie','snowline','cay','fort','mirage','patang',
'saltspray','camelthorn','castlecrag','highrise'];
GROUNDS.forEach(function(g){CONTEXTS['ground_'+g]='0 gd';});

var FALL={
big:['hundred'],giant:['big','hundred'],golden:['duck'],pair:['duck'],duck:['cheap'],bad_shot:['start'],run_out:['cheap'],blitz:['sixes','start'],
crawl:['start'],sixes:['blitz'],not_out:['start'],
hattrick:['threefor'],tenfor:['fivefor'],fivefor:['threefor'],maiden:['tidy'],
catches:['catch'],direct_hit:['runout_field'],spell_two:['spell_more'],
first100:['hundred'],first50:['fifty'],first5:['fivefor'],firstwkt:['milestone'],firstpotm:['potm'],youngest:['cap'],
runs_mile:['milestone'],wkts_mile:['milestone'],caps_mile:['milestone'],best:['milestone'],record:['milestone'],fastest:['milestone'],
won_big:['won'],won_close:['won'],lost_big:['lost'],lost_close:['lost'],semi_won:['won_close','won'],semi_lost:['lost_close','lost'],
final_won:['won_big','won'],final_lost:['lost_close','lost'],tied:['won_close'],rain:['drawn'],cap_won:['won'],cap_lost:['lost'],wc:['general'],
callup_dom:['callup'],callup_fr:['callup'],callup_nat:['callup'],recall:['callup_nat','callup'],event_squad:['callup_nat','callup'],
callup_a:['callup_dom','callup'],fast_dom:['callup_dom','callup'],fast_draft:['callup_fr','callup'],
signed_dom:['signed'],signed_fr:['signed'],signed_central:['signed'],transfer:['signed'],
lights:['weather'],dew:['lights','weather'],windy:['weather'],
farewell:['retired'],hof:['retired'],career_start:['season_start'],awards_none:['season_end'],
cb_redemption:['cb_good'],cb_hundred_again:['cb_good'],cb_again:['cb_bad'],cb_ground:['cb_good'],
w_retired:['w_hero'],w_dropped:['world'],w_milestone:['world'],w_regen:['world'],w_upset:['world'],

sel_rival:['general'],sel_race:['general'],cap_rival:['general'],cap_beat:['won'],cap_lost:['lost'],bogey_again:['lost'],bogey_broken:['won_close','won'],

lg_sold:['signed_fr','callup_fr'],lg_bargain:['lg_sold','signed_fr'],lg_war:['lg_sold','signed_fr'],lg_abroad:['lg_sold','callup_fr'],
lg_picked:['fast_draft','callup_fr'],lg_picked_top:['lg_picked','fast_draft'],lg_first:['lg_picked_top','lg_picked'],lg_picked_late:['lg_picked','fast_draft'],
lg_repl:['callup_fr'],lg_final_won:['final_won'],lg_final_lost:['final_lost'],lg_top_bat:['milestone'],lg_top_bowl:['milestone']
};
function fallOf(c){
if(FALL[c])return FALL[c];
if(c.indexOf('weather_')===0)return['weather'];
if(c.indexOf('ground_')===0)return['ground'];
if(c.indexOf('press_')===0&&c!=='press_headline')return['press'];
if(c.indexOf('rv_')===0&&c!=='rv_any')return['rv_any'];
if(c.indexOf('w_')===0)return['world'];
if(c.indexOf('re_')===0&&c!=='re_any')return['re_any'];
return[];
}
var META={};
function meta(c){
var m=META[c];
if(m)return m;
var s=CONTEXTS[c]||'0',parts=s.split(' ');
return(META[c]={tone:parts[0]==='+'?1:parts[0]==='-'? -1:0,tags:parts.slice(1)});
}



var AFF={
fan:{w:1.5,pos:1.2},carol:{w:0.3,bat:1.6},terry:{w:0.3},sue:{w:0.3},nadia:{w:0.3,lv:{club:0.6}},larry:{w:0.35,neg:1.4,pos:0.7},
mum:{w:0.9,neg:1.3,car:1.6,life:1.8,wx:1.1,mile:1.4},hype:{w:0.85,pos:2,neg:0.6,mile:1.4},doom:{w:0.85,neg:2.2,pos:0.55},
pies:{w:0.5,res:1.2,bat:1.2,wx:1.2},prof:{w:0.5,res:1.2,car:1.3,press:1.2,pred:3,lv:{club:0.6}},
reg:{w:0.45,wx:6,gd:6,res:0.6,life:1.3,field:0.5},bot:{w:0.45,bat:1.4,bowl:1.4,res:1.1,car:0.6},
hist:{w:0.28,cb:3,life:2,world:1.6},gravy:{w:0.3,pos:1.6,money:3,car:1.4,neg:0.6},
kid:{w:0.6,pos:1.3,car:1.3,life:1.5},teen:{w:0.55,pos:1.2,car:1.3,life:1.5},grown:{w:0.5,life:1.6,mile:1.3},
lunch:{w:0.45},goblin:{w:0.85,bat:1.3,bowl:1.3,mile:2,world:1.3},cordon:{w:0.65,bat:1.2,bowl:1.2,car:1.2,lv:{club:0.5}},
harold:{w:0.7,press:1.6,neg:1.3,car:1.3,lv:{club:0.6}},oldpro:{w:0.42,car:1.3,press:1.3},
post:{w:0.5,mile:1.5,car:1.5,press:1.5,lv:{club:0,domestic:0.45}},wire:{w:0.3,world:5,lv:{club:0.2,domestic:0.4}},
dev:{w:0.5,neg:1.8,pos:0.5,press:1.5},superfan:{w:0.45,pos:1.5},mate:{w:0.55,res:1.2},club:{w:0.45,car:1.6,mile:1.4},
rival:{w:1},
head:{w:1.6,pos:1.2,lv:{club:0,domestic:0,franchise:0,international:0}},
mag:{w:1.3,lv:{club:0,domestic:0,franchise:0,international:0}},
oldboys:{w:0.5,lv:{school:0}}
};

['post','wire','gravy','bot','hist'].forEach(function(k){(AFF[k].lv||(AFF[k].lv={})).school=0;});
['cordon','harold','prof','oldpro','dev'].forEach(function(k){(AFF[k].lv||(AFF[k].lv={})).school=0.15;});
['goblin','hype','doom','nadia'].forEach(function(k){(AFF[k].lv||(AFF[k].lv={})).school=0.5;});
var ROLE_LIKES={mum:0.25,kid:0.35,teen:0.35,grown:0.4,bot:0.15,hist:0.5,gravy:0.2,pies:0.4,reg:0.35,hype:0.6,doom:0.7,prof:0.9,lunch:0.6};

var REPLY={
doom:[['mum',3],['hype',2.2],['goblin',1.4],['kid',1],['fan',1],['superfan',0.8],['dev',0.8],['harold',0.6],['cordon',0.6],['prof',0.5]],
hype:[['doom',3],['goblin',2],['dev',1],['larry',1],['oldpro',0.8],['harold',0.8],['cordon',0.8],['prof',0.6],['superfan',0.6]],
harold:[['goblin',2],['mum',2],['cordon',1.4],['fan',1],['dev',0.8],['prof',0.6]],
dev:[['mum',3],['fan',2],['kid',1.4],['superfan',1],['hype',1],['oldpro',0.6]],
prof:[['goblin',3],['dev',1.4],['harold',1],['fan',1],['hist',0.6]],
rival:[['mum',3],['fan',2],['hype',1.4],['doom',1],['mate',1],['superfan',1],['kid',1]],
mum:[['mate',2],['kid',1.4],['fan',1.4],['lunch',1],['superfan',0.8],['pies',0.8],['doom',0.5]],
pies:[['reg',2],['lunch',2],['gravy',1.5],['goblin',1],['fan',1]],
reg:[['pies',2],['oldpro',1.5],['fan',1],['mum',0.6],['bot',0.6]],
gravy:[['pies',2.5],['dev',1.4],['doom',1],['fan',1],['reg',0.6],['bot',0.6]],
bot:[['goblin',2],['dev',1],['hist',1],['doom',0.6],['fan',0.6]],
hist:[['oldpro',2],['goblin',1.5],['bot',1]],
goblin:[['hype',1.5],['dev',1],['fan',1],['prof',1],['doom',0.8],['oldpro',0.6],['pies',0.6],['hist',0.6]],
kid:[['mum',2.4],['mate',2],['hype',1.4],['fan',1]],
oldpro:[['hist',2],['dev',1],['fan',1]],
post:[['dev',1.4],['fan',1],['harold',1]],
lunch:[['mate',2],['pies',2],['mum',1],['reg',0.6],['fan',0.6]],
mate:[['mum',1.5],['lunch',1.5],['fan',1],['kid',0.8]],
cordon:[['harold',1.5],['oldpro',1.5],['goblin',1],['fan',0.6]],
fan:[['dev',1.4],['doom',1.4],['hype',1],['goblin',0.6]],
superfan:[['dev',1.4],['mum',1],['fan',0.8],['hype',0.6]],
club:[['fan',1],['dev',0.6],['lunch',0.6]],
larry:[['hype',1.5],['fan',1],['mum',0.6]]
};
var PARENT_W={doom:3,hype:2.6,harold:2.4,dev:2.4,prof:2.2,rival:3,mum:1.6,pies:1.4,reg:1.4,gravy:1.6,bot:1.2,kid:1.4,larry:1.2,
goblin:1,oldpro:1.2,hist:1,post:1,lunch:1.2,mate:0.8,cordon:0.8,fan:0.8,superfan:1,club:0.6};


function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}

function bestInns(b){return Array.isArray(b.inns)&&b.inns.length>1?Math.max.apply(null,b.inns.map(function(x){return x[0]|0;})):num(b.runs,0);}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function hash(s){return U.hashString(String(s));}
function nationName(code){var n=PD()&&PD().nation(code);return n?n.name:String(code||'');}
function ordinal(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}

function proper(s){return String(s||'').toLowerCase().replace(/(^|[\s'-])([a-z])/g,function(m,a,b){return a+b.toUpperCase();});}

function titleCase(s){return proper(s).replace(/ (Of|The|A|An|And|In|On|For|To|At) /g,function(m){return m.toLowerCase();}).replace(/ (Of|The|A|An|And|In|On|For|To|At) /g,function(m){return m.toLowerCase();});}
function fmtNum(n){n=Math.round(n);return n>=1e6?(Math.round(n/1e5)/10)+'M':n>=1e4?Math.round(n/1e3)+'K':n>=1e3?(Math.round(n/100)/10)+'K':String(n);}
function commas(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function kidAge(p,season){return Math.min(40,8+Math.max(1,num(season!==undefined?season:p.season,1)));}
function kidRole(p){var a=kidAge(p);return a<=13?'kid':a<=17?'teen':'grown';}
var B62='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
function lineId(t){var h=hash(t),s='';for(var i=0;i<IDW;i++){s+=B62.charAt(h%62);h=Math.floor(h/62);}return s;}
function levelOf(p){
var c=p.contracts||{};
if(p.stage==='school')return'school';
if(p.intl&&p.intl.status==='squad')return'international';
if(c.franchise&&num(c.franchise.until,99)>=p.season)return'franchise';
if(c.domestic&&num(c.domestic.until,99)>=p.season)return'domestic';
return'club';
}

function compLabel(p,id){
var c=PD()&&PD().COMPETITIONS&&PD().COMPETITIONS[id],nat=nationName(p.nation);
if(!c)return id?String(id):null;
if(id==='nt20')return nat+' T20 Championship';
if(id==='fc')return PD()&&typeof PD().fcNames==='function'?PD().fcNames(p.nation,p.g==='f'?'f':'m').name:nat+' First-Class Championship';
if(id==='atour')return nat+' A tour';
return c.level==='international'&&c.kind==='series'?c.short+' series':c.name;
}
function startClub(p){

if(p.stage==='school'&&p.school&&PD()&&PD().school){var Sc=PD().school(String(p.school.ref||'').split(':')[1]);if(Sc)return{name:Sc.name,short:Sc.short,ground:Sc.ground};}
var id=String(p.startClub||'').split(':')[1],C=PD()&&PD().club?PD().club(id):null;
return C?{name:C.name,short:C.short,ground:C.ground}:null;
}
function mainTeam(p){
var c=p.contracts||{},s=p.season;
if(c.franchise&&num(c.franchise.until,99)>=s)return c.franchise.teamName;
if(c.domestic&&num(c.domestic.until,99)>=s)return c.domestic.teamName;
return c.club?c.club.teamName:null;
}
function careerTot(p,season){
var src=season?(p.stats&&p.stats.seasons&&p.stats.seasons[season])||{}:(p.stats&&p.stats.lines)||{},t={m:0,runs:0,outs:0,h100:0,h50:0,ducks:0,wkts:0,w5:0,bR:0};
for(var k in src){
var L0=src[k];
if(!isObj(L0)|| !isObj(L0.bat)|| !isObj(L0.bowl))continue;
t.m+=L0.m|0;t.runs+=L0.bat.runs|0;t.outs+=(L0.bat.inns|0)-(L0.bat.no|0);t.h100+=L0.bat.c100|0;t.h50+=L0.bat.c50|0;
t.ducks+=L0.bat.ducks|0;t.wkts+=L0.bowl.wkts|0;t.w5+=L0.bowl.w5|0;t.bR+=L0.bowl.runs|0;
}
t.avg=t.outs>0?(t.runs/t.outs).toFixed(1):null;
t.bAvg=t.wkts>0?(t.bR/t.wkts).toFixed(1):null;
return t;
}


function ensure(p){
if(!p)return null;
var f=p.feed;
if(!isObj(f)||f.v!==VERSION)f=p.feed={v:VERSION,posts:[],seq:0,followers:120,trend:[],mem:[],seen:0,voices:{}};
if(!Array.isArray(f.posts))f.posts=[];
f.posts=f.posts.filter(function(x){return isObj(x)&&typeof x.t==='string'&&typeof x.h==='string';}).slice(0,MAX);
f.seq=Math.max(0,Math.round(num(f.seq,0)));
f.followers=Math.max(50,Math.round(num(f.followers,120)));
if(!Array.isArray(f.trend))f.trend=[];
f.mem=Array.isArray(f.mem)?f.mem.filter(isObj).slice(0,MEM):[];
if(!isObj(f.voices))f.voices={};
f.seen=Math.max(0,Math.round(num(f.seen,0)));
if(typeof f.r!=='string'||f.r.length%IDW)f.r='';
if(f.ls!==undefined&&typeof f.ls!=='number')delete f.ls;
if(f.ws!==undefined&&typeof f.ws!=='string')delete f.ws;
if(!isObj(f.cd))f.cd={};
if(!isObj(f.x))f.x={};
if(f.pp!==undefined&& !isObj(f.pp))delete f.pp;
if(f.lu!==undefined&& !isObj(f.lu))delete f.lu;
if(f.last!==undefined)delete f.last;
return f;
}





function voice(p,id,season){
var f=p.feed,v=VOICES[id];

var wg=TC.Pron&&TC.Pron.gSelf(p)==='f';
if(v){var vn=wg&&id==='oldboys'?v.name.replace('Old Boys','Old Girls'):v.name;return{id:id,handle:v.handle,name:vn,kind:v.kind,verified: !!v.verified,color:v.color,initials:initials(vn)};}
if(isFanId(id)){var fcv=fanVoice(id);if(fcv)return fcv;}
var dyn=f&&f.voices&&f.voices[id];
if(dyn){
var kn=kidOf(p)==='Alfie'&&wg?'Millie':kidOf(p),nm=id==='kid'?kn+' ('+kidAge(p,season)+')':dyn.name;
return{id:id,handle:id==='kid'&&kn!=='Alfie'?'@Little'+kn+'Bats':dyn.handle,name:nm,kind:dyn.kind,verified: !!dyn.verified,color:dyn.color||'#2BB7E0',initials:initials(id==='kid'?kn:dyn.name)};
}
return{id:id,handle:'@'+id,name:id,kind:'fan',verified:false,color:'#8E96A3',initials:'?'};
}
function initials(name){var w=String(name||'?').replace(/['\u2019]/g,'').replace(/[^A-Za-z ]/g,' ').trim().split(/\s+/);return((w[0]||'?').charAt(0)+(w[1]?w[1].charAt(0):'')).toUpperCase();}
function handleOf(name,extra){return'@'+String(name||'Player').replace(/[^A-Za-z]/g,'')+(extra||'');}
function addVoice(p,id,o){var f=p.feed;if(!f.voices[id])f.voices[id]=o;else for(var k in o)f.voices[id][k]=o[k];return id;}
function superfan(p){
return addVoice(p,'superfan',{handle:handleOf(p.short.charAt(0)+p.short.slice(1).toLowerCase(),'Appreciation'),name:'The '+p.short.charAt(0)+p.short.slice(1).toLowerCase()+' Appreciation Society',kind:'superfan',color:'#F2C230'});
}
function mumVoice(p){var sh=proper(p.short);return addVoice(p,'mum',{handle:'@Mrs'+sh.replace(/[^A-Za-z]/g,''),name:'Mrs '+sh+' ('+ownWord(p,'his')+' mum)',kind:'fan',color:'#D96C9A'});}

function kidOf(p){var Hr=TC.ProHeir;try{if(Hr&&typeof Hr.kidName==='function')return Hr.kidName(p);}catch(e){}return TC.Pron&&TC.Pron.gSelf(p)==='f'?'Millie':'Alfie';}
function kidVoice(p){return addVoice(p,'kid',{handle:'@LittleAlfieBats',name:'Alfie',kind:'fan',color:'#3FA7D6'});}
function mateVoice(p,pl){
if(!pl||pl.id===undefined||pl.id===null)return null;
var nm=pl.name||pl.short||'Team-mate',parts=String(nm).split(' ');
return addVoice(p,'mate:'+pl.id,{handle:handleOf((parts[0]||'').charAt(0)+(parts[parts.length-1]||''),String(hash(pl.id)%90+10)),name:nm,kind:'mate',color:'#1F4E9C'});
}
function lunchVoice(p,lu){return addVoice(p,'lunch:'+lu.id,{handle:handleOf(String(lu.n).split(' ').pop(),'AtLunch'),name:lu.n,kind:'mate',color:'#2F7F5F'});}
function clubVoice(p,team){
if(!team)return null;
var ref=team.ref||team.id||team.short;
if(!ref)return null;
return addVoice(p,'club:'+ref,{handle:handleOf(team.short||team.name,'Official'),name:team.name||team.short,kind:'club',verified:true,color:team.kit&&team.kit.shirt?team.kit.shirt:'#123A8C'});
}
function rivalVoice(p,R){
if(!R|| !R.id)return null;

var last=String(R.short||R.name||'Rival').trim().split(/\s+/).pop();
return addVoice(p,'rival:'+R.id,{handle:handleOf(proper(last),'_Official'),name:R.name,kind:'rival',verified:true,color:'#B81E2A',persona:R.persona||'sledger'});
}


var CACHE={},RIDX=null;




var PRON_ROLE= /\{([A-Za-z_]+)\.(?:he|him|his|hers|himself|man|lad|boy)\}/gi,PRON_BARE= /^(he|him|his|hers|himself|man|lad|boy)$/i;
function menOf(t){return TC.Pron?TC.Pron.men(t):t;}
function compile(t){
var k=[],m,re= /\{(\w+)\}/g;
while((m=re.exec(t)))if(k.indexOf(m[1])<0&& !PRON_BARE.test(m[1]))k.push(m[1]);
PRON_ROLE.lastIndex=0;
while((m=PRON_ROLE.exec(t)))if(k.indexOf(m[1])<0)k.push(m[1]);
return{t:t,id:lineId(menOf(t)),k:k,pass: /^\{\w+\}$/.test(t)};
}
function pool(role,c){
var key=role+'|'+c,pl=CACHE[key];
if(pl!==undefined)return pl;
var src=L[role]&&L[role][c];
return(CACHE[key]=Array.isArray(src)&&src.length?src.map(compile):null);
}
function rolesFor(c){
if(!RIDX){RIDX={};Object.keys(L).forEach(function(r){Object.keys(L[r]).forEach(function(k){(RIDX[k]||(RIDX[k]=[])).push(r);});});}
return RIDX[c]||[];
}
function session(p,trig,salt){
var f=ensure(p),m=p.stats?p.stats.matches|0:0;
var S={p:p,f:f,m:m,rng:U.makeRng(hash(p.id+':feed:'+trig+':'+f.seq+':'+m+':'+(salt||''))),vars:{},out:[],used:{},usedV:{},
ids:[],counts:null,level:levelOf(p),cap:6,buzz:0,mates:[],mateById:{},club:null,R:null,rivalRole:null,lunch:null};
var nm=String(p.name||''),c0=startClub(p);
var V=S.vars;
V.name=nm;V.short=proper(p.short);V.first=nm.split(' ')[0]||nm;V.nation=nationName(p.nation);V.upnation=V.nation.toUpperCase();
V.age=p.age;V.season=p.season;V.lastSeason=p.season>1?p.season-1:null;V.shirt=p.shirt||null;V.homeCity=p.homeCity||null;
V.club0=c0?c0.name:null;V.myGround=c0?c0.ground:null;
V.school=p.school&&p.school.name?p.school.name:null;
V.kidAge=kidAge(p);V.followers=fmtNum(f.followers);V.team=mainTeam(p);
var R=p.stories&&isObj(p.stories.rival)&&p.stories.rival.id?p.stories.rival:null;
if(R){S.R=R;S.rivalRole='rv_'+(['sledger','showman','silent','veteran'].indexOf(R.persona)>=0?R.persona:'sledger');V.rival=R.name;V.rivalShort=proper(R.short||R.name);V.rivalTeam=R.team||null;}
if(isObj(f.lu)&&f.lu.id!==undefined&&f.lu.n)S.lunch=f.lu;
if(isObj(p.legacy)&&p.legacy.name)V.legacy=p.legacy.name;
return S;
}

var LAZY={

selRival:function(S){var x=S.p.stories&&S.p.stories.sel;return x&&x.name?x.name:null;},
capRival:function(S){
var st=S.p.stories,x=st&&st.cap;
if(!x&&st&&Array.isArray(st.pastRivals))st.pastRivals.forEach(function(r){if(r&&r.kind==='captain')x=r;});
return x&&x.name?x.name:null;
},
showStage:function(S){var R=S.p.stories&&S.p.stories.rival;return R&&R.next&&R.next.stage?R.next.stage:null;},
careerRuns:function(S){var t=tot(S);return t.runs?commas(t.runs):null;},
careerWkts:function(S){var t=tot(S);return t.wkts?t.wkts:null;},
careerAvg:function(S){return tot(S).avg;},
hundreds:function(S){var t=tot(S);return t.h100||null;},
fifties:function(S){var t=tot(S);return t.h50||null;},
ducks:function(S){var t=tot(S);return t.ducks||null;},
w5:function(S){var t=tot(S);return t.w5||null;},
potms:function(S){return S.p.stats&&S.p.stats.potm?S.p.stats.potm:null;},
nth:function(S){return S.m?ordinal(S.m):null;},
nextOpp:function(S){
var q=S.p.cur&&Array.isArray(S.p.cur.queue)&&S.p.cur.queue[0],P=Pro();
if(!q|| !P||typeof P.teamInfo!=='function')return null;
try{var ti=P.teamInfo(q.opp,S.p);return ti&&ti.name?ti.name:null;}catch(e){return null;}
},
great:function(S){
var W=Wd();
if(!W||typeof W.records!=='function')return null;
var key=S.p.id+':'+S.p.season;
if(GREAT.key!==key){
GREAT.key=key;GREAT.list=[];
try{['Test','ODI'].forEach(function(fk){W.records(fk,'runs',4).forEach(function(r){if(!r.you&&GREAT.list.indexOf(r.name)<0)GREAT.list.push(r.name);});});}catch(e){GREAT.list=[];}
}
return GREAT.list.length?GREAT.list[hash(S.p.id+':great:'+S.m)%GREAT.list.length]:null;
},
groundAvg:function(S){var r=groundRec(S);return r&&r.avg!==null&&r.m>=2?r.avg:null;},
groundM:function(S){var r=groundRec(S);return r&&r.m>=2?r.m:null;},
seasonRuns:function(S){var t=tot(S,true);return t.runs?commas(t.runs):null;},
seasonWkts:function(S){var t=tot(S,true);return t.wkts||null;},
seasonAvg:function(S){return tot(S,true).avg;},
seasonM:function(S){var t=tot(S,true);return t.m||null;},
seasonHundreds:function(S){var t=tot(S,true);return t.h100||null;},
seasonDucks:function(S){var t=tot(S,true);return t.ducks||null;}
};
var GREAT={key:null,list:[]};
function tot(S,season){var k=season?'_st':'_tt';return S[k]||(S[k]=careerTot(S.p,season?S.p.season:null));}
function groundRec(S){
if(S._gr!==undefined)return S._gr;
var P=Pro();
S._gr=null;
if(S.groundName&&P&&typeof P.recordAt==='function'){try{S._gr=P.recordAt(S.p,'at',S.groundName);}catch(e){S._gr=null;}}
return S._gr;
}
function val(S,k){
var v=S.vars[k];
if(v===undefined&&LAZY[k]){try{v=LAZY[k](S);}catch(e){v=null;}S.vars[k]=v===undefined?null:v;}
if(v===null||v===undefined||v===''||(typeof v==='number'&& !isFinite(v)))return null;
return String(v);
}
function fillable(S,e){for(var i=0;i<e.k.length;i++)if(val(S,e.k[i])===null)return false;return true;}

function fillT(S,t){
var out=one(pronFill(S,t).replace(/\{(\w+)\}/g,function(m,k,off){
var v=val(S,k);
if(v===null)return m;
return off===0|| /[.!?] $/.test(t.slice(Math.max(0,off-2),off))?v.charAt(0).toUpperCase()+v.slice(1):v;
}));

var kn=S.p?kidOf(S.p):'Alfie';
if(kn==='Alfie'&&TC.Pron&&TC.Pron.gSelf(S.p)==='f')kn='Millie';
return kn!=='Alfie'?out.replace(/\bAlfie\b/g,kn):out;
}


var ONE={runs:'run',wickets:'wicket',balls:'ball',overs:'over',matches:'match',catches:'catch',sixes:'six',fours:'four',fifties:'fifty',hundreds:'hundred',seasons:'season',games:'game'};
function one(s){return s.replace(/(^|[^\d.\-\/])1 (runs|wickets|balls|overs|matches|catches|sixes|fours|fifties|hundreds|seasons|games)\b/g,function(m,pre,w){return pre+'1 '+ONE[w];});}




function pronFill(S,t){
if(!TC.Pron||t.indexOf('{')<0)return t;


var roles={},m,wW=TC.Pron.gSelf(S.p)==='f';
PRON_ROLE.lastIndex=0;
while((m=PRON_ROLE.exec(t))){
var r=m[1];
if(roles[r]===undefined)roles[r]=r==='legacy'?TC.Pron.gSelf(S.p.legacy):wW?'f':(r==='rival'||r==='rivalShort')&&S.R?S.R:val(S,r)||'m';
}
return TC.Pron.fill(t,TC.Pron.gSelf(S.p),roles);
}

function ownWord(p,w){return TC.Pron?TC.Pron.of(TC.Pron.gSelf(p))[w]:w;}

function lastUse(r,id){
var i=r.lastIndexOf(id);
while(i>0&&i%IDW)i=r.lastIndexOf(id,i-1);
return i>=0&&i%IDW===0?i/IDW: -1;
}
function counts(S){
if(!S.counts){

var c={},ps=S.f.posts,n=0;
for(var i=0;i<ps.length&&n<RECENT;i++){if(isFanId(ps[i].h))continue;c[ps[i].h]=(c[ps[i].h]||0)+1;n++;}
S.counts=c;
}
return S.counts;
}

function voiceFor(S,r){
var u=S.usedV;
if(r==='fan'){
var best=null,bc=1e9,c=counts(S);
FANS.forEach(function(v){if(u[v])return;var n=(c[v]||0)*10+hash(S.p.id+v+S.f.seq)%7;if(n<bc){bc=n;best=v;}});
return best;
}
if(r==='mate'){for(var i=0;i<S.mates.length;i++)if(!u[S.mates[i]])return S.mates[i];return null;}
if(r==='lunch')return S.lunch&& !u['lunch:'+S.lunch.id]?'lunch:'+S.lunch.id:null;
if(r==='club')return S.club&& !u['club:'+(S.club.ref||S.club.id||S.club.short)]?'club:'+(S.club.ref||S.club.id||S.club.short):null;
if(r==='mum')return u.mum?null:'mum';
if(r==='kid'||r==='teen'||r==='grown')return r===kidRole(S.p)&& !u.kid?'kid':null;
if(r==='superfan')return S.f.voices.superfan&& !u.superfan?'superfan':null;
if(r.indexOf('rv_')===0)return S.R&&r===S.rivalRole&&(u['rival:'+S.R.id]||0)<2?'rival:'+S.R.id:null;
return VOICES[r]&& !u[r]?r:null;
}
function materialize(S,r,vid){
var p=S.p;
if(r==='mate')mateVoice(p,S.mateById[vid]);
else if(r==='lunch')lunchVoice(p,S.lunch);
else if(r==='club')clubVoice(p,S.club);
else if(r==='mum')mumVoice(p);
else if(r==='kid'||r==='teen'||r==='grown')kidVoice(p);
else if(r.indexOf('rv_')===0)rivalVoice(p,S.R);
}
function affKey(r){return r.indexOf('rv_')===0?'rival':r;}
function weightOf(S,r,c){
var a=AFF[affKey(r)]||AFF.fan,m=meta(c),w=a.w;
if(m.tone>0&&a.pos)w*=a.pos;
if(m.tone<0&&a.neg)w*=a.neg;
for(var i=0;i<m.tags.length;i++)if(a[m.tags[i]])w*=a[m.tags[i]];
if(a.lv&&a.lv[S.level]!==undefined)w*=a.lv[S.level];
var vid=voiceFor(S,r);
if(!vid||w<=0)return 0;
return w/(1+1.1*(counts(S)[vid]||0));
}
function wpick(S,cand){
var t=0,i;
for(i=0;i<cand.length;i++)t+=cand[i].w;
var x=S.rng()*t;
for(i=0;i<cand.length;i++){x-=cand[i].w;if(x<=0)return i;}
return cand.length-1;
}


function pickLine(S,r,c,lru){
var pl=pool(r,c);
if(!pl)return null;

var win=S.f.r,fresh=[],old=null,oi=win.length/IDW-LRU_MIN;
for(var i=0;i<pl.length;i++){
var e=pl[i];
if(S.used[e.id]|| !fillable(S,e))continue;
var ri=e.pass? -1:lastUse(win,e.id);
if(ri<0)fresh.push(e);
else if(ri<oi){oi=ri;old=e;}
}
if(fresh.length)return fresh[Math.floor(S.rng()*fresh.length)];
return lru?old:null;
}
function likesFor(S,v,r,tone,weight){
var f=S.f,k=v.kind==='world'||v.kind==='media'?0.012:v.kind==='pundit'?0.02:v.kind==='club'?0.03:v.kind==='mate'?0.05:v.kind==='rival'?0.06:0.008;
var base=f.followers*k*(0.6+(hash(f.seq+':'+v.id)%100)/80)*num(weight,1)*(ROLE_LIKES[affKey(r)]||1);
return Math.max(1,Math.round(base*(tone<0?0.8:1)));
}

function emit(S,r,c,e,b,o){
o=o||{};
var vid=o.vid||voiceFor(S,r);
if(!vid|| !e)return null;
materialize(S,r,vid);
var p=S.p,f=S.f,text=fillT(S,e.t);
if(o.re)text=voice(p,o.re.h).handle+(/^[.,!?;:]/.test(text)?'':' ')+text;
var kc=b&&b.c&& !o.re?b.c:c,m=meta(kc),tone=b&&b.tone!==undefined?b.tone:m.tone,a=affKey(r);
if(tone>0&&(a==='doom'||a==='dev'||a==='larry'))tone=0;
if(tone<0&&(a==='mum'||a==='hype'||a==='kid'||a==='teen'||a==='grown'||a==='superfan'||a==='gravy'))tone=0;
var v=voice(p,vid),likes=likesFor(S,v,r,tone,b&&b.w);
var x={id:'f'+(++f.seq),s:p.season,m:S.m,h:vid,t:text,likes:likes,rts:Math.round(likes*(0.08+(hash(f.seq)%20)/100)),
k:e.gem?'gem':kc,tone:tone};
if(!e.pass)x.l=e.id;
if(b&&b.cb)x.cb=1;
if(o.re)x.re=o.re.id;
S.used[e.id]=1;S.usedV[vid]=(S.usedV[vid]||0)+1;if(!e.pass)S.ids.push(e.id);
x.__imp=(b&&b.imp||0);x.__i=S.out.length;x.__r=r;if(o.re)x.__re=o.re;
S.out.push(x);
if(b&&b.core!==false&&tone)S.buzz+=tone;
return x;
}

function postBeat(S,b,must){

var gem=(b.imp||0)<3&& !b.noGem&&S.rng()<GEM;
var chain=[b.c].concat(fallOf(b.c)),tail=b.roles||b.req?(meta(b.c).tone>0?['good','general']:meta(b.c).tone<0?['bad','general']:['general']):[];
if(b.tail!==false)chain=chain.concat(tail);
for(var ci=0;ci<chain.length;ci++){
var c=chain[ci],roles=b.roles||rolesFor(c),cand=[];
for(var i=0;i<roles.length;i++){
var r=roles[i];
if(!b.roles&&r.indexOf('rv_')===0)continue;
if(b.not&&b.not.indexOf(affKey(r))>=0)continue;
if(!pool(r,c))continue;
var w=b.roles?(voiceFor(S,r)?1:0):weightOf(S,r,c);
if(w>0)cand.push({r:r,w:w});
}
while(cand.length){
var k=wpick(S,cand),rr=cand[k].r,e=null;
if(gem){e=pickLine(S,rr,'gem');if(e)e={t:e.t,id:e.id,k:e.k,gem:true};}
if(!e)e=pickLine(S,rr,c);
if(e)return emit(S,rr,c,e,b);
cand.splice(k,1);
}
}
if(!must)return null;

for(var cj=0;cj<chain.length;cj++){
var rl=b.roles||rolesFor(chain[cj]);
for(var j=0;j<rl.length;j++){
if(!b.roles&&rl[j].indexOf('rv_')===0)continue;
if(!voiceFor(S,rl[j]))continue;
var e2=pickLine(S,rl[j],chain[cj],true);
if(e2)return emit(S,rl[j],chain[cj],e2,b);
}
}
return null;
}

function play(S,beats){
beats.forEach(function(b,i){b.__i=i;});
beats.sort(function(a,b){return(b.imp||0)-(a.imp||0)||a.__i-b.__i;});
beats.forEach(function(b){
if(b.p!==undefined&&S.rng()>=b.p)return;
if(b.vars)for(var k in b.vars)S.vars[k]=b.vars[k];
var n=b.n||1;
for(var i=0;i<n;i++){
if(S.out.length>=S.cap&& !b.force)return;
if(!postBeat(S,b,i===0&& !!b.req))break;
}
});
}
function pkey(r){return r.indexOf('rv_')===0?'rival':FANS.indexOf(r)>=0||r==='fan'?'fan':r==='teen'||r==='grown'?'kid':r;}

function threads(S,prob){
if(!S.out.length||S.rng()>=prob)return;
var cand=[];
S.out.forEach(function(x){if(!x.__re&&x.k!=='gem'&&REPLY[pkey(x.__r)])cand.push({x:x,w:PARENT_W[pkey(x.__r)]||1});});
if(!cand.length)return;
var par=cand[wpick(S,cand)].x,pk=pkey(par.__r),reps=[];
REPLY[pk].forEach(function(rw){
var r=rw[0]==='kid'?kidRole(S.p):rw[0];
if(rw[0]==='teen'||rw[0]==='grown')return;
var vid=voiceFor(S,r);
if(vid&&vid!==par.h&&(pool(r,'re_'+pk)||pool(r,'re_any')))reps.push({r:r,w:rw[1]/(1+0.8*(counts(S)[vid]||0))});
});
while(reps.length){
var k=wpick(S,reps),r=reps[k].r,ctx='re_'+pk,e=pickLine(S,r,ctx);
if(!e){ctx='re_any';e=pickLine(S,r,ctx);}
if(e){
var y=emit(S,r,ctx,e,{imp:par.__imp,tone:0,w:0.5,core:false},{re:par});

if(y&&S.rng()<0.3){
var e2=pickLine(S,par.__r,'retort');
if(e2)emit(S,par.__r,'retort',e2,{imp:par.__imp,tone:0,w:0.4,core:false},{re:y,vid:par.h});
}
return;
}
reps.splice(k,1);
}
}

function commit(S){
var f=S.f,out=S.out;
if(!out.length)return[];
var tops=out.filter(function(x){return!x.__re;}).sort(function(a,b){return b.__imp-a.__imp||a.__i-b.__i;});
var ordered=[];
function add(x){ordered.push(x);out.forEach(function(y){if(y.__re===x)add(y);});}
tops.forEach(add);
ordered.forEach(function(x){delete x.__imp;delete x.__i;delete x.__re;delete x.__r;});
f.posts=ordered.concat(f.posts);
if(f.posts.length>MAX)f.posts.length=MAX;
f.r+=S.ids.join('');
if(f.r.length>WIN*IDW)f.r=f.r.slice(f.r.length-WIN*IDW);
S.out=[];S.ids=[];S.usedV={};S.counts=null;
prune(S.p);
return ordered;
}

function prune(p){
var f=p.feed,keys=Object.keys(f.voices);
if(keys.length<=30)return;
var keep={mum:1,kid:1,superfan:1};
f.posts.forEach(function(x){keep[x.h]=1;});
if(isObj(f.lu))keep['lunch:'+f.lu.id]=1;
var R=p.stories&&p.stories.rival;
if(R&&R.id)keep['rival:'+R.id]=1;
keys.forEach(function(k){if(!keep[k])delete f.voices[k];});
}
function remember(S,k,o){
var f=S.f,m={k:k,s:S.p.season,m:S.m};
if(o)for(var key in o)if(o[key]!==undefined&&o[key]!==null&&o[key]!=='')m[key]=o[key];
f.mem.unshift(m);
if(f.mem.length>MEM)f.mem.length=MEM;
return m;
}
function recall(S,pred){var f=S.f;for(var i=0;i<f.mem.length;i++)if(pred(f.mem[i]))return f.mem[i];return null;}
function cooled(S,key,gap){var at=S.f.cd[key];return at===undefined||S.m-at>=gap;}
function cool(S,key){S.f.cd[key]=S.m;}

var PAST={duck:'that duck',golden:'that golden duck',pair:'the pair',drop:'that dropped catch',final_lost:'the final',final_won:'the final',
hattrick:'the hat-trick',record:'the world record',dropped:'the time {he} was dropped',cap:'{his} first cap',debut:'{his} debut',tenfor:'the ten-for',
lost_big:'the hammering',rain:'the washout',run_out:'that run-out',bad_shot:'that shot'};
function pastVars(S,m){
var V=S.vars;
V.pastOpp=m.opp||null;V.pastSeason=m.s||null;V.pastGround=m.g||null;V.pastComp=m.comp||null;V.pastQuote=m.q||null;
V.pastRuns=m.k==='hundred'||m.k==='big'?m.v:m.k==='duck'||m.k==='golden'||m.k==='pair'?0:(typeof m.v==='number'?m.v:null);
V.pastFig=m.k==='fivefor'||m.k==='hammered'||m.k==='tenfor'?m.v:null;
V.pastWhat=PAST[m.k]?(TC.Pron?TC.Pron.fill(PAST[m.k],TC.Pron.gSelf(S.p)):PAST[m.k]):(m.k==='hundred'||m.k==='big'?'the '+m.v:m.k==='fivefor'||m.k==='hammered'?'the '+m.v:null);
V.ago=S.p.season-m.s<=0?'this season':S.p.season-m.s===1?'last season':(S.p.season-m.s)+' seasons ago';
}




function syncWrite(p){
var f=ensure(p);
if(typeof f.ls!=='number'){
f.ls=p.season;
if(p.season===1&&(p.stats?p.stats.matches:0)<=1&& !f.posts.length){
var S0=session(p,'start');
S0.club=clubOfStart(p);S0.cap=4;
play(S0,[{c:'career_start',imp:3,n:4,req:true}]);
threads(S0,0.5);
commit(S0);
}
return;
}
if(p.season<=f.ls)return;
var S=session(p,'season',f.ls),beats=[],nt=p.stories&&isObj(p.stories.night)?p.stories.night:null;
if(nt&&nt.season===f.ls&&Array.isArray(nt.won)&& !nt.won.length&&f.x.aw!==f.ls){
var cat=null;
(nt.categories||[]).forEach(function(c){if(!cat&&Array.isArray(c.nominees)&&c.nominees.some(function(n){return n&&n.you;}))cat=c.title;});
if(cat)beats.push({c:'awards_none',imp:2,n:2,vars:{awardCat:titleCase(cat),lastSeason:f.ls}});
}
S.vars.team=mainTeam(p);
beats.push({c:'season_start',imp:3,n:4,req:true});
beats.push({c:'pred_season',imp:2.5,n:1,roles:['prof'],p:0.7});
S.cap=6;
play(S,beats);
threads(S,0.45);
f.ls=p.season;
commit(S);
}
function clubOfStart(p){
var id=String(p.startClub||'').split(':')[1],C=PD()&&PD().club?PD().club(id):null;
return C?{ref:p.startClub,name:C.name,short:C.short,kit:C.kit||null}:null;
}

function syncRead(p){
var f=p&&p.feed;
if(!isObj(f)|| !isObj(f.x))return;
var hof=p.stories&&p.stories.retire&&isObj(p.stories.retire.hof)?p.stories.retire.hof:null;
if(!(p.retired&& !f.x.ret)&& !(hof&& !f.x.hof))return;
var S=session(p,'farewell',f.x.ret?'h':'r'),beats=[];
if(p.retired&& !f.x.ret){f.x.ret=1;beats.push({c:'retired',imp:6,n:5,req:true});}
if(hof&& !f.x.hof){
f.x.hof=1;
S.vars.hof=hof.level==='world'?'the Hall of Fame':hof.level==='national'?'the '+S.vars.nation+' Hall of Fame':S.vars.club0?'the '+S.vars.club0+' Hall of Fame':null;
S.vars.hofTier=hof.tier?titleCase(hof.tier):null;
beats.push({c:'hof',imp:5,n:4,req:true});
}
S.cap=9;
play(S,beats);
threads(S,0.6);
commit(S);
}



function marginOf(fm){
var r=fm&&fm.result,t=r&&typeof r.text==='string'?r.text:'',m=r&&r.margin,out={runs:null,wkts:null,inns:false};
if(isObj(m)){if(m.innings)out.inns=true;if(typeof m.runs==='number')out.runs=m.runs;if(typeof m.wickets==='number')out.wkts=m.wickets;}
var mm= /by (an innings and )?(\d+) (run|wicket)/.exec(t);
if(mm){if(mm[1])out.inns=true;if(mm[3]==='run')out.runs= +mm[2];else out.wkts= +mm[2];}
return out;
}

function hatTrick(fm,pid){
var log=fm&&Array.isArray(fm.log)?fm.log:[],run=0;
for(var i=0;i<log.length;i++){
var e=log[i];
if(!e||e.b!==pid)continue;
if(e.t==='wide'||e.t==='noball'||e.t==='nb'||e.t==='wd')continue;
if(e.w&&e.w!=='run_out'){run++;if(run>=3)return true;}else run=0;
}
return false;
}
function dotsOf(fm,pid){
var log=fm&&Array.isArray(fm.log)?fm.log:[],n=0,seen=false;
for(var i=0;i<log.length;i++){var e=log[i];if(e&&e.s===pid){seen=true;if(!e.r&& !e.x&& !e.w)n++;}}
return seen?n:null;
}
function groundIdOf(fm,name){
if(fm&&typeof fm.venue==='string'&&GROUNDS.indexOf(fm.venue)>=0)return fm.venue;
var G=PD()&&PD().HOME_GROUNDS&&PD().HOME_GROUNDS.names;
if(!G|| !name)return null;
for(var id in G)if(String(name).indexOf(G[id])===0)return id;
return null;
}














var FAN_ID='fancameo',FAN_GAP=8,FAN_COLOR='#F2A93B',FAN_APART=3;
var FAN_LINES={
fifty:["Fifty for {short}! Watched every ball of it. Great batting.",
"{runs} today for {short}. Lovely to watch.",
"Good fifty from {short} today. Keep going, the hundred will come."],
hundred:["A hundred for {short}! What an innings. So happy for you.",
"{runs} runs today. I watched the whole innings and it was worth it.",
"A hundred! I've followed this career from the start, {short}. Proud moment."],
duck:["Out for nought today. It happens to every batter. The runs will come next match, {short}.",
"Tough day, {short}. One innings doesn't change anything. Still backing you."],
win:["Big win for {team} today. Great to watch.",
"What a result for {team}! Well played, {short}.",
"Good win for {team} today. Well done, everyone."],
final:["{team} are the champions! Well done, {short}, and well done to the whole team."],
callup:["{short} is in the {team} squad! Well deserved.",
"Called up by {team}. All that hard work is paying off, {short}."],
recall:["Back in the {team} squad. Good to see, {short}."]
};

var FAN_OF={fifty:'fifty',first50:'fifty',hundred:'hundred',first100:'hundred',big:'hundred',giant:'hundred',
duck:'duck',golden:'duck',pair:'duck',won_big:'win',semi_won:'win',final_won:'final',lg_final_won:'final',
callup_dom:'callup',callup_fr:'callup',callup_nat:'callup',recall:'recall'};

var FAN_CHANCE={hundred:50,final:50,callup:50,recall:50,fifty:34,duck:34,win:20};


var KABIR_ID='fankabir',KABIR_COLOR='#4FB0C6';
var KABIR_LINES={
fifty:["Fifty for {short}! Said it from match one: this one can bat.",
"{short} with {runs} today. I was here from the first match and this is why.",
"Fifty up for {short}! Watching every innings, like always."],
hundred:["A HUNDRED for {short}! I called it early. Told everyone.",
"Hundred for {short}! One of the first to follow this career and today was worth it all.",
"{runs} for {short}! Been here since day one. Absolute peak."],
duck:["Out for nought. Doesn't matter, {short}. I was here before the runs and I'm still here.",
"A duck today. Next match, {short}. Still backing you, same as day one."],
win:["Big win for {team}! Absolute peak.",
"Great win for {team}. Following since the first match and it keeps getting better."],
final:["CHAMPIONS! {team} win it. Followed {short} since match one and this is the best day yet.",
"Champions! I said it from the start, {short}. Well played, {team}."],
callup:["Called it! {short} is in the {team} squad. I've said so since the very first match.",
"Into the {team} squad! I knew it from day one, {short}."],
recall:["{short} is back in the {team} squad! Never stopped backing you.",
"{team} picked you again, {short}. I never stopped believing."],
loss:["Loss today. Head up, {short}. I've been here since the first match and I'm not going anywhere.",
"Not our day, {team}. Still watching, still backing you, {short}.",
"Tough loss for {team}. It's one match. The next one is ours."]
};

var KABIR_OF={lost_big:'loss',lost_close:'loss',semi_lost:'loss',final_lost:'loss',lg_final_lost:'loss'};
for(var fok in FAN_OF)if(Object.prototype.hasOwnProperty.call(FAN_OF,fok))KABIR_OF[fok]=FAN_OF[fok];
var KABIR_CHANCE={hundred:50,final:50,callup:50,recall:50,fifty:34,duck:34,win:20,loss:20};


var FAN_DEFS={
fancameo:{id:FAN_ID,mark:'fc',salt:':fancameo:',lines:FAN_LINES,of:FAN_OF,chance:FAN_CHANCE,color:FAN_COLOR},
kabir:{id:KABIR_ID,mark:'fk',salt:':fankabir:',lines:KABIR_LINES,of:KABIR_OF,chance:KABIR_CHANCE,color:KABIR_COLOR}
};
function fanOk(F){return F&&typeof F.handle==='string'&&F.handle&&typeof F.display==='string'&&F.display?F:null;}

function fanList(){
var D=TC.Data,L=D&&Array.isArray(D.FAN_CAMEOS)?D.FAN_CAMEOS:D&&D.FAN_CAMEO?[D.FAN_CAMEO]:[],out=[];
for(var i=0;i<L.length;i++){var F=fanOk(L[i]),d=F?FAN_DEFS[F.id||'fancameo']:null;if(d)out.push({F:F,d:d});}
return out;
}
function isFanId(id){return id===FAN_ID||id===KABIR_ID;}

function fanVoice(id){
var L=fanList();
for(var i=0;i<L.length;i++)if(L[i].d.id===id)return{id:id,handle:L[i].F.handle,name:L[i].F.display,kind:'fan',verified:false,color:L[i].d.color,initials:initials(L[i].F.display)};
return null;
}



function fanPost(S,ctxs,posted){
if(!posted|| !posted.length||S.level==='school')return null;
var L=fanList();
for(var i=0;i<L.length;i++){

var near=false;
for(var j=0;j<L.length&& !near;j++){
var o=j===i?null:isObj(S.f[L[j].d.mark])?S.f[L[j].d.mark]:null;
if(o&&(Math.abs(S.m-num(o.m,-99))<FAN_APART||o.q===S.f.seq))near=true;
}
var x=near?null:fanPostOf(S,ctxs,posted,L[i].d);
if(x)return x;
}
return null;
}
function fanPostOf(S,ctxs,posted,d){
var p=S.p,f=S.f,OF=d.of;
var c=null,pk=null;
for(var i=0;i<ctxs.length&& !pk;i++)if(ctxs[i]&&OF[ctxs[i]]){c=ctxs[i];pk=OF[c];}
if(!pk)return null;
var was=isObj(f[d.mark])?f[d.mark]:null;
if(was&&(S.m-num(was.m,-99)<FAN_GAP||was.q===f.seq))return null;
var h=hash(p.id+d.salt+p.season+':'+S.m+':'+c);
if(h%100>=(d.chance[pk]||34))return null;


var pl=d.lines[pk],used=was&&isObj(was.u)?was.u:{},at0=num(used[pk],0),li= -1;
for(var j=0;j<pl.length&&li<0;j++){
var jj=(at0+j)%pl.length,ks=pl[jj].match(/\{(\w+)\}/g)||[],okj=true;
for(var q=0;q<ks.length;q++)if(val(S,ks[q].slice(1,-1))===null)okj=false;
if(okj)li=jj;
}
if(li<0)return null;
var text=fillT(S,pl[li]);
var likes=Math.max(1,Math.round(f.followers*0.008*(0.6+(Math.floor(h/7)%100)/80)));
var x={id:'f'+(f.seq-0.5),s:p.season,m:S.m,h:d.id,t:text,likes:likes,rts:Math.round(likes*(0.08+(Math.floor(h/11)%20)/100)),
k:c,tone:pk==='duck'||pk==='loss'?0:1};

var at=0;
while(at<f.posts.length&&posted.indexOf(f.posts[at])>=0)at++;
f.posts.splice(at,0,x);
if(f.posts.length>MAX)f.posts.length=MAX;
var u={};
for(var uk in used)if(Object.prototype.hasOwnProperty.call(used,uk))u[uk]=used[uk];
u[pk]=li+1;
f[d.mark]={m:S.m,s:p.season,q:f.seq,n:(was?num(was.n,0):0)+1,u:u};
return x;
}

function afterMatch(p,fm,ctx){
var f=ensure(p);
if(!f)return[];
syncWrite(p);
var S=session(p,'match'),V=S.vars,fx=ctx&&ctx.fx||{},rep=ctx&&ctx.report||{},beats=[];
var yb=rep.yourBatting||null,yw=rep.yourBowling||null,best=yb?(yb.best||yb):null,bw=yw?(yw.best||yw):null;
var me=rep.event&&rep.event.team||{},opp=rep.event&&rep.event.opponent||{};
var level=fx.level||(rep.event&&rep.event.level)||'club',format=fx.format||(rep.event&&rep.event.format)||(fm&&fm.format)||'T20';
var test=format==='TEST',white= !test,pid=fm&&fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:p.id;
S.level=level;
var Sr=St(),rating=rep.stories&&typeof rep.stories.rating==='number'?rep.stories.rating:null,ratings=null;
try{ratings=Sr&&typeof Sr.ratings==='function'?Sr.ratings(p):null;}catch(e){ratings=null;}

V.team=me.name||me.short||V.team;V.opp=opp.name||opp.short||null;V.oppShort=opp.short||null;
V.format=test?(level==='international'?'Test':level==='school'?'three-day':level==='u19'?'Youth Test':'first-class'):format==='ODI'?(level==='school'?'50-over':level==='u19'?'Youth ODI':'ODI'):format;
V.level=level;V.result=rep.result||null;
V.comp=fm&&fm.event&&fm.event.name?fm.event.name:rep.event&&rep.event.competition?compLabel(p,rep.event.competition):null;
if(best){
V.runs=best.runs|0;V.balls=best.balls|0;V.fours=best.fours|0;V.sixes=best.sixes|0;
V.sr=best.balls?(best.runs*100/best.balls).toFixed(1):null;V.how=best.notOut?null:HOW[best.how]||null;
V.bowlerOut= !best.notOut&&best.out&&best.out.bowler?proper(best.out.bowler):null;
V.score=yb&&yb.text?yb.text:(best.runs|0)+(best.notOut?'*':'');
}
if(bw){
V.fig=bw.wkts+'/'+bw.runs;V.wkts=bw.wkts;V.runsc=yw.runs;V.overs=yw.overs||null;
V.econ=yw.balls?(yw.runs*6/yw.balls).toFixed(2):null;V.maidens=yw.maidens||null;
if(yw.text)V.figs=yw.text;

V.nw=NUMW[bw.wkts]||String(bw.wkts);V.NW=V.nw.toUpperCase();V.nwRest=bw.wkts<=10?NUMW[10-bw.wkts]:null;V.pct5=bw.wkts*20;
}
V.catches=rep.catches||null;V.drops=rep.drops||null;
V.rating=rating!==null?rating.toFixed(1):null;
V.avg=ratings&&ratings.season&&ratings.season.avg!==null&&ratings.season.avg!==undefined?ratings.season.avg:null;
var dd=dotsOf(fm,pid);
V.dots=dd!==null&&dd>=4?dd:null;

var gname=fm&&fm.venueName?fm.venueName:null;
if(!gname&&fx.key&&Pro()&&typeof Pro().venueOf==='function'){try{gname=Pro().venueOf(p,fx);}catch(e){gname=null;}}
S.groundName=gname;
V.ground=gname||null;V.groundShort=gname?String(gname).split(',')[0]:null;
var gid=groundIdOf(fm,gname),cond=fm&&isObj(fm.conditions)?fm.conditions:null;
if(cond){
var sky=test&&Array.isArray(cond.days)&&cond.days.length?cond.days[0]:cond.sky;
V.temp=typeof cond.temp==='number'?cond.temp:null;V.wind=typeof cond.wind==='number'?cond.wind:null;V.sky=sky||null;
S.wx=cond.time==='night'&&hash(p.id+S.m+'lt')%2?'lights':num(cond.dew,0)>=0.5&&hash(p.id+S.m+'dw')%2?'dew':
num(cond.wind,0)>=28&&hash(p.id+S.m+'wd')%2?'windy':sky&&CONTEXTS['weather_'+sky]?'weather_'+sky:'weather';
}
var sas= !!(cond&&typeof cond.country==='string'&&SAS_GROUND[cond.country.toUpperCase()]);
var LU=sas?LUNCH_SAS:LUNCH,SN=sas?SNACK_SAS:SNACK;
V.lunch=LU[hash(p.id+':lunch:'+S.m)%LU.length];V.snack=SN[hash(p.id+':snack:'+S.m)%SN.length];
V.pie=PIES[hash(p.id+':pie:'+S.m)%PIES.length];

var side=fm&&fm.teams?(fm.teams.A&&(fm.teams.A.players||[]).some(function(x){return x.isPlayer||x.id===pid;})?'A':fm.teams.B&&(fm.teams.B.players||[]).some(function(x){return x.isPlayer||x.id===pid;})?'B':'A'):null;
var tm=side?fm.teams[side]:null,others=tm&&Array.isArray(tm.players)?tm.players.filter(function(x){return x&& !x.isPlayer&&x.id!==pid&&x.id!==undefined;}):[];
S.club=me&&(me.ref||me.short)?me:tm?{ref:tm.ref||tm.id,name:tm.name,short:tm.short,kit:tm.kit}:null;
var teamRef=me.ref||(tm&&(tm.ref||tm.id))||null;
if(others.length&&teamRef){
if(!isObj(f.lu)||f.lu.t!==teamRef){
var lp=others.slice().sort(function(a,b){return hash(a.id+':lunch')-hash(b.id+':lunch');})[0];
f.lu={t:teamRef,id:lp.id,n:lp.name||lp.short||'Team-mate'};
}
S.lunch=f.lu;
}
var rot=hash(p.id+':mates:'+S.m);
others.filter(function(x){return!S.lunch||x.id!==S.lunch.id;}).sort(function(a,b){return(hash(a.id+':'+rot)%997)-(hash(b.id+':'+rot)%997);}).forEach(function(x){
var id='mate:'+x.id;
S.mates.push(id);S.mateById[id]=x;
});
if(others.length)V.mate=proper(others[rot%others.length].short||others[rot%others.length].name);
var topM=null;
(fm&&Array.isArray(fm.innings)?fm.innings:[]).forEach(function(inn){
if(!inn|| !Array.isArray(inn.batters))return;
inn.batters.forEach(function(b){
var pl=b&&(b.player||b),id=pl&&pl.id;
if(id===undefined||id===pid||(pl&&pl.isPlayer)|| !others.some(function(o){return o.id===id;}))return;
if((b.runs|0)>=30&&(!topM||b.runs>topM.runs))topM={runs:b.runs|0,short:pl.short||b.short||pl.name};
});
});
if(topM){V.mateTop=proper(topM.short);V.mateTopRuns=topM.runs;}


var role=p.role,bats=role==='batter'|| /^allrounder/.test(role),batC=null,batImp=0,batN=1,bat2=null;
var duckOut= !!(best&&best.runs===0&& !best.notOut);
if(best&& !best.dnb){
var r0=best.runs|0,how=best.how,sr=best.balls?r0*100/best.balls:0;
var pair= !!(yb&&Array.isArray(yb.innings)&&yb.innings.length>=2&&yb.innings.every(function(x){return(x.runs|0)===0&& !x.notOut;}));
if(r0>=150){batC='big';batImp=r0>=400?5.6:5.2;batN=3;}
else if(r0>=100){batC='hundred';batImp=4.6;batN=3;}
else if(r0>=50){batC='fifty';batImp=3;batN=2;}
else if(pair){batC='pair';batImp=3;batN=2;}
else if(duckOut){batC=(best.balls|0)<=1?'golden':'duck';batImp=bats?(batC==='golden'?3:2.5):1.6;batN=bats?2:1;}
else if(how==='run_out'&& !best.notOut){batC='run_out';batImp=bats?2:1.2;batN=1;}
else if(best.notOut&&r0>=20&&rep.won){batC='not_out';batImp=2;batN=1;}
else if(!best.notOut&&r0>=15){
var bad=how==='stumped'||how==='hit_wicket'||(how==='caught'&&(white&&sr>=140||hash(p.id+':shot:'+S.m)%3===0));
batC=bad?'bad_shot':'start';batImp=bats?1.5:1;batN=1;
}else if(!best.notOut&&bats){batC='cheap';batImp=1.4;batN=1;}
if(white&&r0>=20){
if((best.sixes|0)>=5)bat2='sixes';
else if(sr>=200&&r0>=25)bat2='blitz';
else if(sr<70&&(best.balls|0)>=25)bat2='crawl';
}
}

var bowlC=null,bowlImp=0,bowlN=1,par={T10:10,T20:8,ODI:5.5,TEST:3.2}[format]||8;
if(yw&&(yw.balls|0)>=6){
var econ=yw.runs*6/yw.balls,w0=bw?bw.wkts:yw.wkts;
if(hatTrick(fm,pid)){bowlC='hattrick';bowlImp=5.4;bowlN=3;}
else if(test&&(yw.wkts|0)>=10){bowlC='tenfor';bowlImp=5.2;bowlN=3;}
else if(w0>=5){bowlC='fivefor';bowlImp=4.4;bowlN=3;}
else if(w0>=3){bowlC='threefor';bowlImp=2.5;bowlN=2;}
else if(yw.balls>=12&&econ>=par*1.4&&w0<=1){bowlC='hammered';bowlImp=2.1;bowlN=2;}
else if(white&&(yw.maidens|0)>=1){bowlC='maiden';bowlImp=1.4;}
else if(yw.balls>=18&&econ<=par*0.72){bowlC='tidy';bowlImp=1.3;}
else if(yw.balls>=18&& !w0){bowlC='wicketless';bowlImp=1;}
}

var miles=[];
(rep.milestones||[]).forEach(function(mm){
var id=String(mm.id||''),kind=mm.kind;
if(kind==='cap'){var cn= /#(\d+)/.exec(mm.text||''),cf= /^(Test|ODI|T20I)/.exec(mm.text||'');miles.push({c:'cap',imp:4.8,n:3,req:true,vars:{capno:cn?cn[1]:null,capFmt:cf?cf[1]:null}});V.capno=cn?cn[1]:null;}
else if(kind==='debut')miles.push({c:'debut',imp:2.6,n:2});
else if(id.indexOf('youngest:')===0)miles.push({c:'youngest',imp:5.2,n:3,req:true});
else if(id==='first50'&&batC==='fifty')batC='first50';
else if((id==='first100'||id==='test100')&&(batC==='hundred'||batC==='big'))batC='first100';
else if((id==='first5w'||id==='test5w')&&bowlC==='fivefor')bowlC='first5';
else if(id==='firstwkt')miles.push({c:'firstwkt',imp:2.4,n:1,p:0.85});
else if(id.indexOf('runs:')===0)miles.push({c:'runs_mile',imp:3.2,n:2,vars:{mile:commas(+id.split(':')[1]||0)}});
else if(id.indexOf('wkts:')===0)miles.push({c:'wkts_mile',imp:3.2,n:2,vars:{mile:id.split(':')[1]}});
else if(id.indexOf('caps:')===0)miles.push({c:'caps_mile',imp:3.2,n:2,vars:{mile:id.split(':')[1]}});
else if(id==='record:hs')miles.push({c:'best',imp:1.8,n:1,p:0.7,vars:{bestWhat:'a career-best '+V.runs}});
else if(id==='record:bbi')miles.push({c:'best',imp:1.8,n:1,p:0.7,vars:{bestWhat:'career-best figures of '+V.fig}});
});
(rep.records||[]).forEach(function(r){
if(!r|| !r.you)return;
miles.push({c:'record',imp:6,n:4,req:true,vars:{record:String(r.text||'').replace(/^RECORD: /,'')}});
remember(S,'record',{opp:V.opp,g:V.groundShort});
});
(rep.fastest||[]).forEach(function(q){if(q&&q.prev)miles.push({c:'fastest',imp:1.5,n:1,p:0.6,vars:{fastBalls:q.balls,fastWhat:q.t===100?'hundred':'fifty'}});});

if(rep.oddNews&&TC.Oddballs&&typeof TC.Oddballs.shortText==='function')miles.push({c:'oddball',imp:1.4,n:1,p:0.8,vars:{odd:TC.Oddballs.shortText(rep.oddNews)}});
if(batC)beats.push({c:batC==='big'&&best&&(best.runs|0)>=400?'giant':batC,imp:batImp,n:batN,req:batImp>=2});
if(bat2)beats.push({c:bat2,imp:1.1,n:1,p:0.55});
if(bowlC)beats.push({c:bowlC,imp:bowlImp,n:bowlN,req:bowlImp>=2});
miles.forEach(function(b){beats.push(b);});

if((rep.drops|0)>=1)beats.push({c:'drop',imp:2,n:(rep.drops|0)>=2?2:1,p:0.9});
else if((rep.catches|0)>=2)beats.push({c:'catches',imp:1.6,n:1,p:0.8});
else if((rep.catches|0)===1)beats.push({c:'catch',imp:0.9,n:1,p:0.4});


if((rep.directHits|0)>=1)beats.push({c:'direct_hit',imp:2.2,n:2,p:0.9});
else if((rep.runOuts|0)>=1)beats.push({c:'runout_field',imp:1.3,n:1,p:0.75});
if(rep.dives&&(rep.dives.made|0)>=1&& !(rep.dives.out|0))beats.push({c:'dive_made',imp:1.1,n:1,p:0.55});


var sl=rep.spellLive,se=sl&&Array.isArray(sl.events)?sl.events:[];
if(se.length&&white&&cooled(S,'spell',4)){
var kept=se.filter(function(e){return(e.k==='on'||e.k==='more')&&(e.w|0)>=2;})[0];
var has=function(k){return se.some(function(e){return e.k===k;});};
var sc=kept?'spell_two':has('more')&&sl.bowled>sl.planned?'spell_more':has('turn')?'spell_turn'
:has('off')&&sl.bowled<sl.planned?'spell_off':null;
if(sc)beats.push({c:sc,imp:1.4,n:1,p:0.85,then:function(){cool(S,'spell');}});
}
if(rep.potm&&rep.potm.isYou)beats.push({c:p.stats&&p.stats.potm===1?'firstpotm':'potm',imp:2,n:1,p:0.8});

var M=marginOf(fm),resC,resImp=1,resN=1,ko=fx.ko||(rep.event&&rep.event.knockout)||null;
var bigBy=M.inns||(M.wkts!==null&&M.wkts>=8)||(M.runs!==null&&M.runs>=({T10:30,T20:45,ODI:90,TEST:200}[format]||50));
var closeBy= !!rep.superOver||(M.wkts!==null&&M.wkts<=2)||(M.runs!==null&&M.runs<=({T10:5,T20:6,ODI:12,TEST:30}[format]||8));
var noResult= !!(fm&&fm.result&&fm.result.noResult)|| /no result|abandoned|washed out|(rain)/i.test(String(rep.result||''));
var wet=test&&cond&&Array.isArray(cond.days)&&cond.days.indexOf('damp')>=0;
V.margin=M.inns?'by an innings':M.wkts!==null?'by '+M.wkts+' wicket'+(M.wkts===1?'':'s'):M.runs!==null?'by '+M.runs+' run'+(M.runs===1?'':'s'):null;

var lgF=ko==='final'&&fx&&fx.level==='franchise'&&fx.compId&&PD()&&typeof PD().franchiseLeague==='function'?PD().franchiseLeague(fx.compId):null;
if(lgF){V.league=String((PD().COMPETITIONS&&PD().COMPETITIONS[lgF.id]&&PD().COMPETITIONS[lgF.id].name)||lgF.name).replace(/^the /i,'');V.upleague=V.league.toUpperCase();V.lgTrophy=lgF.trophy||null;V.comp=V.league;V.upcomp=V.upleague;}
if(ko==='final'){resC=lgF?(rep.won?'lg_final_won':'lg_final_lost'):rep.won?'final_won':'final_lost';resImp=rep.won?6.2:4.6;resN=rep.won?4:3;}
else if(ko==='semi'){resC=rep.won?'semi_won':'semi_lost';resImp=3;resN=2;}
else if((rep.tied&&noResult)||(rep.drawn&&wet)){resC='rain';resImp=2.4;resN=2;}
else if(rep.tied){resC='tied';resImp=3;resN=2;}
else if(rep.drawn){resC='drawn';resImp=1.5;resN=1;}
else if(rep.won){resC=bigBy?'won_big':closeBy?'won_close':'won';resImp=bigBy?1.8:closeBy?2.4:1;resN=closeBy?2:1;}
else{resC=bigBy?'lost_big':closeBy?'lost_close':'lost';resImp=bigBy?1.8:closeBy?2:1;resN=1;}
if(fm&&fm.event&&fm.event.trophy&&fm.event.trophy.name)V.trophy=fm.event.trophy.name;
else if(rep.eventInfo&&rep.eventInfo.trophy&&rep.eventInfo.trophy.name)V.trophy=rep.eventInfo.trophy.name;
beats.push({c:resC,imp:resImp,n:resN,req:true});
if(rep.eventInfo||(fm&&fm.event))beats.push({c:'wc',imp:1.6,n:1,p:0.6});
if(rep.captain&&rep.captain.captain)beats.push({c:rep.won?'cap_won':'cap_lost',imp:1.2,n:1,p:rep.won||(!rep.tied&& !rep.drawn)?0.45:0});

var rv=rep.stories&&rep.stories.rival,RVK={born:'rv_born',out:'rv_out',smashed:'rv_smashed',got_him:'rv_got',hit_you:'rv_hit',respect:'rv_respect',faded:'rv_faded',

first_blood:'rv_first',revenge:'rv_revenge',hundred:'rv_hundred',dropped_him:'rv_dropped',duel_won:'rv_duel_won',duel_lost:'rv_duel_lost',
showdown_set:'rv_next',farewell_set:'rv_last',handshake:'rv_hand',farewell:'rv_tribute',won:'rv_won',dropped:'rv_won'};

var RVX={sel_born:'sel_rival',sel_lead:'sel_race',sel_trail:'sel_race',cap_born:'cap_rival',cap_won:'cap_beat',cap_lost:'cap_lost',cap_end:'cap_beat',
bogey:'bogey_again',bogey_set:'bogey_again',bogey_broken:'bogey_broken'};
var RV_ORDER=['handshake','farewell','won','dropped','respect','showdown','first_blood','revenge','hundred','bogey_broken','showdown_set','dropped_him','born',
'farewell_set','duel_won','duel_lost','cap_end','sel_born','cap_born','out','smashed','got_him','hit_you','cap_won','cap_lost','bogey_set','bogey',
'sel_lead','sel_trail','faded'];
var rvDone=false;
if(rv&&Array.isArray(rv.events)){

var rvList=rv.events.filter(function(ev){return ev&& !(ev.captain&& /^duel_/.test(ev.kind))&&(RVK[ev.kind]||ev.kind==='showdown'||RVX[ev.kind]);})
.sort(function(a,b){var x=RV_ORDER.indexOf(a.kind),y=RV_ORDER.indexOf(b.kind);return(x<0?99:x)-(y<0?99:y);}).slice(0,2);
rvList.forEach(function(ev){
if(RVX[ev.kind]){
if(ev.kind==='bogey'||ev.kind==='bogey_set'){if(!cooled(S,'bogey',5))return;cool(S,'bogey');}
if(ev.kind==='sel_lead'||ev.kind==='sel_trail'){if(!cooled(S,'selr',4))return;cool(S,'selr');}
beats.push({c:RVX[ev.kind],imp:ev.kind==='bogey_broken'?3.2:2.2,n:ev.kind==='bogey_broken'?3:2,p:0.85});
rvDone=true;
return;
}
var c=ev.kind==='showdown'?(rep.won?'rv_show_won':'rv_show_lost'):RVK[ev.kind];
if(!c)return;
if(!S.R&&p.stories&&Array.isArray(p.stories.pastRivals)&&p.stories.pastRivals.length){
var pr=p.stories.pastRivals[p.stories.pastRivals.length-1];
if(pr&&pr.id){S.R=pr;S.rivalRole='rv_'+(['sledger','showman','silent','veteran'].indexOf(pr.persona)>=0?pr.persona:'sledger');V.rival=pr.name;V.rivalShort=proper(pr.short||pr.name);V.rivalTeam=pr.team||null;}
}
if(S.R)beats.push({c:c,imp:3.4,n:1,roles:[S.rivalRole],force:true,tail:false,w:2});
beats.push({c:c,imp:1.4,n:1,p:0.55});
if(ev.kind==='born')remember(S,'rv_born',{opp:V.rival});
rvDone=true;
});
}
if(!rvDone&&S.R&&cooled(S,'rvd',4)&&S.rng()<0.22){
var good=batC==='hundred'||batC==='big'||batC==='fifty'||batC==='first50'||batC==='first100'||bowlC==='fivefor'||bowlC==='threefor'||bowlC==='first5'||bowlC==='hattrick';
var badD=batC==='duck'||batC==='golden'||batC==='pair'||bowlC==='hammered'||(rep.drops|0)>0;
if(good||badD){beats.push({c:good?'rv_dig':'rv_gloat',imp:1.2,n:1,roles:[S.rivalRole],tail:false,w:1.5});cool(S,'rvd');}
}

var big=batC==='hundred'||batC==='big'||batC==='first100';
var past=V.opp?recall(S,function(m){return(m.k==='duck'||m.k==='golden'||m.k==='pair')&&m.opp===V.opp;}):null;
var prevH=V.opp?recall(S,function(m){return(m.k==='hundred'||m.k==='big')&&m.opp===V.opp;}):null;
var cbBeat=null;
if((big||batC==='fifty'||batC==='first50')&&past){pastVars(S,past);past.c=(past.c|0)+1;cbBeat={c:'cb_redemption',imp:3.3,n:1,req:true,cb:true,w:1.6};}
else if(big&&prevH){pastVars(S,prevH);prevH.c=(prevH.c|0)+1;cbBeat={c:'cb_hundred_again',imp:2.6,n:1,cb:true};}
else if((batC==='duck'||batC==='golden'||batC==='pair')&&past){pastVars(S,past);past.c=(past.c|0)+1;cbBeat={c:'cb_again',imp:2.6,n:1,cb:true};}
var promise=recall(S,function(m){return m.k==='promise'&& !m.done&&S.m-m.m<=2;});
if(promise&&best){
promise.done=1;
V.quote=promise.q||null;
var kept=(best.runs|0)>=50||(bw&&bw.wkts>=3);
if(!cbBeat)cbBeat={c:kept?'cb_promise_kept':'cb_promise_broken',imp:2.2,n:1,cb:true};
}
if(!cbBeat&&V.groundShort&&S.rng()<0.22){
var atG=recall(S,function(m){return m.g===V.groundShort&&S.m-m.m>=5&&(m.c|0)<2&&PAST_KINDS.indexOf(m.k)>=0;});
if(atG){pastVars(S,atG);atG.c=(atG.c|0)+1;cbBeat={c:'cb_ground',imp:1.2,n:1,cb:true,p:0.8};}
}
if(!cbBeat&&S.rng()<0.14){
var old=recall(S,function(m){return S.m-m.m>=8&&(m.c|0)<2&&PAST_KINDS.indexOf(m.k)>=0;});
if(old){pastVars(S,old);old.c=(old.c|0)+1;cbBeat={c:GOOD_PAST.indexOf(old.k)>=0?'cb_good':'cb_bad',imp:1.1,n:1,cb:true};}
}
if(cbBeat)beats.push(cbBeat);

var g=V.groundShort;
if(batC==='duck'||batC==='golden'||batC==='pair')remember(S,batC,{opp:V.opp,g:g});
else if(big)remember(S,batC==='big'?'big':'hundred',{opp:V.opp,v:best.runs,g:g});
else if(batC==='run_out')remember(S,'run_out',{opp:V.opp,g:g});
if(bowlC==='fivefor'||bowlC==='first5'||bowlC==='tenfor')remember(S,bowlC==='tenfor'?'tenfor':'fivefor',{opp:V.opp,v:V.fig,g:g});
else if(bowlC==='hattrick')remember(S,'hattrick',{opp:V.opp,g:g});
else if(bowlC==='hammered')remember(S,'hammered',{opp:V.opp,v:V.fig,g:g});
if((rep.drops|0)>=1)remember(S,'drop',{opp:V.opp,g:g});
if(ko==='final')remember(S,rep.won?'final_won':'final_lost',{opp:V.opp,comp:V.comp,g:g});
if(resC==='lost_big')remember(S,'lost_big',{opp:V.opp,g:g});
if(resC==='rain')remember(S,'rain',{opp:V.opp,g:g});
miles.forEach(function(b){if(b.c==='cap'||b.c==='debut')remember(S,b.c,{opp:V.opp,g:g,v:b.vars&&b.vars.capno? +b.vars.capno:undefined});});

var fb=num(rep.formBefore,p.form),fa=num(rep.formAfter,p.form),lg=p.stats&&Array.isArray(p.stats.log)?p.stats.log.slice(-4):[];
var hot=(fa>=75&&fb<75)||(lg.length>=3&&lg.slice(-3).every(function(e){return e.bat&&bestInns(e.bat)>=50;}));

var cut=TC.ProForm&&typeof TC.ProForm.band==='function'?25:31;
var cold=(fa<cut&&fb>=cut)||(bats&&lg.length>=4&&lg.every(function(e){return e.bat&&bestInns(e.bat)<10;}));
if(hot&&cooled(S,'form',10)){beats.push({c:'form_peak',imp:2.6,n:2});cool(S,'form');}
else if(cold&&cooled(S,'form',10)){beats.push({c:'form_slump',imp:2.6,n:2});cool(S,'form');}

if(rep.stories&&rep.stories.farewell){
f.x.ret=1;
beats.push({c:'farewell',imp:9,n:5,req:true});
if(S.R)beats.push({c:'rv_farewell',imp:8,n:1,roles:[S.rivalRole],force:true,tail:false,w:2});
}else if(rep.seasonOver)beats.push({c:'season_end',imp:2.2,n:3});

var PP=f.pp;
if(isObj(PP)&&PP.m===S.m){
var right=predRight(PP.k,best,bw,rep);
PP.w=(PP.w|0)+(right?0:1);PP.r=(PP.r|0)+(right?1:0);
V.pred=PRED[PP.k]||'a quiet day';V.predOpp=PP.o||null;V.predWrong=PP.w;V.predRight=PP.r||null;
beats.push({c:right?'pred_right':'pred_wrong',imp:right?2.3:1.25,n:1,roles:['prof'],p:right?1:0.85,tail:false});
PP.m= -1;
}
var q0=p.cur&&Array.isArray(p.cur.queue)?p.cur.queue[0]:null;
if(q0&& !p.retired&&S.rng()<0.32){
var kpred=predKind(S,p,q0,me);
if(kpred){
V.nextOpp=(function(){try{var ti=Pro()&&Pro().teamInfo?Pro().teamInfo(q0.opp,p):null;return ti&&ti.name?ti.name:null;}catch(e){return null;}})();
if(V.nextOpp){
beats.push({c:'pred_'+kpred,imp:0.35,n:1,roles:['prof'],tail:false,core:false,then:function(){f.pp={m:S.m+1,k:kpred,o:V.nextOpp,w:isObj(PP)?PP.w|0:0,r:isObj(PP)?PP.r|0:0};}});
}
}
}

var main=batImp>=bowlImp&&batC?batC:bowlC||batC||resC,mainImp=Math.max(batImp,bowlImp,resImp);
if(mainImp<1.5&&resImp<=1)main=resC;
if(S.wx)beats.push({c:S.wx,imp:0.6,n:1,p:0.33,core:false});
if(gid||V.ground)beats.push({c:gid&&S.rng()<0.6?'ground_'+gid:'ground',imp:0.5,n:1,p:0.18,core:false});
if(S.lunch)beats.push({c:test||format==='ODI'?'lunch':'snack',imp:0.45,n:1,p:0.3,roles:['lunch'],core:false});
var hc=recall(S,function(m){return m.s<p.season&&PAST_KINDS.indexOf(m.k)>=0&&(m.c|0)<3;});
if(hc&&S.rng()<0.5){beats.push({c:'otd',imp:0.4,n:1,p:0.16,roles:['hist'],core:false,cb:true,pre:function(){pastVars(S,hc);hc.c=(hc.c|0)+1;}});}
else beats.push({c:'fact',imp:0.38,n:1,p:0.12,roles:['hist'],core:false});
beats.push({c:main,imp:0.55,n:1,p:0.3,roles:['mum'],core:false});
beats.push({c:main,imp:0.5,n:1,p:0.26,roles:['pies'],core:false,vars:{pies:piesFor(p,S,best,bw,rep,batC),pieRating:pieRating(rating,batC,bowlC)}});
beats.push({c:main,imp:0.42,n:1,p:0.24,roles:['bot'],core:false});
beats.push({c:main,imp:0.48,n:1,p:0.22,roles:[kidRole(p)],core:false});
if(mainImp>=2.5||rep.won)beats.push({c:main,imp:0.4,n:1,p:0.14,roles:['gravy'],core:false});
if(!batC&& !bowlC&& !(rep.catches|0)&& !(rep.drops|0)&& !(rep.runOuts|0))beats.push({c:'quiet',imp:0.9,n:1,p:0.7});
if(f.voices.superfan&&(batImp>=2.5||bowlImp>=2.5))beats.push({c:main,imp:0.7,n:1,p:0.35,roles:['superfan'],core:false});

S.cap=4+(mainImp>=2.5?1:0)+(mainImp>=4?1:0)+(mainImp>=5?1:0)+(rep.stories&&rep.stories.farewell?3:0)+(S.rng()<0.5?1:0);
playMatch(S,beats);
threads(S,0.34);

var gain=GAIN[level]||2,bonus=0;
if(big)bonus+=gain*3;else if(batC==='fifty'||batC==='first50')bonus+=gain;else if(duckOut&&yb)bonus-=gain*0.4;
if(bowlC==='fivefor'||bowlC==='first5'||bowlC==='hattrick'||bowlC==='tenfor')bonus+=gain*3;else if(bowlC==='threefor')bonus+=gain;else if(bowlC==='hammered')bonus-=gain*0.3;
if(rep.potm&&rep.potm.isYou)bonus+=gain;
miles.forEach(function(b){if(b.c==='cap')bonus+=gain*4+300;if(b.c==='record')bonus+=gain*20+2000;});
if(ko==='final'&&rep.won)bonus+=gain*5;
if(rating!==null)bonus+=gain*(rating-6)*0.5;
var delta=Math.round(gain*(1+clamp(rating!==null?(rating-6)*0.5:0,-0.6,3))+bonus);
if(f.followers>1e5)delta=Math.round(delta*1.6);
f.followers=Math.max(50,f.followers+delta);
f.trend.push(delta);
if(f.trend.length>20)f.trend.splice(0,f.trend.length-20);
if(f.followers>2000&& !f.voices.superfan)superfan(p);
if(p.stories&&p.stories.rel)p.stories.rel.fans=clamp(Math.round((num(p.stories.rel.fans,30)+clamp(S.buzz*0.25,-1.2,1.6))*10)/10,0,100);
var done=commit(S),fanX=fanPost(S,FAN_OF[resC]==='final'?[resC,batC]:[batC,resC],done);
if(fanX)done.push(fanX);
return done;
}
var NUMW=['none','one','two','three','four','five','six','seven','eight','nine','ten'];
var PAST_KINDS=['duck','golden','pair','hundred','big','fivefor','hattrick','tenfor','drop','final_won','final_lost','record','hammered','lost_big','rain','cap','run_out'];
var GOOD_PAST=['hundred','big','fivefor','hattrick','tenfor','final_won','record','cap'];

function playMatch(S,beats){
beats.forEach(function(b,i){b.__i=i;});
beats.sort(function(a,b){return(b.imp||0)-(a.imp||0)||a.__i-b.__i;});
beats.forEach(function(b){
if(b.p!==undefined&&S.rng()>=b.p)return;
if(b.vars)for(var k in b.vars)S.vars[k]=b.vars[k];
if(b.pre)b.pre();
var n=b.n||1,any=false;
for(var i=0;i<n;i++){
if(S.out.length>=S.cap&& !b.force)break;
if(!postBeat(S,b,i===0&& !!b.req))break;
any=true;
}
if(any&&b.then)b.then();
});
}
var PRED={flop:'a quiet day',ton:'a big score',win:'a win',loss:'a defeat',five:'a five-for',none:'no wickets'};

function predKind(S,p,q,me){
var bowler=p.role==='pace'||p.role==='spin',r=S.rng();
if(r<0.3){
var P=Pro(),mine=null,theirs=null;
try{if(P&&P.teamInfo){mine=P.teamInfo(q.team,p);theirs=P.teamInfo(q.opp,p);}}catch(e){mine=theirs=null;}
if(mine&&theirs&&typeof mine.strength==='number'&&typeof theirs.strength==='number')return mine.strength>=theirs.strength?'loss':'win';
}
if(bowler)return p.form>=55?'none':'five';
return p.form>=55?'flop':'ton';
}
function predRight(k,best,bw,rep){
var runs=best?best.runs|0:0,w=bw?bw.wkts|0:0;
if(k==='flop')return runs<15&&w<=1;
if(k==='ton')return runs>=50||w>=4;
if(k==='win')return!!rep.won;
if(k==='loss')return!rep.won&& !rep.tied&& !rep.drawn&& !rep.nr;
if(k==='five')return w>=5;
if(k==='none')return!!rep.yourBowling&&w===0;
return false;
}
function piesFor(p,S,best,bw,rep,batC){
var n=40+(best?best.runs|0:0)*1.6+(bw?bw.wkts|0:0)*14+(rep.won?30:rep.tied||rep.drawn?0: -12)+
(batC==='hundred'||batC==='big'||batC==='first100'?120:0)-(batC==='duck'||batC==='golden'||batC==='pair'?25:0);
return Math.max(3,Math.round(n*(1+((hash(p.id+':pies:'+S.m)%21)-10)/100)));
}
function pieRating(rating,batC,bowlC){
if(rating!==null)return rating>=8?5:rating>=7?4:rating>=6?3:rating>=4.5?2:1;
return batC==='hundred'||batC==='big'||bowlC==='fivefor'?5:batC==='fifty'||bowlC==='threefor'?4:batC==='duck'||batC==='golden'?1:3;
}



function onPress(p,o){
var f=ensure(p),out=[];
if(!f|| !o|| !o.top|| !CONTEXTS['press_'+o.top])return out;
syncWrite(p);
var S=session(p,'press',o.top),V=S.vars,top=o.top;


V.quote=String(o.quote||'').replace(/"/g,'\'').replace(/[.!?]+$/,'').slice(0,90)||null;
V.headline=o.headline?String(o.headline):null;
var Sr=St(),R=null;
try{R=Sr&&typeof Sr.ratings==='function'?Sr.ratings(p):null;}catch(e){R=null;}
V.avg=R&&R.season&&R.season.avg!==null&&R.season.avg!==undefined?R.season.avg:null;
var beats=[{c:'press_'+top,imp:3,n:top==='provocative'?4:3,req:true}];
if(V.headline&&S.level!=='club')beats.push({c:'press_headline',imp:2.9,n:1,roles:['post'],p:0.6,tail:false});
if(S.R&&top==='provocative')beats.push({c:'rv_words',imp:3.5,n:1,roles:[S.rivalRole],force:true,tail:false,w:2});
S.cap=top==='provocative'?6:4;
play(S,beats);
threads(S,top==='provocative'?0.6:0.35);

if(top==='confident'||top==='provocative')remember(S,'promise',{q:V.quote});
var gain=GAIN[levelOf(p)]||2;
if(top==='provocative'){f.followers+=Math.round(gain*4);if(p.stories&&p.stories.rel)p.stories.rel.fans=clamp(num(p.stories.rel.fans,30)+0.8,0,100);}
if(top==='deadpan')f.followers+=Math.round(gain*1.5);
if(top==='silent')f.followers=Math.max(50,f.followers-Math.round(gain*0.5));
return commit(S);
}
var EV={
callup_dom:[3,3],callup_fr:[3.5,3],callup_nat:[5,4],recall:[4,3],event_squad:[4,3],left_out:[3,3],dropped:[4,4],
captain:[4,4],captain_stripped:[3,3],captain_resigned:[2.5,2],signed_dom:[2.5,2],signed_fr:[3.5,3],signed_central:[2.5,2],
transfer:[3,3],awards:[4,3],injury:[4,4],comeback:[3.5,3],purchase:[2.5,3],sponsor:[3,3],form_peak:[3,2],form_slump:[3,2],
sponsor_dropped:[3,3],
autograph:[4,3],birthday:[3,3],walked:[4.5,4],stayed:[4.5,4],
rain:[2,2],retired:[6,5],hof:[5,4],w_hero:[2,2],
fmt_retire:[5,5],fmt_comeback:[4.5,4],
qualified:[5,4],
bat_up:[3,3],bat_trial:[2.5,2],bat_stuck:[3,3],bat_back:[3,3],
callup_a:[3.5,3],fast_dom:[4.5,3],fast_draft:[4.5,3],
callup_u19:[3.5,3],u19_qualified:[3,3],u19_champs:[4.5,4],
nat_switch:[5,4],nat_eligible:[4.5,3],trail_done:[4,3],
heir_coach:[3,2],heir_up:[3,2],heir_cap:[4.5,2],heir_copy_bat:[2.5,1],heir_copy_bowl:[2.5,1],
gully_round:[3,2],

lg_sold:[3.6,3],lg_bargain:[3.2,3],lg_war:[4.2,4],lg_abroad:[3.6,3],lg_picked:[3.4,3],lg_picked_top:[3.8,3],lg_first:[4.6,4],
lg_picked_late:[3,2],lg_unsold:[2.6,2],lg_undrafted:[2.6,2],lg_retained:[3,2],lg_released:[2.6,2],lg_repl:[3.4,3],
lg_top_bat:[3.6,3],lg_top_bowl:[3.6,3]
};
function onEvent(p,ev){
var f=ensure(p),out=[];
if(!f|| !ev|| !ev.kind)return out;
syncWrite(p);
if(String(ev.kind).indexOf('heir_')===0)return heirEvent(p,ev);
var k=ev.kind,c=null,ref=String(ev.teamRef||''),m0=p.stats?p.stats.matches|0:0;

var dup=k==='signed'&&isObj(f.ev)&&f.ev.t===ref&&f.ev.m===m0&&f.ev.s===p.season;





if(k==='callup'&&ev.fast==='auction')return out;
if(k==='callup'&&ev.level==='franchise'&& !ev.fast&&replNow(p,ref))c='lg_repl';
else if(k==='callup')c=ev.fast==='prodigy'?'fast_dom':ev.fast==='draft'?'fast_draft':ev.level==='A'?'callup_a':ev.level==='u19'?'callup_u19'
:ev.event?'event_squad':ev.level==='domestic'?'callup_dom':ev.level==='franchise'?'callup_fr'
:(typeof ev.recall==='boolean'?ev.recall: !!(p.intl&&p.intl.drops>0&&recallable(f,p)))?'recall':'callup_nat';
if(c==='recall')f.mem.forEach(function(m){if(m.k==='dropped')m.a=1;});
else if(k==='signed')c=ref.indexOf('tpl:')===0?'signed_fr':ref.indexOf('nat:')===0?'signed_central':ref.indexOf('dom:')===0&&f.x.dom&& !dup?'transfer':'signed_dom';
else if(k==='night')c='awards';
else if(k==='retire_hero')c='w_hero';
else if(k==='form_peak'||k==='form_slump')c=k;
else if(EV[k])c=k;
if(!c|| !EV[c])return out;
var S=session(p,'event',c+':'+(ev.team||'')+':'+(ev.comp||'')),V=S.vars;
if((c==='form_peak'||c==='form_slump')&& !cooled(S,'form',10))return out;
if(c==='form_peak'||c==='form_slump')cool(S,'form');
if(c==='retired'||c==='hof'){if(f.x[c==='retired'?'ret':'hof'])return out;f.x[c==='retired'?'ret':'hof']=1;}
V.team=ev.team||ev.teamName||V.team;V.comp=ev.comp||(ev.event&&ev.event.name)||null;V.squad=ev.squad||null;
V.upcomp=V.comp?String(V.comp).toUpperCase():null;V.award=ev.award||null;V.hero=ev.hero||null;
V.injury=ev.injury||null;V.weeks=num(ev.weeks,null);V.item=ev.item||null;V.brand=ev.brand||null;
if(ev.ground)V.ground=ev.ground;
if(ev.fmt){V.fmt=ev.fmt;V.upfmt=String(ev.fmt).toUpperCase();V.rest=ev.rest||null;}
if(ev.slot){V.slot=ev.slot;V.upslot=String(ev.slot).toUpperCase();}
if(ev.was){V.was=ev.was;V.upwas=String(ev.was).toUpperCase();}
if(c.indexOf('lg_')===0)lgVars(V,ev,c);
if(typeof ev.runs==='number')V.runs=ev.runs;
V.amount=typeof ev.amount==='number'&&Pro()&&Pro().money?Pro().money(ev.amount):ev.amount||null;
if(ev.event&&ev.event.trophy)V.trophy=ev.event.trophy;
if(ref&&ev.team)S.club={ref:ref,name:ev.team,short:ev.teamShort||ev.team};
if(ref.indexOf('dom:')===0)f.x.dom=1;
var spec=EV[c],beats=[{c:c,imp:spec[0],n:dup?1:spec[1],req:true}];
if(S.club&& !dup&&(c.indexOf('callup')===0||c.indexOf('signed')===0||LG_CLUB[c]||c==='captain'||c==='transfer'||c==='event_squad'||c.indexOf('fmt_')===0||c==='qualified'))beats.push({c:c,imp:spec[0]-0.1,n:1,roles:['club'],p:0.8,tail:false});
if(S.R&&(c==='callup_nat'||c==='event_squad'||c==='captain'||c==='injury'||c==='fmt_retire'))beats.push({c:c==='injury'?'rv_any':c==='fmt_retire'?'rv_fmt':'rv_dig',imp:spec[0]-0.2,n:1,roles:[S.rivalRole],p:0.4,tail:false,w:1.5});
S.cap=dup?2:spec[1]+2;
play(S,beats);
threads(S,dup?0:0.4);
var gain=GAIN[levelOf(p)]||2;
if(k==='callup')f.followers+=Math.round(gain*(ev.level==='national'?3:1.5)+(ev.level==='national'?400:40));
if(c==='captain')f.followers+=Math.round(gain*2+150);
if(c==='dropped'||c==='captain_stripped')f.followers=Math.max(50,f.followers-Math.round(gain));
if(k==='signed')f.followers+=Math.round(gain*1.5+60);
if(c==='sponsor')f.followers+=Math.round(gain*2+50);

if(c==='purchase'&&num(ev.flex,0)>0)f.followers+=Math.round(gain*clamp(num(ev.flex,0),0,4)+10);
if(c==='sponsor_dropped')f.followers=Math.max(50,f.followers-Math.round(gain*0.5));
remember(S,c==='callup_dom'||c==='signed_dom'?c:k==='callup'?'callup':c,{team:V.team,comp:V.comp,item:V.item});
if(k==='callup')f.ev={t:ref,m:S.m,s:p.season};
if(c==='awards')f.x.aw=p.season;
var done=commit(S),fanX=dup?null:fanPost(S,[c],done);
if(fanX)done.push(fanX);
return done;
}

var LG_CLUB={lg_sold:1,lg_bargain:1,lg_war:1,lg_abroad:1,lg_picked:1,lg_picked_top:1,lg_first:1,lg_picked_late:1,lg_retained:1,lg_repl:1};
function tplName(){var C=PD()&&PD().COMPETITIONS&&PD().COMPETITIONS.tpl;return C&&C.name?String(C.name).replace(/^the /i,''):'Premier T20 League';}
function upperOf(s){return s===null||s===undefined?null:String(s).toUpperCase();}


function lgVars(V,ev,c){
var L=ev.lg&&PD()&&typeof PD().franchiseLeague==='function'?PD().franchiseLeague(ev.lg):null;
V.league=ev.league?String(ev.league).replace(/^the /i,''):L?String(L.name).replace(/^the /i,''):c==='lg_repl'?tplName():null;
V.upleague=upperOf(V.league);
V.price=ev.price||null;V.base=ev.base||null;
V.band=ev.band||null;V.upband=upperOf(ev.band);
V.pick=typeof ev.pick==='number'&&ev.pick>0?ev.pick:null;
V.city=ev.city||null;V.country=ev.country||null;
V.lgTrophy=L&&L.trophy?L.trophy:null;
if(ev.award)V.award=ev.award;
}

function replNow(p,ref){
var fr=p&&p.contracts&&p.contracts.franchise;
return!!(fr&&fr.promise==='replacement'&&fr.team===ref&&num(fr.from,-1)===num(p.season,0));
}


function heirEvent(p,ev){
var c=ev.kind,spec=EV[c];
if(!spec)return[];
var S=session(p,'event',c+':'+(ev.heirTeam||'')),V=S.vars;
V.heir=ev.heir||'Alfie';V.heirTeam=ev.heirTeam||null;V.heirAge=num(ev.heirAge,null);
if(typeof ev.runs==='number')V.runs=ev.runs;
if(typeof ev.wkts==='number')V.wkts=ev.wkts;
var beats=[{c:c,imp:spec[0],n:1,req:true,roles:[kidRole(p)],tail:false,force:true,noGem:true}];
if(spec[1]>1)beats.push({c:c,imp:spec[0]-0.5,n:1,roles:['mum','hype','doom'],p:0.5,tail:false,noGem:true});
S.cap=spec[1];
play(S,beats);
return commit(S);
}


function recallable(f,p){
var n=p&&PD()&&typeof PD().nation==='function'?PD().nation(p.nation):null,nat=n?n.name:null;
for(var i=0;i<f.mem.length;i++){
var m=f.mem[i];
if(m.k==='dropped')return!m.a;
if(m.k==='callup'&&(!nat||m.team===nat))return false;
}
return false;
}



function onWorld(p,items){
var f=ensure(p),W=Wd(),list=Array.isArray(items)?items:[];
if(!f)return[];
if(W&&typeof W.news==='function'){

try{
var allN=W.news(0)||[],key=function(x){return x?lineId(x.abs+':'+x.text):'';};
if(typeof f.ws==='string'&&f.ws){
var cut= -1;
for(var i=0;i<allN.length;i++)if(key(allN[i])===f.ws){cut=i;break;}
list=(cut>=0?allN.slice(0,cut):allN).slice(0,160);
}
if(allN.length)f.ws=key(allN[0]);
}catch(e){list=Array.isArray(items)?items:[];}
}
if(!list.length){syncWrite(p);return[];}
var S=session(p,'world',list.length+':'+(list[0]&&list[0].text||'')),V=S.vars,picks=[],R=S.R;
var looked=0,seenK={},BUD={retire:16,debut:8,scout:6,selection:6,milestone:6,record:4,event:4},ORDW={status:0,record:0,event:1,retire:2,result:3,series:3,scout:4,debut:5,selection:6,milestone:7};

list=list.map(function(it,i){return{it:it,i:i,o:it&&R&&Array.isArray(it.ids)&&it.ids.indexOf(R.id)>=0? -1:it&&ORDW[it.kind]!==undefined?ORDW[it.kind]:9};})
.sort(function(a,b){return a.o-b.o||a.i-b.i;}).map(function(x){return x.it;});
list.forEach(function(it){
if(!it|| !it.kind||picks.length>=10)return;
var ids=Array.isArray(it.ids)?it.ids:[],who=null,text=String(it.text||''),k=it.kind;
var mine= !!(R&&ids.indexOf(R.id)>=0);

if(ids.length&&W&&typeof W.player==='function'&&(mine||((seenK[k]=(seenK[k]||0)+1)<=(BUD[k]||0)&&looked<48))){
looked++;
try{who=W.player(ids[0]);}catch(e){who=null;}
}
if(who&&who.you)return;
if(mine&&(k==='milestone'||k==='record'||k==='event')){picks.push({c:'rv_news',pri:5,it:it,who:who});return;}
if(k==='retire'){


if(who&&who.status!=='retired'&& !mine&&who.star&& /retires from|calls time on|is done with/.test(text)){picks.push({c:'w_quit',pri:1.8,it:it,who:who});return;}
if(!who||who.status!=='retired'||mine)return;
var caps=who.caps?(who.caps.Test||0)+(who.caps.ODI||0)+(who.caps.T20I||0):0;
if((who.star&&caps>=60)||(who.real&&caps>=180)||(who.nation===p.nation&&caps>=40))picks.push({c:'w_hero',pri:4,it:it,who:who});
else if((who.star||who.real)&&caps>=60)picks.push({c:'w_retired',pri:2,it:it,who:who});
return;
}
if(k==='record'){picks.push({c:'w_record',pri:3.5,it:it,who:who});return;}
if(k==='status'){picks.push({c:'w_status',pri:3.8,it:it,who:who});return;}
if(k==='event'){picks.push({c:'w_champions',pri:3.4,it:it,who:who});return;}
if((k==='result'&& /^Upset/.test(text))||k==='series'){picks.push({c:'w_upset',pri:2.2,it:it,who:who});return;}
if((k==='scout'||(k==='debut'&&who&&who.age<=23))&&who&&who.age){picks.push({c:'w_regen',pri:who.regenOf?2:1.6,it:it,who:who});return;}
if(k==='selection'&&who&&(who.star||who.real)&& /left out|dropped/i.test(text)){picks.push({c:'w_dropped',pri:1.4,it:it,who:who});return;}
if(k==='milestone'&&who&&who.star&&who.nation===p.nation)picks.push({c:'w_milestone',pri:1,it:it,who:who});
});
var per={};
picks=picks.filter(function(x){per[x.c]=(per[x.c]||0)+1;return per[x.c]<=2;});
picks.sort(function(a,b){return b.pri-a.pri;});
var CD={w_upset:4,w_regen:6,w_dropped:8,w_milestone:5,w_retired:6,w_hero:2,w_quit:6},n=0;
S.cap=4;
picks.forEach(function(pk){
if(n>=3||S.out.length>=S.cap)return;
if(CD[pk.c]&& !cooled(S,pk.c,CD[pk.c]))return;
worldVars(S,pk,p);
var before=S.out.length;
if(pk.c==='rv_news')postBeat(S,{c:'rv_news',imp:1.6,roles:[S.rivalRole],tail:false,w:1.5,core:false});
if(pk.c==='w_record'||pk.c==='w_champions'||pk.c==='w_hero'||pk.c==='w_retired'||pk.c==='w_status'||pk.c==='w_quit')postBeat(S,{c:pk.c,imp:1.5,roles:['wire'],tail:false,core:false});
if(pk.c==='w_status')postBeat(S,{c:pk.c,imp:1.4,roles:['post'],tail:false,core:false});
postBeat(S,{c:pk.c,imp:1.2,core:false,not:pk.c==='w_status'?['wire','post']:['wire'],tail:false});
if(S.out.length>before){n++;if(CD[pk.c])cool(S,pk.c);}
});
threads(S,0.25);
var made=commit(S);

syncWrite(p);
return made;
}
function worldVars(S,pk,p){
var V=S.vars,who=pk.who,it=pk.it,text=String(it.text||'');
['text','hero','retiree','retireeAge','champion','comp','runnerUp','upsetWinner','upsetLoser','regen','regenAge','regenTeam','regenOf','star','record','statusNation'].forEach(function(k){V[k]=null;});
V.text=text;
if(pk.c==='w_hero')V.hero=who?who.name:null;
if(pk.c==='w_retired'||pk.c==='w_hero'||pk.c==='w_quit'){V.retiree=who?who.name:null;V.retireeAge=who&&who.age?who.age:null;}
if(pk.c==='w_record'||pk.c==='rv_news')V.record=text.replace(/^RECORD: /,'');
if(pk.c==='w_champions'){
var ch= /^(.+?) (win|are) /.exec(text),ru= /(?:beating|they beat|beat) (.+?) in the final/.exec(text);
V.champion=ch?ch[1]:null;V.runnerUp=ru?ru[1]:null;
for(var i=0;i<EVENTS.length;i++)if(text.indexOf(EVENTS[i][0])>=0||(EVENTS[i][0]==='Test Championship final'&& /Test champions/.test(text))){V.comp=EVENTS[i][1];break;}
}
if(pk.c==='w_upset'){
var up= /^Upset: (.+?) beat (.+?) \(/.exec(text),se= /^(.+?) win the .+? against (.+?), \d/.exec(text);
V.upsetWinner=up?up[1]:se?se[1]:null;V.upsetLoser=up?up[2]:se?se[2]:null;
}
if(pk.c==='w_regen'&&who){V.regen=who.name;V.regenAge=who.age||null;V.regenTeam=who.teamName||null;V.regenOf=who.regenOf&&who.regenOf.name?who.regenOf.name:null;}
if((pk.c==='w_dropped'||pk.c==='w_milestone')&&who)V.star=who.name;
if(pk.c==='w_status'){
var sn= /makes (.+?) a full member/.exec(text);
V.statusNation=sn?sn[1]:null;
}
}


function view(p,x,seen){
var v=voice(p,x.h,x.s),rt=null;
if(x.re){var par=null;for(var i=0;i<p.feed.posts.length;i++)if(p.feed.posts[i].id===x.re){par=p.feed.posts[i];break;}rt={id:x.re,handle:par?voice(p,par.h).handle:null};}
return{id:x.id,voice:v,text:x.t,likes:x.likes,reposts:x.rts,when:'S'+x.s+' · M'+x.m,season:x.s,match:x.m,tone:x.tone,
key:x.k,isNew:Number(String(x.id).slice(1))>seen,callback: !!x.cb,replyTo:rt};
}
function posts(p,o){
o=o||{};
var f=ensure(p);
syncRead(p);
var kinds=o.filter&&FILTER[o.filter]?FILTER[o.filter]:null,seen=f.seen;
var list=f.posts.filter(function(x){return!kinds||kinds.indexOf(voice(p,x.h).kind)>=0;});
var off=Math.max(0,num(o.offset,0)),lim=Math.max(1,num(o.limit,40));
return list.slice(off,off+lim).map(function(x){return view(p,x,seen);});
}
function latest(p,n){return posts(p,{limit:n||3});}
var NOT_MATCH={season_start:1,career_start:1,awards_none:1,pred_season:1};
function forMatch(p){
var f=ensure(p),m=p.stats?p.stats.matches:0;
var all=f.posts.filter(function(x){return x.m===m&&x.s===p.season&& !NOT_MATCH[x.k];});


var seenK={},first=[],rest=[];
all.forEach(function(x){var k=x.re?'re':String(x.k);if(seenK[k])rest.push(x);else{seenK[k]=1;first.push(x);}});
return first.concat(rest).slice(0,4).map(function(x){return view(p,x,f.seen);});
}
function stats(p){
var f=ensure(p);
syncRead(p);
var unread=0,tr=f.trend.slice(-10),mood='mixed',pos=0,neg=0;
f.posts.slice(0,12).forEach(function(x){if(x.tone>0)pos++;else if(x.tone<0)neg++;});


var close=0;
f.posts.forEach(function(x){
if(Number(String(x.id).slice(1))<=f.seen)return;
unread++;
var v=f.voices[x.h],k=v?v.kind:VOICES[x.h]?VOICES[x.h].kind:'';
if(x.h==='mum'||x.h==='kid'||k==='mate'||k==='rival'||k==='superfan')close++;
});
mood=pos>=neg*3&&pos>=5?'adored':pos>neg?'liked':neg>pos*2&&neg>=4?'hostile':neg>pos?'restless':'mixed';
return{followers:f.followers,followersText:fmtNum(f.followers),delta:tr.length?tr[tr.length-1]:0,trend:tr,unread:unread,close:close,mood:mood,
superfan: !!f.voices.superfan};
}
function markSeen(p){var f=ensure(p);f.seen=f.seq;return true;}


var VARS=('name short first nation upnation age season lastSeason shirt homeCity club0 myGround school role matches kidAge followers team rival rivalShort '+
'rivalTeam legacy opp oppShort format level result comp runs balls fours sixes sr how bowlerOut score fig wkts runsc overs econ maidens figs '+
'catches drops rating avg dots ground groundShort temp wind sky lunch snack pie pies pieRating mate mateTop mateTopRuns margin trophy capno '+
'capFmt mile bestWhat record fastBalls fastWhat odd pastOpp pastSeason pastGround pastComp pastQuote pastRuns pastFig pastWhat ago quote pred predOpp '+
'predWrong predRight nextOpp squad upcomp award hero injury weeks item brand amount awardCat hof hofTier headline text retiree retireeAge champion '+
'runnerUp upsetWinner upsetLoser regen regenAge regenTeam regenOf star nw NW nwRest pct5 statusNation fmt upfmt rest slot upslot was upwas heir heirTeam heirAge '+
'league upleague price base band upband pick city country lgTrophy').split(' ').concat(Object.keys(LAZY));
TC.ProFeed={
VERSION:VERSION,VOICES:VOICES,ORDER:ORDER,FILTER:FILTER,LINES:L,ADDED:ADDED,CONTEXTS:CONTEXTS,VARS:VARS,WIN:WIN,
ensure:ensure,afterMatch:afterMatch,onPress:onPress,onEvent:onEvent,onWorld:onWorld,
posts:posts,latest:latest,forMatch:forMatch,stats:stats,markSeen:markSeen,voice:voice,fmtNum:fmtNum,
lineId:lineId,
FAN_ID:FAN_ID,FAN_LINES:FAN_LINES,FAN_OF:FAN_OF,FAN_GAP:FAN_GAP,
FAN_DEFS:FAN_DEFS,FAN_APART:FAN_APART
};
})(typeof window!=='undefined'?window:globalThis);
