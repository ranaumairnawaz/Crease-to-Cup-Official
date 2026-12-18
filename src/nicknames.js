








































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var V=1;

function num(v,d){return typeof v==='number'&&isFinite(v)?v:(d===undefined?0:d);}
function int(v){return Math.max(0,Math.floor(num(v,0)));}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function arr(a){return Array.isArray(a)?a:[];}

var LEVELS=['school','club','domestic','franchise','international'];
var LEVEL_NAME={school:'SCHOOL',club:'CLUB',domestic:'DOMESTIC',franchise:'FRANCHISE',international:'INTERNATIONAL'};
var LEVEL_ONLY={school:'School matches only.',club:'Club matches only.',domestic:'Domestic matches only.',franchise:'Franchise matches only.',international:'International matches only.'};
function levelOf(lv){return lv==='A'?'domestic':LEVELS.indexOf(lv)>=0?lv:null;}





var EDGES={
last:{part:'bat',when:{last:6},fx:{perfect:1.03},s:'In the last over of a chase',f:'PERFECT timing 3% wider'},
chase:{part:'bat',when:{chaseEnd:true},fx:{perfect:1.03},s:'At the end of a chase',f:'PERFECT timing 3% wider'},
start:{part:'bat',when:{faced:[0,5]},fx:{perfect:1.03},s:'Your first 6 balls',f:'PERFECT timing 3% wider'},
long:{part:'bat',when:{faced:[30,9999]},fx:{edge:0.97},s:'After 30 balls at the crease',f:'3% fewer edges'},
pp:{part:'bat',when:{phase:'pp'},fx:{perfect:1.02},s:'In the powerplay',f:'PERFECT timing 2% wider'},
death:{part:'bat',when:{phase:'death'},fx:{perfect:1.02},s:'In the death overs',f:'PERFECT timing 2% wider'},
loft:{part:'bat',when:{phase:'death'},fx:{loft:1.01},s:'In the death overs',f:'lofted shots carry 1% further'},
spin:{part:'bat',when:{vs:'spin'},fx:{perfect:1.02},s:'Against spin',f:'PERFECT timing 2% wider'},
fast:{part:'bat',when:{vs:'fast'},fx:{perfect:1.02},s:'Against fast bowling',f:'PERFECT timing 2% wider'},
full:{part:'bat',when:{len:['full','yorker']},fx:{perfect:1.02},s:'Against full balls',f:'PERFECT timing 2% wider'},
short:{part:'bat',when:{len:['short','bouncer']},fx:{perfect:1.02},s:'Against short balls',f:'PERFECT timing 2% wider'},
down:{part:'bat',when:{down:3},fx:{edge:0.98},s:'With 3 or more wickets down',f:'2% fewer edges'},
forty:{part:'bat',when:{runs:[40,49]},fx:{edge:0.97},s:'In the forties',f:'3% fewer edges'},
nineties:{part:'bat',when:{runs:[90,99]},fx:{edge:0.97},s:'In the nineties',f:'3% fewer edges'},
stand:{part:'bat',when:{partner:30},fx:{edge:0.98},s:'In a partnership of 30 or more',f:'2% fewer edges'},
run:{part:'bat',when:{phase:'death'},fx:{run:0.99},s:'In the death overs',f:'you run 1% quicker'},
bFirst:{part:'bowl',when:{firstOver:true},fx:{scatter:0.97},s:'Your first over',f:'the ball lands 3% closer to your aim'},
bNew:{part:'bowl',when:{batNew:6},fx:{mis:1.03},s:'Against a new batter (first 6 balls)',f:'misread 3% more often'},
bSet:{part:'bowl',when:{batSet:30},fx:{mis:1.03},s:'Against a set batter (30 or more)',f:'misread 3% more often'},
bPp:{part:'bowl',when:{phase:'pp'},fx:{move:1.03},s:'In the powerplay',f:'the ball moves 3% more'},
bMid:{part:'bowl',when:{phase:['middle','old']},fx:{scatter:0.97},s:'In the middle overs',f:'the ball lands 3% closer to your aim'},
bDeath:{part:'bowl',when:{phase:'death'},fx:{scatter:0.97},s:'In the death overs',f:'the ball lands 3% closer to your aim'},
bLast:{part:'bowl',when:{last:6},fx:{groove:1.03},s:'The last over of a chase',f:'the GROOVE is 3% wider'},
bTop:{part:'bowl',when:{top:3},fx:{mis:1.02},s:'With fewer than 3 wickets down',f:'misread 2% more often'},
bTail:{part:'bowl',when:{down:7},fx:{scatter:0.97},s:'With 7 or more wickets down',f:'the ball lands 3% closer to your aim'},
bTied:{part:'bowl',when:{tied:true},fx:{mis:1.03},s:'Against a batter under a run a ball',f:'misread 3% more often'},
bOld:{part:'bowl',when:{oldBall:true},fx:{move:1.03},s:'With the old ball',f:'the ball moves 3% more'},
bYork:{part:'bowl',when:{v:['yorker','wideyorker']},fx:{scatter:0.97},s:'Your yorkers',f:'land 3% closer to your aim'},
bVar:{part:'bowl',when:{v:'notStock'},fx:{read:0.98},s:'Your variations',f:'picked 2% less often'},
hands:{part:'field',fx:{win:1.03},s:'Every catch that comes to you',f:'the catch window is 3% longer'},
rope:{part:'field',fx:{zone:1.03},s:'A catch on the rope',f:'the STAY INSIDE zone is 3% wider'},
gloves:{part:'field',fx:{win:1.03},s:'Every catch behind the stumps',f:'the catch window is 3% longer'},
stump:{part:'stump',fx:{hand:1.03},s:'Every stumping',f:'the window is 3% longer'},
throwing:{part:'throw',fx:{hand:1.03},s:'Every run-out chance in the field',f:'the window is 3% longer'}
};



var KEYS={
rn:['{0} run','{0} runs'],s6:['{0} six','{0} sixes'],c50:['A score of 50 or more','{0} scores of 50 or more'],
c100:['A hundred','{0} hundreds'],c200:['A double hundred','{0} double hundreds'],no:['{0} not-out','{0} not-outs'],
noCh:['Not out in a chase you won','Not out in {0} chases you won'],
lo:['In the middle for a chase won in the last over','In the middle for {0} chases won in the last over'],
wsix:['Won a match with a six','Won {0} matches with a six'],
b1:['A boundary off the first ball you faced','A boundary off the first ball you faced, {0} times'],
fast20:['20 or more runs at 2 a ball','20 or more runs at 2 a ball, {0} times'],
q25:['A fifty off 25 balls or fewer','{0} fifties off 25 balls or fewer'],
i25:['Faced 25 balls in one innings','Faced 25 balls in an innings, {0} times'],
i100:['Faced 100 balls in one innings','Faced 100 balls in an innings, {0} times'],
i150:['Faced 150 balls in one innings','Faced 150 balls in an innings, {0} times'],
i200:['Faced 200 balls in one innings','Faced 200 balls in an innings, {0} times'],
ov20:['20 or more runs off one over','20 or more runs off one over, {0} times'],
tw:['{0} two or three run','{0} twos and threes run'],sp:['{0} run off spin','{0} runs off spin'],pc:['{0} run off fast bowling','{0} runs off fast bowling'],
ppR:['{0} run in the powerplay','{0} runs in the powerplay'],deR:['{0} run in the death overs','{0} runs in the death overs'],
low30:['30 or more batting at 5 or lower','30 or more batting at 5 or lower, {0} times'],
low50:['50 or more batting at 5 or lower','50 or more batting at 5 or lower, {0} times'],
topS:['Top scorer for your side','Top scorer for your side in {0} matches'],
half:['Made half your side\'s runs','Made half your side\'s runs, {0} times'],
run10:['','10 or more in {0} innings in a row'],
st50:['In a partnership of 50 or more','In {0} partnerships of 50 or more'],st100:['In a partnership of 100 or more','In {0} partnerships of 100 or more'],
two50:['Two fifties in one match','Two fifties in one match, {0} times'],away50:['A fifty away from home','{0} fifties away from home'],
op50:['','Fifties against {0} different countries'],
aSt:['A boundary hit straight','{0} boundaries hit straight'],aCov:['A boundary through the covers','{0} boundaries through the covers'],
aLeg:['A six over the leg side','{0} sixes over the leg side'],aBack:['A boundary behind the wicket','{0} boundaries behind the wicket'],
wk:['{0} wicket','{0} wickets'],w3:['3 wickets in an innings','3 wickets in an innings, {0} times'],w5:['5 wickets in an innings','5 wickets in an innings, {0} times'],
md:['A maiden over','{0} maiden overs'],dot:['{0} dot ball bowled','{0} dot balls bowled'],bwd:['A batter bowled','{0} batters bowled'],
lbw:['An lbw','{0} lbws'],cbh:['A batter caught behind','{0} batters caught behind'],topW:['A top-three batter out','{0} top-three batters out'],
tail:['A wicket from the last four','{0} wickets from the last four'],nw:['A batter out in their first 6 balls','{0} batters out in their first 6 balls'],
set:['A batter out on 30 or more','{0} batters out on 30 or more'],brk:['Broke a partnership of 50 or more','Broke {0} partnerships of 50 or more'],
o1w:['A wicket in your first over','A wicket in your first over, {0} times'],ppW:['{0} wicket in the powerplay','{0} wickets in the powerplay'],
deW:['{0} wicket in the death overs','{0} wickets in the death overs'],two:['2 wickets in 2 balls','2 wickets in 2 balls, {0} times'],hat:['A hat-trick','{0} hat-tricks'],
shut:['Defended 20 or fewer in the last over','Defended 20 or fewer in the last over, {0} times'],
tight:['All your overs at 6 an over or less','All your overs at 6 an over or less, {0} times'],
clean:['All your overs without a wide or no-ball','All your overs without a wide or no-ball, {0} times'],
b25o:['25 overs in one match','25 overs in one match, {0} times'],b40o:['40 overs in one match','40 overs in one match, {0} times'],
opW:['','Wickets against {0} different countries'],york:['A wicket with a yorker','{0} wickets with a yorker'],
slow:['A wicket with a slower ball','{0} wickets with slower balls'],
vary:['A wicket with a variation','{0} wickets with your variations'],
kc:['A catch behind the stumps','{0} catches behind the stumps'],st:['A stumping','{0} stumpings'],bye0:['Kept an innings with no byes','Kept {0} innings with no byes'],
ct:['A catch','{0} catches'],dh:['A direct-hit run-out','{0} direct-hit run-outs'],dive:['A diving catch','{0} diving catches'],ropeC:['A catch on the rope','{0} catches on the rope'],
ar:['25 runs and 2 wickets in one match','25 runs and 2 wickets in one match, {0} times'],
ar50:['50 runs and 3 wickets in one match','50 runs and 3 wickets in one match, {0} times']
};

var RECORD={rn:1,s6:1,c50:1,c100:1,c200:1,no:1,q25:1,st50:1,st100:1,wk:1,w3:1,w5:1,md:1,kc:1,st:1,ct:1,dh:1};


var PLAYED={aSt:1,aCov:1,aLeg:1,aBack:1,york:1,vary:1,slow:1,dive:1,ropeC:1,dh:1,shut:1};


function D(lv,g,id,name,k,n,e,line){return{id:id,lv:lv,g:g,name:name,k:k,n:n,e:e,line:line};}
var DEFS=[

D('school','bat','last_bell','Hero','lo',1,'last','You were there to win it when the chase went to the last over.'),
D('school','bat','homework','The Grown-Up','noCh',2,'chase','You stayed in until both chases were won.'),
D('school','bat','window_breaker','Slogger','s6',5,'loft','You swing at everything and already have five sixes.'),
D('school','bat','first_bell','Firecracker','b1',1,'start','You hit the first ball you faced to the boundary.'),
D('school','bat','full_marks','Wonderkid','c50',1,'forty','People are asking your name after a fifty at school.'),
D('school','bat','extra_class','Stubborn','i25',1,'long','They tried for 25 balls and could not move you.'),
D('school','bat','quick_maths','Hotshot','fast20',1,'death','Twenty or more, at two runs a ball.'),
D('school','bat','the_ruler','No Nonsense','aSt',4,'full','Four boundaries, all hit straight back past the bowler.'),
D('school','bat','sports_day','Wheels','tw',8,'run','You turn ones into twos by running hard.'),
D('school','bat','topper','Top Dog','topS',2,'pp','You made the most runs in your side, two times over.'),
D('school','bat','dance_class','The Dancer','sp',30,'spin','Your feet are always moving against the spinners.'),
D('school','bowl','detention','Mosquito','dot',25,'bTied','You keep coming at them until they stop trying to hit you.'),
D('school','bowl','red_pen','Rascal','wk',5,'bMid','You have five wickets already and batters hate facing you.'),
D('school','bowl','woodwork','Woodpecker','bwd',3,'bDeath','Three batters bowled. You keep hitting wood.'),
D('school','bowl','roll_call','Early Bird','o1w',2,'bFirst','You took a wicket in your first over for the second time.'),
D('school','bowl','pop_quiz','Tricky','vary',2,'bVar','Two of them never worked out which ball you had bowled.'),
D('school','bowl','short_break','Spoilsport','nw',2,'bNew','The new batter walks in and walks straight back.'),
D('school','bowl','the_principal','Giant Killer','topW',4,'bTop','You keep getting their best batters out.'),
D('school','bowl','shoelaces','Ankle Biter','york',1,'bYork','You went for the feet and hit the target.'),
D('school','keep','lost_property','Mittens','kc',3,'gloves','You took three catches and have hardly had the gloves off.'),
D('school','keep','tag','Quick Hands','st',1,'stump','You had the bails off as soon as the batter stepped out.'),
D('school','keep','school_gate','Goalie','bye0',3,'gloves','Three innings behind the stumps and not one bye.'),
D('school','field','glue_stick','Sticky','ct',3,'hands','Three catches. The ball does not come out of your hands.'),
D('school','field','paper_plane','Deadeye','dh',1,'throwing','You threw at the stumps and hit them.'),
D('school','field','muddy_knees','Muddy','dive',1,'hands','You dive for everything and your kit shows it.'),
D('school','both','double_lesson','Busy Bee','ar',1,'bMid','You made the runs first and then took the wickets.'),

D('club','bat','car_alarm','Sky High','s6',15,'loft','Fifteen sixes. You like the ball up in the air.'),
D('club','bat','next_door','The Rancher','aLeg',5,'short','Five sixes over the leg side, most of them to cow corner.'),
D('club','bat','closing_time','The Caretaker','noCh',4,'chase','You were still batting at the end of four winning chases.'),
D('club','bat','pressure_cooker','Last Minute','lo',2,'last','Two chases went to the last over, and you won them both.'),
D('club','bat','rush_hour','Gatecrasher','ppR',120,'pp','You start hitting before the bowlers are ready for you.'),
D('club','bat','no_warm_up','No Brakes','b1',2,'start','Twice now you have hit your first ball to the boundary.'),
D('club','bat','season_ticket','The Regular','run10',5,'down','You have made runs in five innings in a row.'),
D('club','bat','the_sofa','The Tenant','i25',3,'long','Once you have moved in, it takes a lot to get you out.'),
D('club','bat','back_gate','Sneaky','aBack',6,'fast','You hit six boundaries behind the wicket, where they had no fielder.'),
D('club','bat','push_start','The Mechanic','low30',2,'down','You got the innings going again after it had broken down.'),
D('club','bat','half_the_bill','Weightlifter','half',1,'stand','You carried half of that total on your own.'),
D('club','bat','spin_cycle','The Codebreaker','sp',100,'spin','A hundred runs off spin. You work out every one of them.'),
D('club','bat','back_for_two','The Terrier','tw',25,'run','You chase every second run as if it might get away.'),
D('club','bowl','roadblock','The Jailer','dot',80,'bTied','Batters are stuck where they are while you are bowling.'),
D('club','bowl','firewood','The Intruder','bwd',6,'bDeath','Six batters bowled. You always find a way in.'),
D('club','bowl','early_train','The Icebreaker','o1w',3,'bFirst','Three times now you have got the first one straight away.'),
D('club','bowl','short_visit','The Cactus','nw',5,'bNew','New batters never get comfortable with you around.'),
D('club','bowl','tight_lid','Penny Pincher','tight',4,'bPp','You do not like giving runs away.'),
D('club','bowl','double_booking','Rapid Fire','two',1,'bNew','Two balls, two wickets.'),
D('club','bowl','eviction_notice','The Steamroller','set',3,'bSet','You flattened three batters who had settled in.'),
D('club','bowl','clearance_sale','Tarantula','w3',2,'bMid','Twice now, three batters in one innings have walked into your web.'),
D('club','bowl','clean_sweep','The Vulture','tail',3,'bTail','You turn up when they are nearly finished.'),
D('club','bowl','slow_post','The Con Artist','slow',3,'bVar','They swing early because your slower ball looks quick.'),
D('club','keep','letterbox','Grasshopper','kc',8,'gloves','You have jumped about behind the stumps for eight catches.'),
D('club','keep','trapdoor','The Ninja','st',3,'stump','They left the crease for a moment, and you were there.'),
D('club','field','buckets','Bucket Hands','ct',8,'hands','All eight catches went straight into your hands.'),
D('club','field','darts','Slingshot','dh',2,'throwing','Your quick throws have knocked the stumps down twice.'),
D('club','field','grass_stains','Flying Fish','dive',2,'hands','Both catches were taken in the air, full stretch.'),
D('club','both','two_for_one','Multitasker','ar',2,'bMid','Runs and wickets in the same match, two times.'),

D('domestic','bat','overnight_bag','The Camel','i150',1,'long','You batted all day and never looked tired.'),
D('domestic','bat','double_shift','Repeat Offender','two50',1,'forty','You made a fifty in the first innings and did it again in the second.'),
D('domestic','bat','headlines','Greedy','c100',3,'nineties','Three hundreds. A fifty is not enough for you.'),
D('domestic','bat','lost_ball','The Blacksmith','s6',40,'loft','You have hit forty sixes, all of them hard.'),
D('domestic','bat','tow_truck','The Lifeguard','low50',3,'down','You went in when the side was in trouble and got it out.'),
D('domestic','bat','paperweight','The Oak','i100',3,'stand','You hold one end while everyone else bats around you.'),
D('domestic','bat','cover_charge','The Painter','aCov',20,'full','Twenty boundaries through the covers, and they all look good.'),
D('domestic','bat','fast_forward','Blitz','q25',2,'pp','You made two fifties without needing more than 25 balls for either.'),
D('domestic','bat','last_bus','Poker Face','lo',3,'last','You never looked nervous in any of those three last overs.'),
D('domestic','bat','spin_class','Mind Reader','sp',500,'spin','You seem to know what the spinner will bowl next.'),
D('domestic','bat','fast_cash','The Lion Tamer','pc',800,'fast','Eight hundred runs off the quicks, and you never backed away.'),
D('domestic','bat','the_shuttle','Lungs','tw',100,'run','You have run a hundred twos and threes without losing your breath.'),
D('domestic','bat','tag_team','Buddy','st100',4,'stand','Four stands of a hundred. Everyone wants to bat with you.'),
D('domestic','bowl','overtime','The Robot','b25o',3,'bOld','You bowled twenty-five overs in a match without slowing down.'),
D('domestic','bowl','the_exit','The Wolf','wk',50,'bMid','You are still hungry after fifty wickets.'),
D('domestic','bowl','five_star','Landslide','w5',2,'bSet','Once the first wicket goes, the rest come down with it.'),
D('domestic','bowl','dry_spell','The Hypnotist','md',25,'bTied','Batters stand still for a whole over when you bowl.'),
D('domestic','bowl','thin_edge','The Charmer','cbh',10,'bPp','They still play at it when they know they should leave it.'),
D('domestic','bowl','bowling_alley','The Woodcutter','bwd',15,'bDeath','Fifteen batters bowled. You keep chopping the stumps down.'),
D('domestic','bowl','late_fee','Steel','deW',12,'bDeath','You bowl the hardest overs and still take wickets in them.'),
D('domestic','bowl','wet_paint','The Hornet','ppW',15,'bPp','You sting them early, while the ball is new.'),
D('domestic','bowl','wide_awake','Saint','clean',10,'bLast','Ten matches without a wide or a no-ball.'),
D('domestic','bowl','crowbar','The Surgeon','brk',6,'bSet','You separated two batters who were stuck together.'),
D('domestic','bowl','main_course','The Headhunter','topW',25,'bTop','You go after their best batters. That is 25 of them now.'),
D('domestic','bowl','card_trick','The Chemist','vary',10,'bVar','Batters can never tell what you have mixed into the next ball.'),
D('domestic','keep','baggage_claim','The Octopus','kc',30,'gloves','Thirty catches. You seem to have more than two hands.'),
D('domestic','keep','mousetrap','The Pickpocket','st',8,'stump','The bails are gone before the batter notices you.'),
D('domestic','keep','clean_sheet','Spotless','bye0',25,'gloves','Twenty-five innings behind the stumps and not one bye.'),
D('domestic','field','safe_house','The Magnet','ct',25,'hands','Twenty-five catches. The ball keeps coming to you.'),
D('domestic','field','bullseye','Long Shot','dh',4,'throwing','Four direct hits. They should not go in, and they do.'),
D('domestic','field','tightrope','Tiptoes','ropeC',2,'rope','You took two catches right on the rope without touching it.'),
D('domestic','both','combo_meal','Double Agent','ar50',1,'bMid','You won it for the batters and for the bowlers.'),

D('franchise','bat','floodlight','The Astronaut','s6',50,'loft','Some of your fifty sixes went very high.'),
D('franchise','bat','prime_time','The Collector','rn',500,'forty','You have collected five hundred runs and still want more.'),
D('franchise','bat','full_house','The Headliner','c50',6,'stand','Six fifties. Yours is the name people buy the ticket for.'),
D('franchise','bat','encore','Volcano','c100',1,'nineties','Once you got going, there was no stopping you before a hundred.'),
D('franchise','bat','photo_finish','Escape Artist','lo',2,'last','Twice it went to the last over. You found a way out both times.'),
D('franchise','bat','mic_drop','Film Star','wsix',2,'chase','You won it with a six, like the end of a film.'),
D('franchise','bat','opening_night','The Raider','ppR',300,'pp','You go in early, take what you can and get back safe.'),
D('franchise','bat','turbo','The Sprinter','q25',1,'start','You were at fifty before most people get to twenty.'),
D('franchise','bat','bonus_round','Late Bloomer','deR',250,'death','Most of your runs come right at the end.'),
D('franchise','bat','sightscreen','Old School','aSt',20,'full','You still hit it straight, the way the coaches like it.'),
D('franchise','bat','reverse_gear','The Acrobat','aBack',15,'fast','Most batters would fall over trying to play that shot.'),
D('franchise','bat','bulk_order','The Wrecker','ov20',2,'death','You have now taken 20 or more off an over twice.'),
D('franchise','bat','slow_motion','Trouble','sp',300,'spin','Every spinner knows what is coming when you walk in.'),
D('franchise','bowl','buffering','Quicksand','dot',200,'bTied','The harder they try to get out of it, the worse it gets.'),
D('franchise','bowl','mute_button','The Silencer','tight',6,'bMid','You come on to bowl and the whole ground goes quiet.'),
D('franchise','bowl','spoiler','Safecracker','set',8,'bSet','They looked safe until you came on to bowl.'),
D('franchise','bowl','final_scene','The Bodyguard','shut',2,'bLast','There was a small total to protect, and they gave you the ball.'),
D('franchise','bowl','skip_intro','Live Wire','o1w',6,'bFirst','A batter is out before your first over is finished.'),
D('franchise','bowl','trending','Piranha','w3',4,'bDeath','Once you get one, you go straight back for more.'),
D('franchise','bowl','guest_list','The Poacher','topW',15,'bTop','You only go after the big names.'),
D('franchise','bowl','unsubscribe','Heartbreaker','bwd',10,'bPp','They know it is over when they hear the stumps go.'),
D('franchise','bowl','plot_twist','The Chameleon','vary',10,'bVar','You never look the same two balls in a row.'),
D('franchise','bowl','power_cut','Fireproof','deW',12,'bDeath','They swing at everything at the end, and you still get them.'),
D('franchise','bowl','double_tap','Echo','two',2,'bNew','When one batter goes, the next one goes a ball later.'),
D('franchise','bowl','ground_floor','The Excavator','york',5,'bYork','You keep going in at the bottom of the stumps.'),
D('franchise','keep','front_row','The Hoarder','kc',15,'gloves','You now own fifteen catches. You are not giving any of them back.'),
D('franchise','keep','blink','The Shadow','st',4,'stump','You are right behind the batter, waiting for one step.'),
D('franchise','keep','firewall','Security','bye0',12,'gloves','Twelve innings behind the stumps, and nothing got past you.'),
D('franchise','field','highlights','Stunt Double','dive',3,'hands','Most people would want a mattress for that catch.'),
D('franchise','field','rope_trick','Six Stealer','ropeC',2,'rope','The crowd had already counted it as six.'),
D('franchise','field','magnet','The Retriever','ct',20,'hands','You bring the ball back every time they hit it.'),
D('franchise','field','one_take','Laser Arm','dh',3,'throwing','Three direct hits, flat and straight.'),
D('franchise','both','double_feature','The Bargain','ar',4,'bMid','They bought a batter and got a bowler as well.'),

D('international','bat','frequent_flyer','Royalty','rn',1500,'forty','You bat like you own the place. Fifteen hundred runs say you do.'),
D('international','bat','passport','The Conqueror','op50',5,'start','You have made fifties against five different countries.'),
D('international','bat','anthem','The Mammoth','c100',4,'nineties','Your four international hundreds keep getting bigger.'),
D('international','bat','satellite','Cannonball','s6',60,'loft','They can hear you hitting it from outside the ground.'),
D('international','bat','jet_lag','The Tortoise','i200',1,'long','Two hundred balls. You were in no hurry, and you got there.'),
D('international','bat','away_game','The Explorer','away50',6,'fast','Six fifties a long way from home.'),
D('international','bat','carry_on','The Survivor','no',15,'down','You were still there at the end of fifteen innings.'),
D('international','bat','final_call','The Believer','lo',3,'last','Everyone else thought it was lost. You won it three times.'),
D('international','bat','fast_track','Supersonic','q25',2,'pp','Two fifties, each one off 25 balls or fewer.'),
D('international','bat','take_off','Trailblazer','ppR',600,'pp','You go first so that the rest of the side can follow.'),
D('international','bat','window_seat','The Poet','aCov',30,'full','Thirty boundaries through the covers, and people remember them.'),
D('international','bat','lifeboat','The Phoenix','low50',3,'down','You brought the innings back when it looked finished.'),
D('international','bat','double_decker','Merciless','c200',1,'nineties','You had two hundred and still wanted more from them.'),
D('international','bat','local_guide','The Grandmaster','sp',800,'spin','You are always a few moves ahead of the spinner.'),
D('international','bowl','border_control','The Headache','dot',1200,'bTied','Batters hate it because it takes a long time to go away.'),
D('international','bowl','world_tour','World Beater','opW',7,'bFirst','You have taken wickets against seven different countries.'),
D('international','bowl','high_five','Havoc','w5',2,'bSet','You have now wrecked two innings with five wickets in each.'),
D('international','bowl','customs','The Whisper','cbh',15,'bPp','They are gone before they even feel the edge.'),
D('international','bowl','departures','The Leopard','wk',100,'bMid','Most of your hundred wickets never saw you coming.'),
D('international','bowl','night_flight','The Night Owl','deW',15,'bDeath','You do your best work at the end, when it is late.'),
D('international','bowl','the_summit','Dragon Slayer','topW',50,'bTop','Fifty of the best batters in the world, all out to you.'),
D('international','bowl','ejector_seat','Secret Weapon','brk',8,'bSet','When nothing else works, the captain gives you the ball.'),
D('international','bowl','early_flight','Quickdraw','o1w',10,'bFirst','You strike in your first over, before they are ready.'),
D('international','bowl','conveyor_belt','The Workaholic','b40o',2,'bOld','After forty overs in one match you asked for another.'),
D('international','bowl','passcode','The Puppeteer','vary',15,'bVar','You decide which wrong shot they are going to play.'),
D('international','bowl','three_wishes','The Sorcerer','hat',1,'bNew','They still cannot explain how three wickets fell in three balls.'),
D('international','bowl','dead_end','The Sphinx','md',60,'bOld','Sixty maidens. You give nothing away.'),
D('international','keep','arrivals','The Conductor','kc',50,'gloves','You run the whole side from back there, with fifty catches so far.'),
D('international','keep','mind_the_gap','The Heron','st',8,'stump','You stand very still until the batter steps out.'),
D('international','keep','no_entry','The Gatekeeper','bye0',30,'gloves','Thirty innings behind the stumps and not one bye.'),
D('international','field','safe_landing','Sure Thing','ct',30,'hands','When it goes up near you, the bowler starts celebrating.'),
D('international','field','laser','The Scarecrow','dh',5,'throwing','Batters stop running as soon as you pick up the ball.'),
D('international','field','low_flyer','Airborne','dive',4,'hands','Your feet were off the ground for all four catches.'),
D('international','both','dual_passport','Superhuman','ar50',2,'bMid','Fifty runs and three wickets in one match, and you did it twice.')
];
var BY={};
DEFS.forEach(function(d){BY[d.id]=d;});


var SHAPE={T10:[0.3,0.2],T20:[0.3,0.25],ODI:[0.2,0.2]};
var SLOWER={slower:1,offcutter:1,legcutter:1,knuckle:1,flight:1};
function phaseAt(fmt,over,overs){
var s=SHAPE[fmt];
if(!s||over<0|| !overs)return null;
return over<Math.max(1,Math.round(overs*s[0]))?'pp':over>=overs-Math.max(1,Math.round(overs*s[1]))?'death':'mid';
}

function ballAt(e){
if(typeof e.ob==='number')return e.ob;
var m= /^(\d+)\.(\d)$/.exec(String(e.ball||''));
return m?Number(m[1])*6+Number(m[2])-1: -1;
}
function pidOf(x){return x&&x.player?x.player.id:x?x.id:null;}
function styleOf(fm,id){
var got=null;
['A','B'].forEach(function(s){arr(fm.teams&&fm.teams[s]&&fm.teams[s].players).forEach(function(pl){if(pl&&pl.id===id)got=pl.style||null;});});
return got;
}



function facts(p,fm,fx,rep,wagon){
var out={},pid=fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:p.id;
function add(k,n){if(n)out[k]=num(out[k],0)+n;}
fx=fx||{};rep=rep||{};
var fmt=String(fm.format||fx.format||'T20').toUpperCase(),test=fmt==='TEST',inns=arr(fm.innings),bats=[],spells=[],batRuns=0,wkts=0;
function innOf(e){for(var i=0;i<inns.length;i++)if(inns[i]&&inns[i].inningsNo!==undefined&&inns[i].inningsNo===e.i)return inns[i];return inns[e.i]||null;}
function oversOf(inn){return num(inn&&inn.oversLimit,num(fm.overs,fmt==='ODI'?50:fmt==='T10'?10:20));}
function chaseOf(inn){return!!inn&&inn.target!==null&&inn.target!==undefined;}
inns.forEach(function(inn){
arr(inn&&inn.batters).forEach(function(b,j){
if(pidOf(b)!==pid|| !(num(b.balls)>0||b.out||b.batted===true||(typeof inn.nextBatIdx==='number'&&j<inn.nextBatIdx)))return;
bats.push({inn:inn,r:num(b.runs),b:num(b.balls),s6:num(b.sixes),no: !b.out,pos:j+1});
});
arr(inn&&inn.bowlers).forEach(function(w){if(pidOf(w)===pid&&num(w.balls)>0)spells.push({inn:inn,w:w});});
});
var log=arr(fm.log).filter(function(e){return!!e;}),won=rep.won===true;

var fifties=0;
out._ten=bats.map(function(x){return x.r>=10;});
bats.forEach(function(x){
var inn=x.inn,best=0;
batRuns+=x.r;
add('rn',x.r);add('s6',x.s6);
if(x.r>=50){fifties++;add('c50',1);}
if(x.r>=100)add('c100',1);
if(x.r>=200)add('c200',1);
if(x.no)add('no',1);
if(x.r>=20&&x.r>=2*x.b)add('fast20',1);
[25,100,150,200].forEach(function(n){if(x.b>=n)add('i'+n,1);});
if(x.pos>=5&&x.r>=30)add('low30',1);
if(x.pos>=5&&x.r>=50)add('low50',1);
if(x.r>=50&&fx.home===false)add('away50',1);
arr(inn.batters).forEach(function(b){if(pidOf(b)!==pid)best=Math.max(best,num(b.runs));});
if(x.r>=15&&x.r>best)add('topS',1);
if(x.r>=30&&x.r*2>=num(inn.runs))add('half',1);
if(won&&chaseOf(inn)&&x.no&&x.b>0&&num(inn.runs)>=num(inn.target)){
add('noCh',1);
if(!test&&num(inn.balls)>oversOf(inn)*6-6)add('lo',1);
}
});
if(fifties>=2)add('two50',1);
if(fifties&&fx.level==='international'&&fx.opp)out._op50=String(fx.opp);

var seen1={},perOver={};
log.forEach(function(e){
if(e.s!==pid||e.t==='wide')return;
var inn=innOf(e),r=e.t==='bye'||e.t==='legbye'?0:num(e.r),k=String(e.i),at=ballAt(e),ov=Math.floor(at/6);
if(!seen1[k]){seen1[k]=1;if(r===4||r===6)add('b1',1);}
if(r===2||r===3)add('tw',1);
var ph=test?null:phaseAt(fmt,ov,oversOf(inn));
if(ph==='pp')add('ppR',r);else if(ph==='death')add('deR',r);
perOver[k+':'+ov]=num(perOver[k+':'+ov],0)+r;
var st=styleOf(fm,e.b);
if(st==='offspin'||st==='legspin')add('sp',r);else if(st==='fast')add('pc',r);
if(r===6&&won&&chaseOf(inn)&&num(inn.runs)>=num(inn.target)&&at+1===num(inn.balls))add('wsix',1);
});


arr(wagon).forEach(function(w){
if(!w||typeof w.angleDeg!=='number'|| !(w.boundary===4||w.boundary===6))return;
var a=Math.abs(w.angleDeg);
if(a<=20)add('aSt',1);else if(w.angleDeg>=30&&w.angleDeg<=80)add('aCov',1);
if(w.angleDeg<= -25&&w.boundary===6)add('aLeg',1);
if(a>=100)add('aBack',1);
});
for(var o in perOver)if(has(perOver,o)&&perOver[o]>=20)add('ov20',1);
if(TC.Pro&&typeof TC.Pro.fastMarks==='function')arr(TC.Pro.fastMarks(fm,pid)).forEach(function(m){if(m.b50&&m.b50<=25)add('q25',1);});

spells.forEach(function(x){
var w=x.w,n=num(w.wickets),full=num(fm.maxOversPerBowler,Math.ceil(oversOf(x.inn)/5))*6;
wkts+=n;
add('wk',n);add('md',num(w.maidens));
if(n>=3)add('w3',1);
if(n>=5)add('w5',1);
if(!test&&full>0&&num(w.balls)>=full){
if(num(w.runs)<=num(w.balls))add('tight',1);
if(!num(w.wides)&& !num(w.noballs))add('clean',1);
}
});
var bb=spells.reduce(function(n,x){return n+num(x.w.balls);},0),legal={},run=0,first={};
if(bb>=150)add('b25o',1);
if(bb>=240)add('b40o',1);
if(wkts&&fx.level==='international'&&fx.opp)out._opW=String(fx.opp);
log.forEach(function(e){
if(e.b!==pid)return;
var k=String(e.i),lg=e.t!=='wide'&&e.t!=='noball',inn=innOf(e),mine= !!e.w&&e.w!=='run_out'&& !/retired/.test(String(e.w));
if(lg&& !num(e.r))add('dot',1);
if(mine){
var j= -1,v=null,prev=0;
arr(inn&&inn.batters).forEach(function(b,i){if(pidOf(b)===e.out){v=b;j=i;}});
if(e.w==='bowled'||e.w==='played_on')add('bwd',1);
if(e.w==='lbw')add('lbw',1);
if(e.w==='caught_behind'||(e.w==='caught'&&v&&v.out&&v.out.wk))add('cbh',1);
if(j>=0&&j<3)add('topW',1);
if(j>=7)add('tail',1);
if(v&&num(v.balls)<=6)add('nw',1);
if(v&&num(v.runs)>=30)add('set',1);
if(num(legal[k],0)<6&& !first[k]){first[k]=1;add('o1w',1);}
var ph=test?null:phaseAt(fmt,Math.floor(ballAt(e)/6),oversOf(inn));
if(ph==='pp')add('ppW',1);else if(ph==='death')add('deW',1);

arr(inn&&inn.fallOfWickets).forEach(function(f){
if(v&&f.batter===(v.short||v.name)&&num(f.runs)-prev>=50)add('brk',1);
prev=num(f.runs);
});
}
if(lg){
legal[k]=num(legal[k],0)+1;
run=mine?run+1:0;
if(run===2)add('two',1);
if(run===3)add('hat',1);
}
});

var li=inns[inns.length-1],lo=oversOf(li)-1,hisR=0,hisB=0;
if(!test&&won&&chaseOf(li)&&num(li.runs)<num(li.target)&&num(li.balls)>lo*6){
log.forEach(function(e){if(e.b===pid&&innOf(e)===li&&Math.floor(ballAt(e)/6)===lo){hisB++;hisR+=num(e.r)+num(e.x);}});
if(hisB&&num(li.target)-(num(li.runs)-hisR)<=20)add('shut',1);
}
var wv=fm.pstat&&isObj(fm.pstat.wv)?fm.pstat.wv:{};
for(var id in wv)if(has(wv,id)){
var got=num(wv[id]&&wv[id][0]);
if(id==='yorker'||id==='wideyorker')add('york',got);
if(SLOWER[id])add('slow',got);
if(id!=='stock')add('vary',got);
}

var kp=rep.keeping||null,ct=num(rep.catches);
if(kp){
add('kc',num(kp.catches));add('st',num(kp.stumpings));
if(num(kp.inns)&& !num(kp.byes))add('bye0',num(kp.inns));
ct=Math.max(0,ct-num(kp.catches));
}
add('ct',ct);add('dh',num(rep.directHits));
inns.forEach(function(inn){
arr(inn&&inn.playerField&&inn.playerField.log).forEach(function(c){
if(!c|| !c.caught)return;
if(c.kind==='dive')add('dive',1);
if(c.kind==='boundary')add('ropeC',1);
});
});

if(batRuns>=25&&wkts>=2)add('ar',1);
if(batRuns>=50&&wkts>=3)add('ar50',1);
return out;
}


var CMAX=99999;
function matches(p){return int(p.stats&&p.stats.matches);}

function standsOf(p){
var T=p.book&&isObj(p.book.pt)?p.book.pt:{},o={};
for(var k in T)if(has(T,k)&&Array.isArray(T[k])){
var lv=levelOf(String(k).split('|')[1]);
if(!lv)continue;
var m=o[lv]||(o[lv]=[0,0]);
m[0]+=num(T[k][1])+num(T[k][2]);m[1]+=num(T[k][2]);
}
return o;
}

function fromRecord(p){
var c={},L=p.stats&&isObj(p.stats.lines)?p.stats.lines:{},F=p.records&&isObj(p.records.fastest)?p.records.fastest:{},k;
function add(lv,key,n){n=int(n);if(!n|| !lv)return;var m=c[lv]||(c[lv]={});m[key]=Math.min(CMAX,num(m[key],0)+n);}
for(k in L)if(has(L,k)&&isObj(L[k])){
var l=L[k],lv=levelOf(String(k).split('|')[1]),b=l.bat||{},w=l.bowl||{};
add(lv,'rn',b.runs);add(lv,'s6',b.sixes);add(lv,'c50',num(b.c50)+num(b.c100));add(lv,'c100',b.c100);add(lv,'c200',b.c200);add(lv,'no',b.no);
add(lv,'wk',w.wkts);add(lv,'w3',num(w.w3)+num(w.w5));add(lv,'w5',w.w5);add(lv,'md',w.maidens);

if(num(l.km)>0){if(num(l.km)>=num(l.m))add(lv,'kc',l.ct);}else add(lv,'ct',l.ct);
add(lv,'st',l.st);add(lv,'dh',l.dh);
}
for(k in F)if(has(F,k)&&F[k]&&F[k].f50&&num(F[k].f50.balls,99)<=25)add(levelOf(String(k).split('|')[1]),'q25',1);
return c;
}
function owns(N,id){for(var i=0;i<N.own.length;i++)if(N.own[i].id===id)return true;return false;}

function count(p,N,d,st){
if(d.k==='st50'||d.k==='st100'){var m=(st||standsOf(p))[d.lv];return m?m[d.k==='st50'?0:1]:0;}
return num(N.c[d.lv]&&N.c[d.lv][d.k],0);
}

function ready(p,N,lv){
var st=standsOf(p);
return DEFS.filter(function(d){return(!lv||d.lv===lv)&& !owns(N,d.id)&&count(p,N,d,st)>=d.n;});
}
function strong(p){var r=String(p.role);return r==='pace'||r==='spin'?['bowl']: /^allrounder/.test(r)?['both','bat','bowl']:p.keeper===true?['keep','bat']:['bat'];}

function best(p,ds){
var s=strong(p);
function rank(d){var g=s.indexOf(d.g);return LEVELS.indexOf(d.lv)*10-(g<0?5:g);}
return ds.slice().sort(function(a,b){return rank(b)-rank(a)||DEFS.indexOf(a)-DEFS.indexOf(b);})[0]||null;
}



function slots(p,N){
var lv;
if(!isObj(N.ul)){
N.ul={};
if(N.use&&has(BY,N.use)){
N.ul[BY[N.use].lv]=N.use;
LEVELS.forEach(function(l){
if(N.ul[l])return;
var b=best(p,N.own.map(function(o){return BY[o.id];}).filter(function(d){return d&&d.lv===l;}));
if(b)N.ul[l]=b.id;
});
}
return N.ul;
}
for(lv in N.ul)if(has(N.ul,lv)){if(LEVELS.indexOf(lv)<0|| !has(BY,N.ul[lv])||BY[N.ul[lv]].lv!==lv|| !owns(N,N.ul[lv]))delete N.ul[lv];}
return N.ul;
}

function ensure(p){
if(!isObj(p))return null;
var N=p.nicks;
if(!isObj(N)||N.v!==V){
N=p.nicks={v:V,own:[],use:null,c:{},due:null,more:0,n:matches(p)};
if(N.n>0){
N.c=fromRecord(p);
var got=ready(p,N,null),b=best(p,got);
got.forEach(function(d){N.own.push({id:d.id,s:int(p.season)||1,m:N.n,r:1});});
if(b){N.use=b.id;N.due=b.id;N.more=got.length-1;N.g=N.n;}
}
slots(p,N);
return N;
}
var once={},lv,k;
N.own=arr(N.own).filter(function(o){if(!isObj(o)|| !has(BY,o.id)||once[o.id])return false;once[o.id]=1;return true;});
if(!isObj(N.c))N.c={};
for(lv in N.c)if(has(N.c,lv)){
if(LEVELS.indexOf(lv)<0|| !isObj(N.c[lv])){delete N.c[lv];continue;}
for(k in N.c[lv])if(has(N.c[lv],k)){if(!has(KEYS,k))delete N.c[lv][k];else N.c[lv][k]=Math.min(CMAX,int(N.c[lv][k]));}
}
if(N.use&& !owns(N,N.use))N.use=null;
slots(p,N);
if(N.due&& !owns(N,N.due)){N.due=null;N.more=0;}
N.more=int(N.more);N.n=int(N.n);N.g=Math.min(int(N.g),N.n);
if(N.op!==undefined&& !isObj(N.op))delete N.op;
return N;
}

function tally(N,lv,f,skip){
var C=N.c[lv]||(N.c[lv]={}),T=N.op||(N.op={}),moved={},ten='ten:'+lv;
for(var k in f)if(has(f,k)&&has(KEYS,k)&& !skip[k]){C[k]=Math.min(CMAX,num(C[k],0)+int(f[k]));moved[k]=1;}

arr(f._ten).forEach(function(ok){
T[ten]=ok?int(T[ten])+1:0;
if(T[ten]>num(C.run10,0)){C.run10=T[ten];moved.run10=1;}
});

[['op50',f._op50],['opW',f._opW]].forEach(function(x){
if(!x[1]||T[x[0]+':'+x[1]])return;
T[x[0]+':'+x[1]]=1;
C[x[0]]=num(C[x[0]],0)+1;moved[x[0]]=1;
});
return moved;
}

var GAP=3;



function afterMatch(p,fm,o){
o=o||{};
var first= !isObj(p.nicks)||p.nicks.v!==V,N=ensure(p),n=matches(p),lv=levelOf(o.fx&&o.fx.level);
if(!N|| !fm||(!first&&n<=N.n))return null;
N.n=n;
if(!lv)return null;
var moved=tally(N,lv,facts(p,fm,o.fx,o.report,o.wagon),first?RECORD:{});
if(first&&N.due)return null;
var now=N.g&&n-N.g<GAP?[]:ready(p,N,lv),d=best(p,now.filter(function(x){return moved[x.k];}))||best(p,now);
var late=d?null:best(p,ready(p,N,null).filter(function(x){return x.lv!==lv;}));
if(!d&& !late)return null;
N.own.push({id:(d||late).id,s:int(p.season)||1,m:n});

if(d&& !N.ul[d.lv]){N.ul[d.lv]=d.id;N.use=d.id;}

if(!d&& !N.ul[late.lv])N.ul[late.lv]=late.id;
if(!d)return null;
N.due=d.id;N.more=0;N.g=n;
try{if(TC.Pro&&typeof TC.Pro.addNews==='function')TC.Pro.addNews(p,'milestone','A NEW NICKNAME: '+d.name.toUpperCase()+'. '+why(d)+'.','legend');}catch(e){}
return{id:d.id,name:d.name};
}


function use(p,id,lv){
var N=ensure(p),k;
if(!N)return{error:'unknown'};
if(id===null||id===undefined||id===''){
if(lv===undefined||lv===null){N.ul={};N.use=null;return{ok:true};}
if(LEVELS.indexOf(lv)<0)return{error:'unknown'};
var was=N.ul[lv];
delete N.ul[lv];
if(N.use===was){N.use=null;for(k in N.ul)if(has(N.ul,k))N.use=N.ul[k];}
return{ok:true};
}
if(!owns(N,id))return{error:'locked'};
N.ul[BY[id].lv]=id;
N.use=id;
return{ok:true};
}
function seen(p){var N=ensure(p);if(N){N.due=null;N.more=0;}}

function nextLevel(p){var fx=p&&p.cur&& !p.cur.ended?arr(p.cur.queue)[0]:null;return fx?levelOf(fx.level):null;}

function inUse(p,lv){
var N=p&&isObj(p.nicks)?p.nicks:null,id=N&&isObj(N.ul)?N.ul[levelOf(lv)]:null;
return id&&has(BY,id)?id:null;
}


function nickname(p,level){
var N=p&&isObj(p.nicks)?p.nicks:null;
if(!N)return null;
var lv=level===undefined||level===null?nextLevel(p):levelOf(level);
var id=lv?(isObj(N.ul)?N.ul[lv]:(N.use&&has(BY,N.use)&&BY[N.use].lv===lv?N.use:null)):N.use;
return id&&has(BY,id)?BY[id].name.toUpperCase():null;
}


function tx(s){return TC.Lang&&typeof TC.Lang.t==='function'?TC.Lang.t(s):s;}

function why(d){
var w=KEYS[d.k];
return w[d.n===1?0:1].replace('{0}',String(d.n).replace(/\B(?=(\d{3})+$)/g,','));
}

function does(d){var e=EDGES[d.e];return tx(e.s)+': '+tx(e.f)+'. '+tx(LEVEL_ONLY[d.lv]);}
function rowOf(p,N,d,st){
var got=N.own.filter(function(o){return o.id===d.id;})[0]||null,e=EDGES[d.e];
return{id:d.id,lv:d.lv,g:d.g,name:d.name,line:d.line,why:why(d),does:does(d),s:e.s,f:e.f,n:d.n,have:Math.min(count(p,N,d,st),d.n),
owned: !!got,season:got?got.s:null,use:N.ul[d.lv]===d.id,played:has(PLAYED,d.k)};
}
function sigOf(p){return TC.Legend&&typeof TC.Legend.nickname==='function'?TC.Legend.nickname(p):null;}




function view(p){
var N=ensure(p);
if(!N)return null;
var st=standsOf(p),next=nextLevel(p);
var at=function(lv){return N.ul[lv]?rowOf(p,N,BY[N.ul[lv]],st):null;};
var levels=LEVELS.map(function(lv){
var rows=DEFS.filter(function(d){return d.lv===lv;}).map(function(d,i){var r=rowOf(p,N,d,st);r.i=i;return r;});
rows.sort(function(a,b){return(b.owned?1:0)-(a.owned?1:0)||(a.owned?0:b.have/b.n-a.have/a.n)||a.i-b.i;});
var u=at(lv);
return{id:lv,name:LEVEL_NAME[lv],got:rows.filter(function(r){return r.owned;}).length,of:rows.length,use:u?u.name:null,rows:rows};
});
return{use:next?at(next):null,count:N.own.length,total:DEFS.length,level:next,sig:sigOf(p),
slots:levels.filter(function(L){return L.got>0;}).map(function(L){return{lv:L.id,name:L.name,row:at(L.id)};}),
levels:levels};
}


function cardOf(p){
var N=ensure(p);
if(!N|| !N.due)return null;
var o=N.own.filter(function(x){return x.id===N.due;})[0];
var cur=N.ul[BY[N.due].lv];
return{row:rowOf(p,N,BY[N.due]),old:cur&&cur!==N.due?rowOf(p,N,BY[cur]):null,more:N.more,record: !!(o&&o.r),sig:sigOf(p)};
}



function matchCfg(p){
var N=ensure(p),fx=N&&p.cur?arr(p.cur.queue)[0]:null,lv=fx?levelOf(fx.level):null;
var d=lv&&N.ul[lv]?BY[N.ul[lv]]:null;
if(!d)return null;
return{id:d.id,n:d.name,g:d.g,on:d.lv===lv&& !(d.g==='keep'&&p.keeper!==true)};
}
function edgeOf(lg,part){
var d=isObj(lg)&&isObj(lg.nk)&&lg.nk.on&&has(BY,lg.nk.id)?BY[lg.nk.id]:null,e=d?EDGES[d.e]:null;
return e&&e.part===part?e:null;
}
function live(lg,part,x){
var e=edgeOf(lg,part),L=TC.Legend;
return e&&x&&L&&typeof L.holds==='function'&&L.holds(e.when,x,part)?e.fx:null;
}
function batFx(lg,x){return live(lg,'bat',x);}
function bowlFx(lg,x){return live(lg,'bowl',x);}
function catchFx(lg){var e=edgeOf(lg,'field');return e?e.fx:null;}

function handK(row,part){var e=row?edgeOf(row.legend,part):null;return e?e.fx.hand:1;}

TC.Nicknames={V:V,LEVELS:LEVELS,LEVEL_NAME:LEVEL_NAME,LEVEL_ONLY:LEVEL_ONLY,levelOf:levelOf,DEFS:DEFS,BY:BY,KEYS:KEYS,RECORD:RECORD,PLAYED:PLAYED,EDGES:EDGES,
ensure:ensure,facts:facts,afterMatch:afterMatch,view:view,cardOf:cardOf,seen:seen,use:use,inUse:inUse,nickname:nickname,why:why,does:does,
matchCfg:matchCfg,batFx:batFx,bowlFx:bowlFx,catchFx:catchFx,handK:handK};
})(typeof window!=='undefined'?window:globalThis);
