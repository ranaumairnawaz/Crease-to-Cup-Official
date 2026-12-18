
































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var AGG={
labels:['VERY DEFENSIVE','DEFENSIVE','NORMAL','AGGRESSIVE','VERY AGGRESSIVE'],
short:['V DEF','DEF','NOR','AGG','V AGG'],
word:['very defensive','defensive','normal','aggressive','very aggressive'],
bat:[
'Leaves anything he can. Blocks the rest. The scoreboard will need to be patient.',
'Plays himself in. Singles, the odd four, nothing silly.',
'Plays the situation. The batter decides.',
'Looks for the boundary. Takes on the fielders in the ring.',
'Swings at most things. Some of them will go a long way.'
],
bowl:[
'Bowls dry: a length outside off, nothing on the pads, no wickets expected.',
'Holds an end. A good length, the channel, a few dots.',
'Bowls to the plan. The captain\'s book decides.',
'Attacks the stumps. Fuller, more bouncers, more chances. More runs too.',
'Goes for the throat: full, straight, short, quick. Expensive when it misses.'
]
};

var POSTS={
club:{name:'Club coach',short:'CLUB'},
domestic:{name:'Head coach',short:'DOMESTIC'},
franchise:{name:'Franchise coach',short:'FRANCHISE'},
national:{name:'National coach',short:'NATIONAL'}
};

var CHAIRMEN=['Mr D. Pettigrew','Mrs B. Oakes','Mr G. Mottram','Dr P. Kettering','Mr R. Plimsoll','Mrs L. Bramble',
'Mr K. Hollis','Mrs J. Stroud','Mr T. Dunmore','Mrs S. Hobday','Mr N. Pratley','Mrs C. Fairbrass'];

var WELCOME=[
'The board of {team} welcomes you as head coach. Your office is the room with the boiler in it. The boiler stays. Signed, {chairman}.',
'{chairman} shook your hand at {ground} and said "we expect results", then asked you the way to the toilets. You didn\'t know either.',
'Welcome to {team}, coach {coach}. The squad has been told you are "a fresh voice". Two of them asked who you were.',
'Your contract with {team} is signed. The parking space has your name on it, in chalk. It may rain.'
];



var BOARD=[
[85,'The board has full confidence in you. It has said so in a press release.','The board still has full confidence in you. The press release is shorter this time.'],
[70,'The board is content. The chairman nodded at you on his way out.','The board is still content. The chairman walked past you without nodding.'],
[55,'The board is satisfied. It says so in the minutes, in pencil.','The board is satisfied for now. It says so in the minutes, in pencil.'],
[40,'The board is monitoring the situation. The chairman has started saying "the situation".'],
[25,'The board wants to talk about results. If they don\'t come, it will want to talk about your job.'],
[0,'The board has booked the big meeting room for Friday. The agenda is one line long.']
];





var REVIEW_WORDS={
verdict:{
extend:['Your contract has been extended to the end of season {until}.','The board has given you a new contract, to the end of season {until}.'],
keepUp:['You stay on. The board is happier than it was a year ago.','You keep the job. The board is behind you.'],
keepDown:['You stay on. The board is less sure of you than a year ago.','You keep the job. The board expects better next season.'],
keep:['You stay on for next season.','The board keeps you on. Nothing more was said.'],
warning:['You stay on, with a warning. Another season like this and the job goes.','Kept on, for now. The board wants results early next season.'],
sacked:['The board has sacked you.','The job has gone. The board has thanked you for your work.'],
left:['You left this job for another one.','You have moved on from this job.']
},
board:{
champion:['The board is delighted with the {trophy}.','The {trophy} is the season the board wanted.','The board has put the {trophy} in the boardroom.'],
promoted:['The board is pleased with promotion.','Promotion is what the board asked for, and you delivered it.'],
relegated:['The board is unhappy about relegation.','Relegation has cost you the board\'s trust.'],
met:['The board is pleased: you met every target it set.','Every target met. The board has noticed.'],
failed:['The board is disappointed: you missed {missed} of its {of} targets.','You missed {missed} of the board\'s {of} targets. It wants better.'],
failedAll:['The board is disappointed: you missed every target it set.','Not one of the board\'s targets was met.'],
up:['The board thinks more of you than it did a year ago.','The board\'s confidence in you has grown this season.'],
down:['The board thinks less of you than it did a year ago.','The board\'s confidence in you has fallen this season.'],
flat:['The board\'s view of you has not changed this season.','The board sees no reason to change its view of you.']
}
};

var OBJECTIVES={
spl_top:'Finish in the top {n} of the {comp}.',
spl_win:'Win the {comp}. The kit man has already cleared a shelf for it.',
t20_top:'Finish in the top {n} of the {comp}.',
t20_final:'Reach the {comp} final.',
promote:'Win promotion: top of the {comp} table.',
stay_up:'Stay up: finish above the bottom of the {comp}.',
rebuild:'Get off the bottom of the {comp}. Anywhere but the bottom.',
t20_win:'Win the {comp}.',
fc_top:'Finish in the top {n} of the {comp} table.',
fc_win:'Win the {comp}.',
tpl_top:'Reach the {comp} semi-finals.',
tpl_win:'Win the {comp}.',
series:'Win {n} of this season\'s international series.',
event:'Reach the knockouts of the {comp}.',
youth:'Give a debut to a player aged {age} or under.',
academy:'Give an academy product his first-team debut. You said you would. It\'s in the minutes.',
finance:'Keep at least {fund} in the bank. You promised. The treasurer wrote it on his hand.',
books:'Get the bank out of the red by the end of the season.',
wages:'Keep the wage bill under {cap}.'
};

var ASSISTANT={
count:'That\'s not eleven.',
dup:'He can\'t bat twice.',
unknown:'One of these isn\'t in the squad.',
quit:'{player} has retired from {fmt} cricket. There was a press conference. {He} cried. You were there.',
keeper:'There\'s no keeper in this side. Pick one.',
keeper_part:'{player} keeps wicket. It\'s not {his} job. {He}\'s been told it\'s "temporary".',
bowlers:'Only {n} frontline bowlers. A batter will have to bowl the other overs.',
bowlers_fc:'Only {n} frontline bowlers for four days. They\'ll be worn out by the end.',
spin:'No spinner, and this pitch will turn.',
batters:'The batting looks short. The number eight has been told to bring a second pair of gloves.',
form:'{player} is out of form. A rest might help.',
workload:'{player} has bowled {n} overs in a fortnight. {His} back needs a rest.',
ok:'Eleven players, a keeper, enough bowling. No notes.',
toss_won:'You won the toss. It\'s your call.',
already:'Already swinging: at this stage he is going for everything anyway.'
};

var NEWS={
signing:['{team} sign {player} from {from} for {fee}.',
'{player} joins {team} from {from}. {He}\'s been given a locker and a mug.'],
release:['{player} leaves {team}. {He} took the good towel.','{team} release {player} with thanks.'],
noc:['{player} is with {nation} for the {format}. Back for week {week}. {team} have {his} locker on hold and {his} shirt in the wash.',
'National duty: {player} joins {nation} for the {format}, back for week {week}.'],
vote:['The board of {team} has given {coach} its full backing. The board has given this backing before. The next {n} matches will tell.',
'A statement from {team}: "We have every confidence in {coach}." The statement was two lines long. One of them was the date.'],
vote_survived:['{coach} survives. The board says it never doubted {boss.him}. It doubted {boss.him} last week, in writing.',
'The board\'s confidence in {coach} is now real confidence. The statement has been deleted from the website.'],
youth:['{player} ({age}) joins the {team} academy. {His} mum drove {him}. She stayed for lunch.',
'Academy signing: {player}, {age}. The scouts say "raw". They also say "tall".',
'{player} ({age}) signs for the {team} academy. {He} has been given a locker and a list of rules.',
'New in the {team} academy: {player}, {age}. {He} was at the nets before the coaches.',
'{player}, {age}, joins the {team} academy. The scouts saw {him} in a school final.'],


arrival:['{player} ({age}) has been sent to {team} by the national board. {He} seems keen.',
'{player} ({age}) arrives at {team} from the national board, with a new kit bag and the tags still on.',
'New arrival: {player}, {age}, sent by the national board. {He} found the nets before the dressing room.',
'{player} ({age}) joins {team}. The national board sent {him} with a letter two lines long.',
'{team} welcome {player} ({age}), placed by the national board. {He} called the coach "sir" four times.',
'{player} ({age}) is a {team} player now, sent by the national board. {He} brought {his} own pads.',
'{player} ({age}) joins {team} from the national board\'s list. {He} has already asked when the nets open.',
'The national board has placed {player} ({age}) at {team}. {He} learned everyone\'s name on the first day.',
'{player} ({age}) arrives at {team}, sent by the national board. {His} family drove {him} to the ground.',
'{team} have a new face: {player}, {age}, from the national board. {He} sat at the front of the team meeting.'],
retire:['{player} retires. {team} give {him} a bat signed by everyone, including {him}.',
'{player} has retired. {team} have given {him} a framed shirt and a parking space for life.',
'{player} retires. The dressing room clapped {him} out one last time.',
'{player} has retired. {team} will keep {his} locker empty for a season.',
'{player} retires. {He} says {he} will still come to watch, from the cheap seats.',
'{player} has played {his} last game for {team}. {He} took a stump home.'],
debut:['{player} makes {his} debut for {team}. {He} shook everyone\'s hand twice.',
'{player} makes {his} debut for {team}. {His} family filled a whole row of the stand.',
'A first game for {team}: {player}. {He} was in the dressing room two hours early.',
'{player} plays {his} first match for {team}. {He} has kept the team sheet.',
'Debut day for {player}. {He} wore the cap all through lunch.',
'{player} makes {his} {team} debut. {He} asked the captain where to stand every single over.',

'{player} plays {his} first game for {team}. {He} ironed {his} whites the night before.',
'Debut for {player}. {He} was handed {his} cap before the toss and held it in both hands.',
'{player} makes {his} debut for {team}. {His} phone had forty messages by lunch.',
'A first game for {player}. {He} walked out a few steps ahead of everyone else.',
'{player} is a {team} player now, with a game to prove it. {He} rang home before the first ball.',
'{player} makes {his} debut. {His} old school coach drove four hours to watch.'],
callup:['{player} has been called up by {nation}. {team} will have to manage without {him}.'],
contract:['{player} signs a new deal with {team} until season {n}.'],

expiring:['Contracts ending this season: {n}. The assistant has written the names on the whiteboard, in red.',
'Contracts ending this season: {n}. The players on the list have started being very polite to you.',
'Contracts ending this season: {n}. Their agents already know the date.',
'Contracts ending this season: {n}. Decide who stays before the summer.',
'Contracts ending this season: {n}. Expect a few knocks on your door.'],
champions:['{team} win the {comp}. The trophy\'s heavier than it looks.',
'{team} are {comp} champions. The trophy cabinet has been dusted specially.',
'{team} win the {comp}. The chairman held the trophy for the photo and would not give it back.',
'The {comp} goes to {team}. The players have been told the trophy does not go on the bus roof.',
'{team} win the {comp}. The kit man has polished the trophy twice already.',
'Champions: {team} take the {comp}. The groundsman has asked for the trophy to be kept off his square.',
'{team} win the {comp}. The open-top bus has been booked, for a short route.'],
result:['{team} {margin} against {opp}.'],
sacked:['{coach} is no longer {team} coach. The statement thanked {boss.him} "for everything", which here means nothing.'],
hired:['{coach} is the new {post} of {team}. {boss.He}\'s been given a tracksuit.'],

warning:['The {team} board "would like a conversation" this week.',
'The {team} board has asked to see you after the next match. It did not say why. It did not need to.',
'The {team} chairman has stopped replying to your messages with a thumbs-up.',
'A note from the {team} board: results need to improve. The note is short and underlined.',
'The {team} board has called a meeting about results. Your chair is the one in the middle of the room.'],
extend:['{team} extend the coach\'s contract to season {n}. The chairman called it "continuity", twice.'],
offer:['{team} would like to talk to you about a job.',
'{team} have been in touch about a job. They asked you to keep it quiet.',
'A letter from {team}: they have a job, and they think you would suit it.',
'{team} want to talk about their coaching job. Their chairman left a long voicemail.',
'{team} have been asking about you. They have a job going.'],
season:['Season {season} begins. The board has set its objectives. They are printed on a laminated card.',
'Season {season} starts today. The squad photo has been taken. Two players blinked.',
'Season {season} is under way. The board has pinned its objectives to the dressing-room door.',
'Season {season} begins. Every side in the league is unbeaten for one more day.',
'A new season, number {season}. The kit is clean and the nets have new netting.',
'Season {season} begins. The groundsman has painted fresh lines and asked everyone to stay off them.']
};


var FEED={
win:[['carol','{team} win again. The coach didn\'t smile, but I saw a nod.'],
['goblin','{team} won by {margin}. Win probability at the toss: unclear. Win probability now: 100%.'],
['pies','Sold 40 pies today. A {team} win is good for the pie business.'],
['hype','This {team} side under {coach}? Dynasty. I\'m calling it. I called it last week too.'],
['reg','Good win. The pitch held up well.'],


['terry','A win. I\'ve put the urn on for the second time today.'],
['nadia','Stayed up for the end. {team} won. Going to bed happy.'],
['larry','{team} win. I stayed until the end for once.'],
['sue','{team} beat {opp}. My scarf stays lucky for another week.'],
['cordon','Well played, {team}. That\'s a side that knows its jobs.'],
['post','"We did the basics well," said {coach}, who says that after every win.'],
['hype','That\'s {streak} wins in a row. I\'ve started a list of the trophies we\'ll win. It\'s a long list.'],
['goblin','Win streak: {streak}. My spreadsheet has run out of green.'],
['carol','That\'s {streak} in a row! I\'m not changing my seat.'],

['oldpro','{team} win. Proper cricket, with no one trying anything clever.'],
['cordon','{team} beat {opp}. Good plans, and the bowlers stuck to them.'],
['nadia','Watched every ball of that from under a blanket. Worth it.'],
['larry','A win over {opp}. The car park was happy on the way out.']],
big_win:[['cordon','That\'s a thrashing. {opp} were outplayed in every department.'],
['harold','{team} by {margin}. Give {coach} the national job. Give {boss.him} two.'],
['bot','RESULT: {team} beat {opp} by {margin}. Margin classified: LARGE.'],
['goblin','Margin of victory: {margin}. I had to make the chart wider.'],
['carol','{team} by {margin}! I nearly felt sorry for {opp}, for about a minute.'],
['hype','{margin}! Put it on a T-shirt. I\'ll buy two.'],
['reg','Big win. I\'ll mow the stripes a bit straighter this week.'],
['terry','Won by {margin}. A free biscuit with every tea tomorrow.'],
['oldpro','{margin}. We never won by that much. We didn\'t have the bats.'],
['nadia','{team} by {margin}. I went to bed early, for once, and still saw the end.'],
['larry','Won by {margin}. I stayed to the end. It didn\'t take long.'],
['cordon','{margin}. {opp} will want to watch that one back, and then forget it.']],
loss:[['doom','Lost to {opp}. It\'s over. The whole season\'s over.'],
['larry','{team} lose. I left at tea. I was right to.'],
['goblin','Loss to {opp}. Expected runs: plenty. Actual runs: fewer.'],
['dev','imagine coaching this team lol'],
['harold','Lost to {opp}. I want answers before the next match.'],
['terry','A defeat. I\'ve kept the urn on anyway. Tea doesn\'t care about the score.'],
['carol','We lost to {opp}. There\'s always next week.'],
['oldpro','Lost to {opp}. In my day we\'d be in the nets by now.'],
['nadia','Stayed up for that. I wish I hadn\'t.'],
['sue','Beaten by {opp}. My scarf is in the wash and it\'s staying there a while.'],
['reg','A loss. The pitch did nothing wrong. I want that on the record.'],
['bot','RESULT: {team} lost to {opp}. Mood: noted.'],
['doom','That\'s {slump} defeats in a row. I\'ve started writing the end-of-season review.'],
['goblin','Losing run: {slump}. My chart can\'t go any lower.'],
['harold','Lost {slump} in a row. Who is picking this side?'],
['cordon','Beaten by {opp}. They were sharper with the ball, and it showed.'],
['hype','A loss to {opp}. Every great side loses sometimes. I\'m still calling it.'],
['pies','Lost to {opp}. Sold more pies than usual. People eat when they\'re sad.'],
['post','"We go again," said {coach} after the defeat to {opp}. The bus left at seven.']],
big_loss:[['harold','That\'s a hammering. The coach has to answer for it.'],
['oldpro','In my day you\'d be dropped for losing by that much.'],
['doom','{margin}. I\'ve printed it out. I\'ll read it every morning.'],
['goblin','Beaten by {margin}. The chart now needs a second page.'],
['carol','Lost by {margin}. I\'m still wearing the scarf. Loyalty is a choice.'],
['larry','{margin}. I left early and I still saw too much.'],
['bot','RESULT: {team} lost to {opp} by {margin}. Margin classified: PAINFUL.'],
['nadia','Up late for that. {margin}. I should have gone to bed.'],
['cordon','Beaten by {margin}. Not one part of that went right. They will know it.'],
['terry','Lost by {margin}. I\'ve made the tea extra strong for the dressing room.'],
['hype','{margin}. Fine. Every champion side has a day like this. That was ours.']],
tie:[['goblin','A tie. Statistically the most correct result. Emotionally a disaster.'],
['terry','Tied. I\'ve put the urn on anyway.'],
['bot','RESULT: TIE. Winner: NOT FOUND.'],
['carol','A TIE?! I don\'t know whether to cheer.'],
['nadia','Up late for a tie. Neither side won, and I still can\'t sleep.'],
['harold','A tie. One more run, that\'s all it needed. One.']],
draw:[['reg','A draw. The pitch won. It usually does.'],
['hist','On this day, a four-day game ended in a draw.'],
['cordon','Draw. Both sides will call it "a good workout", which is cricket for nothing.'],
['goblin','Draw. Two teams, several days, no winner. My model called it "possible".'],
['terry','Drawn. I served tea every day of it and I\'d do it again.'],
['larry','A draw. I stayed for every day of it, for some reason.']],
chase_won:[['nadia','Up late for that chase. Worth it. {team} got there.'],
['carol','A proper chase! {coach} on the balcony doing the clipboard thing.'],
['goblin','Chase complete. Runs needed at the start: plenty. Runs needed now: zero.'],
['hype','Give {team} a target and they\'ll get it. Any target. Write that down.'],
['larry','Stayed for the whole chase. My bus didn\'t.'],
['terry','Chased it down. I timed the tea for the winning runs.'],
['cordon','A good chase. They paced it and they finished it.'],
['bot','RESULT: {team} chased down the target against {opp}. Target status: REACHED.'],
['harold','Chased it. Fine. Next time, do it without me watching through my fingers.'],
['oldpro','A chase done properly. Singles, the odd four, no panic.'],
['reg','{team} chased it down. The pitch played true to the last ball.'],
['pies','Chase won. The queue at Gate C was very cheerful.']],
collapse:[['doom','{score}. I said it would end like this.'],
['goblin','Wickets in a heap. Partnership data for the last hour: sad.'],
['dev','collapse fc'],
['harold','{score}. I want the batting coach on the phone.'],
['carol','{score}. I\'ve hidden my face in my scarf.'],
['oldpro','{score}. I\'ve seen longer innings in the nets.'],
['terry','{score}. The tea wasn\'t even ready.'],
['bot','RESULT: {team} {score}. Batting status: BRIEF.'],
['larry','{score}. I got back from the toilets and missed four wickets.'],
['nadia','{score}. I blinked. That\'s all I did, I blinked.'],
['reg','{score}. Don\'t look at my pitch. It did nothing.']],
final_won:[['carol','CHAMPIONS. {team}. I\'m not crying. It\'s the floodlights.'],
['post','{team} win the {comp}. Coach {coach} described the feeling as "fine".'],
['gravy','Wilf\'s Gravy congratulates {team}. Pour it on. Pour it on everything.'],
['hype','Told you. TOLD you. {coach} is a genius. I\'ve had a mug printed.'],
['terry','Champions. Tea is free all week.'],
['goblin','Final won. Title probability: 100%. I haven\'t rounded anything.']],
final_lost:[['terry','Lost the final. The urn\'s gone cold.'],
['harold','Lost the final. On the biggest day, the batting went missing.'],
['carol','We lost the final. I\'m proud of them anyway.'],
['doom','Lost the final. I wrote this post last week and saved it.'],
['goblin','Final lost. Runner-up probability: now 100%.'],
['hype','Runners-up. Next year it\'s ours. I\'ve already printed the mug.']],
aggro_paid:[['hype','{coach} sent them out swinging and it WORKED. Tactical genius. Absolute visionary.'],
['cordon','Brave call from the dressing room to go hard. It came off this time.']],
aggro_failed:[['harold','Very aggressive at that stage? Explain that to me.'],
['oldpro','We used to just bat.'],
['doom','Swung, missed, swung, missed. It\'s over.']],
dour:[['larry','{score}. Hard work to watch.'],
['goblin','Scoring rate this session: technically above zero.'],
['hist','On this day, a batter left nine balls in a row. People still talk about it.']],
selection_bold:[['harold','Dropping {player}? Brave. Wrong, but brave.'],
['carol','No {player} today. I\'ve got {his} poster up anyway.'],
['dev','{player} dropped lmao']],

academy_promoted:[['carol','{player} up from the {team} academy! I remember {him} as a ball {boy}. {He} remembers me as the lady with the flask.'],
['hype','{player}. Academy graduate. First team. The future has a squad number.'],
['reg','The academy {lad} {player} has been promoted. {He} still calls the coach "sir". Give it a month.']],
academy_debut:[['carol','{player} on debut for {team}, one of our own from the academy. I may have cried.'],
['hype','ACADEMY DEBUT. {player}. Remember the name. Remember where you were.'],
['goblin','{player} debuts for {team}. Academy product. Expected contribution: enthusiasm.']],
academy_callup:[['hype','{player}, from the {team} academy to {nation}! Called up! The production line is open!'],
['carol','{player} has been picked for {nation}. I knew {his} gran. She would be telling the whole street.'],
['reg','{nation} call up {player}. The {team} academy boys are pretending they\'re not proud.']],
academy_cap:[['hype','{player} CAPPED by {nation}. Came through the {team} academy. They will name a net after {him}.'],
['carol','Our {player}, playing for {nation}. From the {team} academy nets to this. I need a sit down.'],
['goblin','{player} plays for {nation}. The {team} academy takes full credit. And the expenses.']],
hall_of_fame:[['hype','{coach}. HALL OF FAME. Say it with me. Say it louder.'],['carol','{coach} in the Hall of Fame! I knew {boss.him} when {boss.he} was rubbish. I\'m so proud.'],
['reg','They\'ve put {coach} in the Hall of Fame. Well deserved.']],
vote_of_confidence:[['goblin','The board of {team} "fully backs" {coach}. Boards often say that just before a sacking.'],
['carol','Poor {coach}. The vote of confidence. I\'ve baked {boss.him} a cake.'],
['reg','A vote of confidence for {coach}. In my day the chairman just changed the locks.']],
youth_debut:[['carol','A debut for young {player}! {His} mum is here. She brought sandwiches for the whole stand.'],
['hype','{player} on debut. Future captain. Future everything.'],
['reg','Young {player} was first out for the warm-up. A good sign.'],
['goblin','{player} on debut. Career matches: 1. Career nerves: high.'],
['terry','A debut for {player}. {He} said thank you for the tea. Good upbringing, that.']],
signing:[['goblin','{team} sign {player}. Expected contribution: some.'],
['pies','New signing {player}. Does {he} like pies. Asking for the business.'],
['harold','{player} for {fee}? Daylight robbery.']],
release:[['terry','Farewell {player}. You always took your cup back to the urn. Not everyone does.'],
['dev','bye {player}']],
board_backs:[['post','{team} board backs {coach}. The statement was short, which is either good or very bad.']],
board_worried:[['harold','If I were the {team} board I\'d be "monitoring the situation". Oh, they are.'],
['doom','The board wants to see {coach}. I\'d like to see the whole team.']],
sacked:[['post','{team} part company with coach {coach}.'],
['larry','{coach} gone. Saw it coming. Saw it coming weeks ago.'],
['hype','Sacking {coach} is the worst decision in the history of decisions.']],
new_job:[['wire','{coach} appointed {post} of {team}.'],
['carol','New coach {coach}! {boss.He} waved at our stand.']],
season_start:[['reg','New season. The covers came off, then it rained and they went back on. Season {season} is under way.'],
['hist','On this day, the {comp} began.'],
['carol','Season {season}! New scarf, same seat, same hopes.'],
['hype','Season {season}. This is the one. I said that last year, but this is the one.'],
['goblin','Season {season}. Matches played: 0. Points: 0. Optimism: 100%.'],
['terry','The urn is back out of storage. Season {season} can start.']],
season_end:[['goblin','Season {season} for {team}: {pos}.'],
['terry','That\'s the season. The urn goes into storage.'],
['carol','The season\'s over for {team}. I\'ll miss the match days already.'],
['reg','Last match of season {season} done. The square gets a rest now, and so do I.'],
['larry','Season {season} is done. I saw most of it. I left early for the rest.'],
['hype','Season {season} is done for {team}. Next year, though. Next year.']],
champions_fc:[['reg','{team} win the four-day title. Four days, every week, and they\'re still standing.'],
['cordon','First-class champions. The real thing. The trophy gets its own seat on the bus home.']],

promoted:[['carol','{team} are going UP. Division 1. I\'ve bought a new scarf.'],
['reg','Promoted. I\'ve repainted the sign at the gate: Division 1.'],
['hype','{coach} has taken {team} up. Next stop: everything.']],
relegated:[['doom','{team} relegated. It\'s over. Division 2. It was always going to be Division 2.'],
['terry','Down we go. The urn comes with us.'],
['harold','Relegated. I\'ve got a list of who\'s to blame, and {coach} is on it twice.']],
stayed:[['carol','{coach} said no to {big}. {boss.He}\'s staying with us. I\'ve made a banner. It\'s spelt right this time.'],
['reg','{coach} turned down {big}. Said {boss.he} likes the view from the pavilion. Good on {boss.him}.'],
['hype','Loyalty. LOYALTY. {coach} stays at {team}. They should build a statue. I\'ll chip in.']],
left_us:[['doom','{coach} has gone to {big}. They always go. The good ones always go.'],
['carol','{coach} is off to {big}. I\'m happy for {boss.him}. I\'m not happy. I\'m happy for {boss.him}.'],
['harold','{coach} leaves {team} for {big}. Money. It\'s always money.']],
bailout:[['post','{coach} takes the {team} job. Their chairman called it "a fresh start". Their accountant called it "brave".'],
['reg','New coach {coach}. Been through it before, and knows the game.']],
stand:[['carol','{stand}. At {team}. Named after our {coach}. I\'m sitting in it now. It\'s cold. I don\'t care.'],
['reg','They\'ve named the stand after {coach}. {stand}. I painted the letters. The S is a bit thin.'],
['hype','{stand}. Next, a statue. Then a city.']]
};


var VOICES={
carol:{handle:'@CoverDriveCarol',name:'Carol',kind:'fan',color:'#E8618C'},
terry:{handle:'@TeaUrnTerry',name:'Terry (Tea)',kind:'fan',color:'#B5532A'},
larry:{handle:'@LongOnLarry',name:'Larry',kind:'fan',color:'#5A8A3C'},
nadia:{handle:'@NightwatchNadia',name:'Nadia, up late',kind:'fan',color:'#2E6FB7'},
goblin:{handle:'@StatsGoblin',name:'The Stats Goblin',kind:'pundit',color:'#3BA99C',verified:true},
cordon:{handle:'@TheSlipCordon',name:'The Slip Cordon (former Test player)',kind:'pundit',color:'#1E3563',verified:true},
harold:{handle:'@HotTakeHarold',name:'Harold',kind:'pundit',color:'#D7263D'},
oldpro:{handle:'@AggrievedOldPro',name:'An Old Pro, Aggrieved',kind:'pundit',color:'#6E6E6E'},
post:{handle:'@ThePavilionPost',name:'The Pavilion Post',kind:'media',color:'#0E1210',verified:true},
wire:{handle:'@WorldCricketWire',name:'World Cricket Wire',kind:'world',color:'#123A8C',verified:true},
dev:{handle:'@DeepFineFinn',name:'Finn',kind:'troll',color:'#8E96A3'},
hype:{handle:'@NextLegendNeil',name:'Neil (has seen the future)',kind:'fan',color:'#F28C28'},
doom:{handle:'@ItsOverDerek',name:'Derek (it is over)',kind:'fan',color:'#4A4F57'},
pies:{handle:'@PatsPiesGateC',name:'Pat\'s Pies (Gate C)',kind:'fan',color:'#C98A2E'},
reg:{handle:'@GroundsmanReg',name:'Reg (Head Groundsman)',kind:'club',color:'#3E7D32'},
bot:{handle:'@CreaseScoreBot',name:'CreaseScoreBot (automated)',kind:'world',color:'#596A7A'},
hist:{handle:'@DustyAlmanack',name:'The Dusty Almanack (On This Day)',kind:'world',color:'#8C6D46'},
gravy:{handle:'@WilfsGravy',name:'Wilf\'s Gravy (official partner)',kind:'world',color:'#7A3B12',verified:true}
};

var OFFER={
club:['{team} need a coach. The last one moved to the coast.',
'{team} would like you to run the nets, the team and the tea. The pay is small.'],
domestic:['{team} need a coach. Their last one left at the end of the summer.',
'{team} have called. They have a squad, a ground and a budget. Two of those are fine.'],
franchise:['{team} want you for the Premier T20 League. The contract fits on one page.',
'{team} have been watching. Their owner liked your clipboard work. He used the word "dynamic".'],
national:['The {team} board would like you to coach the national side. The blazer is in the post.',
'{team} have offered you the national job. The previous coach left a note. It says "good luck", underlined.']
};

var SACKED=[
'The board has relieved you of your duties. Your parking space has already been given away.',
'You have been sacked. The chairman did it by text message, with your name spelt wrong.'
];

var AWARDS={manager:'Manager of the Season',champion:'Champions',youth:'Academy Award (for the academy)'};

var SCOUT=[
'{ARole} with a lot of growing to do. The scout gave {him} {starsText} and a lift home.',
'{starsText}. "Raw," says the scout, "but in a good way."',
'The scout watched {him} for one over and wrote "yes" in capitals. {starsText}.',
'{ARole}. Plays with {his} collar up, like {he} is already famous. The scout gives {him} {starsText}.'
];




var AUCTION={
auctioneer:'Gordon Lott',
personas:{
stars:{name:'THE STAR COLLECTOR',line:'The owner buys stars. The owner has never seen a match.'},
nerd:{name:'THE SPREADSHEET',line:'A spreadsheet with a franchise attached. It stops at its number. Exactly at it.'},
spin:{name:'THE SPIN CARTEL',line:'They grow their own spinners. They also buy everyone else\'s.'},
pace:{name:'THE PACE BATTERY',line:'Fast bowlers only. The spinners have been told to wait in the car.'},
youth:{name:'THE ACADEMY',line:'Young players only. They\'ll pay well for anyone under twenty-six.'},
local:{name:'LOCAL LADS',line:'Local lads first. Then local lads\' cousins. Then the coach\'s neighbour.'},
bargain:{name:'THE BARGAIN HUNTERS',line:'They haggle over every lot and spend the purse slowly. They love an uncapped kid.'},
loyal:{name:'THE LOYALISTS',line:'Once one of theirs, always one of theirs. They buy their old boys back, at any price.'},
manager:{name:'YOUR FRANCHISE',line:'Your paddle. Your purse. Your problem.'}
},
sets:{MARQUEE:'MARQUEE',BA:'CAPPED BATTERS',AL:'CAPPED ALL-ROUNDERS',WK:'CAPPED KEEPERS',FA:'CAPPED FAST BOWLERS',SP:'CAPPED SPINNERS',
UBA:'UNCAPPED BATTERS',UAL:'UNCAPPED ALL-ROUNDERS',UWK:'UNCAPPED KEEPERS',UFA:'UNCAPPED FAST BOWLERS',USP:'UNCAPPED SPINNERS',
ACC:'THE ACCELERATED ROUND',OFFICE:'THE LEAGUE OFFICE'},
lines:{
open:['Lot {n}. {player}, {role}, {nation}. Base price {base}. Who will start me?','{player}. {ARole} of some description. {base} to start.',
'Lot {n}: {player}. {base}. Paddles, please. Any paddle.'],
bid:['{price} with the {team}.','{team}, {price}. Thank you.','I\'ve got {price}. The {team} at the front.'],
war:['{price}, {team}. Back to you, {other}.','The {team} aren\'t letting this go. {price}.','{price}. The {team} have stood up. Sit down, please.'],
'new':['A new paddle. The {team}, {price}.','And the {team} wake up. {price}.','From nowhere, the {team}. {price}. The {other} look round.'],
out:['The {team} are out. The paddle is down. The owner is not happy.','The {team} put the paddle down.',
'The {team} are out. They were never really in.'],
outNerd:['The {team} shake their heads. The spreadsheet said no.','The {team} stop. Exactly at their number. To the dollar.'],
outPurse:['The {team} have checked the purse. The purse said no.','The {team} are out. Their accountant has his hand on the paddle.'],
going:['Going once.','Going twice.','Last chance at {price}.'],
sold:['SOLD. {player} to the {team}, {price}.','SOLD, {price}, to the {team} at the front.',
'SOLD to the {team} for {price}. {He} looks pleased. {He} looks like that anyway.'],
big:['{price}. For {aRole}. The room has gone very quiet.','{price}. The {team} owner is applauding himself.'],
unsold:['No bids. {player} goes back in the box.','UNSOLD. {He} takes it well. {He} takes the long way out.','Nothing for {player}. Gordon moves on to the next lot quickly.'],
round:['The accelerated round. {lots} back. Same players, less patience.','The accelerated round. {lots}. Quick bids, please.'],
roundNone:['The accelerated round. Not one paddle goes up.','No accelerated round. The room breaks for lunch.'],
done:['That concludes the auction. The coffee has gone cold.','That\'s the auction. The paddles go back in the drawer.']
}
};


FEED.auction_big=[['harold','{price} for {player}? I wouldn\'t pay that for a house with a pitch in the garden.'],
['goblin','{player}: {price}. Price per career run: substantial. Price per wicket: concerning.'],
['pies','{price} for {player}. That\'s a lot of pies. I\'ve done the maths.'],
['doom','{team} spend {price} on {player}. It\'s over for their accountant.']];
FEED.auction_steal=[['hype','{player} for {price}?? STEAL. Robbery. Daylight robbery. The {team} should be arrested.'],
['cordon','The {team} get {player} for {price}. Best business of the day. Quietly done.']];
FEED.auction_unsold=[['larry','{player} unsold. Saw it coming.'],
['dev','nobody wanted {player} lol'],
['oldpro','{player} unsold at {base}. In my day we played for a sandwich and the bus fare.']];
FEED.auction_mine=[['carol','The {team} bought {player} for {price}! I\'ve already ordered the shirt.'],
['harold','{coach} paid {price} for {player}. Bold. I wouldn\'t have.'],
['goblin','{team} auction haul: {n} players. Spending efficiency: TBC.']];
NEWS.auction=['Auction day: {n} players sold for {price} in total. The most expensive: {player} to the {team}.'];
NEWS.auction_mine=['Your auction: {n} signed for {price}. {player} was the big one. The board has asked for a receipt.'];
NEWS.auction_ours=['{player} goes to the {team} for {price}. {He} stays ours for the domestic season. {He} has bought a car.',
'The {team} pay {price} for {player}. {He} is still ours until the franchise league. {He} is already wearing their cap.'];




var TAC={
plans:{
stock:{name:'AS HE LIKES',line:'The bowler bowls his own game. The captain watches it happen.'},
custom:{name:'YOUR PLAN',line:'Your plan. Your name on it.'},
new_ball_swing:{name:'NEW-BALL SWING',line:'Full, outside off, two slips and a gully. Let the ball do the talking.',when:'Best in the first six overs, or at a batter the scouts say plays the moving ball badly.'},
short_ball_trap:{name:'SHORT-BALL TRAP',line:'Bouncers at the body, two men back on the leg side. The hook is the bait.',when:'Best at a new batter, or at one the scouts say does not like it short.'},
spin_squeeze:{name:'SPIN SQUEEZE',line:'A good length on the stumps, the ring saving one. Dots, then a mistake.',when:'Best for a spinner in the middle overs, or at a batter who struggles against spin.'},
containment:{name:'CONTAINMENT',line:'The channel outside off, a defensive field. Make him reach for it.',when:'Best defending a small total, or once a batter is set.'},
death_yorkers:{name:'DEATH YORKERS',line:'Toes, a slower ball, the odd bouncer. Long-on and long-off back.',when:'Best in the last overs. Nowhere else.'},
tail_attack:{name:'TAIL ATTACK',line:'Straight, full, short, quick. Close catchers. The tail has a bus to catch.',when:'Best at the tail. Wasted on a proper batter.'}
},
ints:{
new_batter:['{batter} comes in. The assistant has a sheet on {batter.him}. It\'s thin.','New batter: {batter}. {batter.He}\'s taking guard.'],
fifty:['{batter} has fifty. The assistant suggests a change. The assistant always suggests a change.'],
hundred:['{batter} has a hundred. Time to try something new.'],
tiring:['{bowler} is tiring. {bowler.His} pace has dropped.','{bowler} is blowing. {bowler.He} asked for the sweater back on the way out.'],
new_ball:['The new ball is due. The old one\'s gone soft.'],
partnership:['That partnership is worth {runs}. The assistant wants to talk about it.'],
phase:['The fielding restrictions change.'],
weather:['Rain. The covers are on. The assistant is re-reading their notes.'],
close_call:['Close. {batter} survives. The assistant has gone pale.']
},
suggest:{
new_batter:['plan','Test {batter.him}: the short-ball trap, or a squeeze, before {batter.he} settles.'],
fifty:['plan','Change something: the plan, the bowler, the field.'],
hundred:['plan','Change something. Anything. Try the other end.'],
tiring:['bowler','Rest {bowler.him}: {bowler.he} misses {bowler.his} lengths from here.'],
new_ball:['plan','Take it: new-ball swing, two slips.'],
partnership:['plan','Break it: an attacking plan for an over or two.'],
phase:['field','Check the field: the men can go back now.'],
weather:['plan','After the rain: the ball may swing. New-ball swing?'],
close_call:['plan','Stay with it: the plan is working, the catch was not.']
},

suggestBat:{
new_batter:['agg','Let {batter.him} settle: DEFENSIVE for a few overs.'],
fifty:['agg','{batter.He} is in. Let {batter.him} go: AGGRESSIVE.'],
hundred:['agg','Keep {batter.him} going. {batter.He} has stopped hearing the crowd.'],
tiring:['agg','Their bowler is tiring. Go after {bowler.him}.'],
new_ball:['agg','Their new ball. See it off, then cash in.'],
partnership:['agg','Keep it going. No heroics, no run-outs.'],
phase:['agg','The field has changed. So can we.'],
weather:['agg','After the rain: the ball will do a bit. Play late.'],
close_call:['agg','{batter.He} got away with one. Tell {batter.him} to calm down.']
},

analysis:{
execGood:['{plan} landed {n}% of the time. The coaches will put that on a slide.','{n}% of the {plan} balls went where they were meant to. Execution.'],
execMixed:['{plan} landed {n}% of the time. Half a plan is still a plan.'],
execPoor:['{plan} landed {n}% of the time. The plan was fine. The bowling had other ideas.'],
battleWon:['{player} never got going against {plan}. The analyst is very pleased with himself.','{plan} did for {player}. {He}\'ll be watching the footage.'],
battleLost:['{player} took {runs} off us. Nothing we tried worked. We tried quite a lot.','{player}: {runs}. The plan for {him} needs a plan.'],
tired:['{bowler} bowled {overs} overs on tired legs. {bowler.He}\'ll tell you {bowler.he} was fine.'],
turnWkt:['Over {over}: {bowler} took {wkts} for {runs}. That was the match.'],
turnWktThem:['Over {over}: {wkts} down for {runs}. That was where it went, right there.'],
turnRuns:['Over {over}: {runs} off {bowler}. The over that got away.'],
turnRunsUs:['Over {over}: {runs} off {bowler}. The over that got away from us.']
},
report:{
wicket:['{bowler}: {wkts} for {runs} in the over.','A wicket in the over, for {runs}.'],
expensive:['{runs} off the over. The plan was {plan}.','Expensive: {runs}. That over will not make the highlights.'],
tight:['{runs} off it. Tight. The batters had a quiet word with each other.','Just {runs}. The pressure is building, or so the assistant says.'],
steady:['{runs} off the over. Steady.'],
exec_good:['{hit} of {of} where {bowler.he} wanted them. Execution, as the coaches say.'],
exec_mixed:['{hit} of {of} landed where {bowler.he} aimed. The rest went where they went.'],
exec_poor:['{hit} of {of} on the spot. The plan was fine. The bowling was the problem.'],
exec_none:['']
},
notes:{
short_no_catchers:'Short, with no one back on the leg side. The hook will go for four.',
full_no_slips:'Pitched up for the edge, with no slips to catch it.',
contain_attacking:'A containing plan with an attacking field. Pick one.',
spin_pace:'A spinner bowling a quick\'s plan.'
},

scout:{
short:['struggles against the short ball','hurried by the short ball','copes with the short ball','good against the short ball','loves the short ball'],
front:['vulnerable to the full ball','loose off the front foot','sound off the front foot','strong off the front foot','immovable off the front foot'],
swing:['lost against the moving ball','troubled by swing','plays the moving ball','plays the swing late and well','reads swing from the hand'],
spin:['struggles against spin','uneasy against spin','plays spin','good against spin','uses {his} feet against spin'],
off:['plays at everything outside off','flirts outside off','leaves well enough','patient outside off','leaves outside off all day'],
conf:['out of nick','scratchy','settled','in good touch','seeing it like a football']
},
fatigue:['Fresh','Fine','Blowing','Tired','Out on {his} feet']
};



var DYN={
focus:{technique:'BATTING TECHNIQUE',power:'POWER',pace:'PLAYING PACE',spin:'PLAYING SPIN',temperament:'TEMPERAMENT',
accuracy:'ACCURACY',fitness:'PACE & FITNESS',movement:'MOVEMENT',variations:'VARIATIONS',fielding:'FIELDING'},
intensity:{light:'LIGHT',normal:'NORMAL',hard:'HARD'},
fac:{academy:'ACADEMY',training:'TRAINING GROUND',scouting:'SCOUTING NETWORK'},
facLine:{
academy:['A portable cabin and a bowling machine called Derek.','Six nets, a gym and a canteen that does a decent toasted sandwich.','Eight nets and a video room. The video room has a sofa.',
'An indoor school with a ball-tracking screen.','The best academy in the country. Other boards send people to look at it.'],
training:['One coach, one bucket of balls.','Proper nets and a fitness coach who shouts.','A turf square for practice and a bowling analyst.','Two squares, a strength room and a sports scientist.','Everything, cold plunge pool included.'],
scouting:['A part-time scout who watches the schools at weekends.','Two scouts and a car with a working heater.','A scout in every region, filing reports.','A network across the country and a database.','Every school and club in the country, covered.']
},
role:{coach:'HEAD COACH',scout:'SCOUT',analyst:'ANALYST'},
staffBio:{
former:['A former {team} player. He has opinions about the nets.','Played for {team} for years. Still bowls in the nets. Still too fast.','Ex-{team}. The boys have heard of him. Their dads definitely have.'],
coach:['Coached schools for twenty years and still carries the whistle.','Came from the fitness side. Everything is a lunge.','Quiet. Writes everything down in a small book.'],
scout:['Drives a lot. Knows every school ground in the country.','Has never been wrong about a leg-spinner. He will tell you.','Watches the bowler\'s feet, then the bowler\'s dad.'],
analyst:['Has a laptop and three screens. Shows you all three at once.','Speaks in percentages.','Played a bit. Now watches for a living.']
},



staffInitials:'ABCDEFGHJKLMNPRSTW',
staffSurnames:['Fennimore','Thistlewood','Marrowby','Pendlebury','Crumpton','Bramblecombe','Goodbody','Ormsby','Puddifoot','Scrivener','Tolley',
'Vowles','Quarrie','Ashwell','Clatworthy','Dewhurst','Elphick','Gedge','Hobbleford','Inchbald','Kettlewell','Mapplebeck','Nettleship',
'Oddie','Pargeter','Quilliam','Rumbelow','Sowerby','Tumbleston','Varley','Wigglesworth','Applegarth','Bunce','Cheesewright','Dobbin',
'Lightowler','Mothersole','Ramsbottom','Shufflebotham','Twentyman','Uttley','Pettifer','Bagshaw','Clutterbuck','Drinkwater','Gotobed',
'Honeybourne','Lovibond','Muddiman','Noakes','Pigeon','Rattray','Tidmarsh','Wagstaff','Witherspoon','Yeoman'],





staffRenamed:{Hogsflesh:'Honeybourne',Cobbledick:'Clatworthy'},

scoutPot:[[0,'a squad player, if things go well'],[52,'a solid provincial cricketer'],[60,'a franchise player in the making'],[67,'an international, if {he} keeps at it'],
[74,'the real thing'],[82,'a once-in-a-generation talent']],
scoutNow:[[0,'club standard'],[40,'a province\'s fringe'],[50,'a province regular'],[58,'franchise class'],[66,'international class'],[74,'world class']],
conf:{GUESSWORK:'GUESSWORK',FAIR:'FAIR',HIGH:'HIGH',KNOWN:'KNOWN'},
scoutLine:{
GUESSWORK:['Saw {him} once, from the car. {He} looked tall.','The report says "promising". It also says "hard to tell".','Two balls in a school game. One of them was very good.'],
FAIR:['Seen {him} a few times. Something there.','Good hands, decent feet, a worry about the head.','{He} does the hard things well and the easy things badly. That can be taught.'],
HIGH:['We know what {he} is now. The question is how far.','The coaches agree, which never happens.','Every report says the same thing.'],
KNOWN:['We know {him} better than {his} mum does.','No surprises left. Only cricket.','{He} is exactly what {he} looks like.']
},
ethic:[[0,'Needs reminding where the nets are.'],[0.35,'Does the work.'],[0.7,'First at nets, last to leave.']],
verdict:{flying:'FLYING',steady:'STEADY',stalled:'STALLED',declining:'DECLINING'},
dev:{
flying:['{player} has come on a yard. The {focus} work is showing.','{player} looks a different cricketer. The coaches are pretending they expected it.','A big year for {player}. {He}\'s started asking for the new ball.'],
steady:['{player} is getting there: a little better at {focus}, which is the point.','Steady from {player}. No fireworks. No fires either.','{player} has done the work. It shows a little.'],
stalled:['{player} hasn\'t moved on. The coaches have a theory.','A flat year for {player}. Same player, a year older.','{player} is stuck. Maybe a change of focus.'],
declining:['{player} has gone backwards this year.','The legs are going for {player}. The stories are getting longer.','{player} isn\'t what {he} was, and {he} knows it.']
},
ready:'{player} is ready for the first team. The coaches say so.',
agedOut:['{player} leaves the academy. {He}\'ll play somewhere else.','{player} has aged out of the academy.'],


graduated:['{player} has finished at the academy. {He} stays in the squad.','{player} is too old for the academy now. {He} carries on in the squad.'],
promoted:['{player} ({age}) moves up from the academy to the {team} squad. {He} has been given a squad number. It is 47.','{player} is promoted to the first team. {His} academy locker goes to a 15-year-old who is already taller.'],

recruit:['{player} ({age}) joins the {team} academy. {His} mum drove {him}. She stayed for lunch.','Academy signing: {player}, {age}. The scouts say "raw". They also say "tall".',
'{player} ({age}) signs for the {team} academy. {He} has been given a locker and a list of rules.',
'New in the {team} academy: {player}, {age}. {He} was at the nets before the coaches.',
'{player}, {age}, joins the {team} academy. The scouts saw {him} in a school final.'],
letGo:['{player} leaves the academy. {He} promised to come back and visit.','The academy lets {player} go. {He} took it well. {He} even said thank you.'],
debut:['ACADEMY DEBUT: {player} ({age}) plays for {team}. The academy staff were all there.','{player}, one of ours, debuts for {team}. {He} was nervous.'],
cap:['{player}, from the {team} academy, is capped by {nation}. The academy has put a picture up.','From the {team} academy to {nation}: {player} plays {his} first international.'],
called:['{player} has been called up by {nation}. {He} came through our academy.'],
bloomer:'{player} has grown three inches and found a yard of pace. The scouts are revising their reports.',
second:{
bat:['Second XI: {player} ({age}) {runs} against {opp}. {His} mum was there. She brought a flask.','Second XI: {player} made {runs} off {balls} balls against {opp}.'],
bowl:['Second XI: {player} ({age}) took {wkts} against {opp}. Their batters are being consoled.','Second XI: {wkts} for {player} against {opp}.'],
won:'Second XI: beat {opp}.',lost:'Second XI: lost to {opp}.',drawn:'Second XI: drew with {opp}.'
},


train:{
auto:'COACHES\' PICK',
tracks:{bat:'BATTING',bowl:'BOWLING',field:'FIELDING',fit:'FITNESS'},
keys:{timing:'TIMING',power:'POWER',placement:'PLACEMENT',vsPace:'PLAYING PACE',vsSpin:'PLAYING SPIN',temperament:'NERVE',
accuracy:'ACCURACY',pace:'PACE',movement:'MOVEMENT',variation:'VARIATION',stamina:'STAMINA',catching:'CATCHING'},
news:'TRAINING: {list}.',
note:'The coaches pick for everyone: each man works on his weakest skill. Pick BATTING, BOWLING, FIELDING or FITNESS for a man and he works on his weakest skill there instead.',
when:'He grows a little after every match. When a skill goes up a point, the inbox says so.',
sheet:'What {he} works on. The coaches pick {his} weakest skill; the other four are yours to choose.',
ground:'The training ground sets how fast they all grow. An upgrade is paid from the fund and ready next season.',
coach:'The better the coach, the faster they grow.'
},
upgrade:'{team} upgrade their {fac} to level {level}. The chairman cut a ribbon. It took two goes.',
hired:'{team} appoint {name} as {role}. {bio}',
staffFresh:'A coach from the schools circuit. Keen. Has a laminated plan.',
noFund:'The fund won\'t stretch to that.'
};


var JOBS={
sacked:['{team} have sacked {coach}. The statement thanks him for his service and for returning the car.','{coach} is out at {team}. The board met for nine minutes.',

'{team} have let {coach} go after a bad run. The name is already off the office door.',
'{coach} has been sacked by {team}. The players found out from the news.',
'{team} part ways with {coach}. The chairman says the club "needs a new direction".',
'{coach} is no longer in charge of {team}. The training cones have been handed to the assistant.'],
retired:['{coach} retires as coach of {team}. He will spend more time in his garden. The garden has been warned.','{coach} steps down at {team} after a long career. There will be a dinner. There will be speeches.',
'{coach} retires from coaching. The {team} players have signed a framed team photo as a goodbye.',
'{coach} calls it a day at {team}. The new coach has been promised advice, wanted or not.'],

poached:['{team} lose {coach} to a bigger job. He left a note. It said "sorry" and "the keys are under the mat".',
'{coach} leaves {team} for a bigger job. The players heard about it on the radio.',
'{team} have lost {coach} to a richer club. The board is not happy about the timing.',
'{coach} has taken a bigger job and leaves {team} straight away.',
'{team} could not match a bigger offer. {coach} has gone.',
'{coach} is off to a bigger job. {team} are looking for a new coach.'],
resigned:['{coach} resigns as coach of {team}. {boss.He} says {boss.he} wants a new challenge. The board says it understands. It\'s already interviewing.'],
notShortlisted:['{team} have not shortlisted you. The letter was polite. It was also a form letter.','No interview at {team}. They want "someone with more experience at this level".'],
rejected:['{team} went another way. The other way had a beard.','{team} thank you for your time. They have appointed someone with a forty-page plan.','{team} have chosen another candidate. He brought biscuits.'],
offer:'{team} would like you to be their coach. Sign here, and here.',
granted:['{team} agree. The chairman sighed, but he agreed.','Done. {team} have moved. It took three meetings, but they moved.'],
refused:['{team} won\'t budge on that. The chairman crossed his arms.','That\'s as far as {team} go. They said it nicely.'],
withdrawn:['{team} have withdrawn the offer. They felt you were "a lot".','The offer from {team} is off. They have stopped answering your emails.']
};


var INTERVIEW={
questions:[
{q:'Where do you see yourself in five years?',a:[{t:'Here.',impress:0.5},{t:'In your job.',impress: -0.4},{t:'In the nets.',impress:0.1}]},
{q:'How would you describe your style?',a:[{t:'Attacking. Relentless. Lunch at one.',impress:0.3},{t:'Patient.',impress:0.2},{t:'I would rather show you.',impress:0.5,rep:true}]},
{q:'The academy: a priority or a luxury?',a:[{t:'A priority. The future is fifteen years old.',impress:0.5,promise:'academy'},{t:'A luxury. We win now.',impress:0.2,promise:'title'},{t:'Both, depending on the budget.',impress:0}]},
{q:'What will you win in your first season?',a:[{t:'The league.',impress:0.6,promise:'title'},{t:'Respect.',impress:0},{t:'Nothing yet. Then everything.',impress:0.3}]},
{q:'What is your view of the twenty-over game?',a:[{t:'Six an over is a crisis.',impress: -0.2},{t:'It pays for everything else.',impress:0.3},{t:'I\'ve watched some.',impress: -0.3}]},
{q:'How do you handle a dressing room?',a:[{t:'Firmly.',impress:0.2},{t:'With biscuits.',impress:0.4},{t:'From a distance.',impress: -0.3}]},
{q:'We have no money. How does that make you feel?',a:[{t:'Delighted. It\'s character-building.',impress:0.4,promise:'finance'},{t:'Concerned.',impress:0},{t:'You have some. I\'ve seen the new stand.',impress: -0.2}]},
{q:'Why should we choose you?',a:[{t:'Because I\'m here.',impress:0},{t:'My record speaks for itself.',impress:0.6,rep:true},{t:'The other candidate has a beard.',impress:0.2}]},
{q:'What do you know about {team}?',a:[{t:'Everything.',impress:0.3},{t:'The tea is good.',impress:0.1},{t:'I read about it on the way here.',impress: -0.2}]},
{q:'Would you take a call from another job?',a:[{t:'Never.',impress:0.4},{t:'Only from my mother.',impress:0.2},{t:'Depends who is calling.',impress: -0.5}]}
]
};

var LEGACY={
matches:['{coach}\'s {n}th match as a coach. {boss.He}\'s been given a cake shaped like a scorebook.','Match number {n} for {coach}. {boss.He} still sits in the same seat. It still wobbles.'],
wins:['{n} wins for {coach}. The kit man has kept count on the dressing-room door. The door is running out.','Win number {n}. {coach} celebrated with a biscuit. A chocolate one.'],
sideMatches:['{n} matches in charge of {team} for {coach}.',
'{coach} reaches {n} matches in charge of {team}. The kit man has kept every team sheet.',
'{coach} has now been in charge of {team} for {n} matches. The players have stopped calling {boss.him} "the new coach".'],
hof:['{coach} is inducted into the Manager Hall of Fame ({why}). The plaque spells {boss.his} name right.'],
hofCrit:{trophies:'TROPHIES',internationals:'ACADEMY INTERNATIONALS',worldcup:'A WORLD CUP',longevity:'SEASONS AT THE TOP',oneclub:'ONE CLUB',climb:'THE CLIMB'},
hofWhy:{trophies:'the trophies',internationals:'the academy\'s internationals',worldcup:'a World Cup',longevity:'the long years at the top',
oneclub:'ten seasons with one side',climb:'the promotions'},

stand:['{team} name a stand after {coach}: {stand}.','The board of {team} has named {stand}. There was a ribbon. {coach} cut it.'],
people:['{coach} has turned the big clubs down twice now. The fans call {boss.him} THE PEOPLE\'S COACH. {boss.He}\'s asked them not to. They\'ve printed it on a flag.'],
rebuild:['THE REBUILD: {coach} took {team} from the bottom to Division 1. The van has been washed.']
};


var PROG={
news:{
promoted:['{team} are promoted to Division 1. The sign at the gate has been repainted.',
'Promotion for {team}. Division 1 next season.'],
relegated:['{team} are relegated to Division 2. The board has gone very quiet.',
'Relegation for {team}. Division 2 next season.'],

promotedFc:['{team} are promoted to Division 1 of the four-day Championship. The whites have been washed.',
'Four-day promotion for {team}. The heavy roller has been polished for the occasion.'],
relegatedFc:['{team} go down to Division 2 of the four-day Championship. The board has already ordered cheaper biscuits.',
'Four-day relegation for {team}. It\'s back to Division 2.'],

fans:{
'WARMING':['The {team} fans are warming to you. A man by the sightscreen nodded at you.'],
'BEHIND YOU':['The {team} fans are behind you. There\'s a banner with your name on it.'],
'DEVOTED':['The {team} fans are devoted. The pie stall has named a pie after you.'],
'THEY SING YOUR NAME':['The {team} fans sing your name now. It doesn\'t rhyme with much. They\'ve managed.']
}
},

up:{stamp:'PROMOTED',fmt:'THE T20',line:'{team} go up to Division 1 of the T20. The players are out on the balcony.',
sub:'More money from next season: a bigger sponsor and a bigger fund. Bigger sides, too.'},
down:{stamp:'RELEGATED',fmt:'THE T20',line:'{team} go down to Division 2 of the T20. The dressing room is quiet.',
sub:'Less money next season. The top of the table comes straight back up.'},

upFc:{stamp:'PROMOTED',fmt:'THE FOUR-DAY GAME',line:'{team} go up to Division 1 of the four-day Championship.',
sub:'More money from next season, and four days at a time against the best.'},
downFc:{stamp:'RELEGATED',fmt:'THE FOUR-DAY GAME',line:'{team} go down to Division 2 of the four-day Championship. The heavy roller has gone back in its shed.',
sub:'Less money next season. Win the four-day table and it comes straight back.'},


phone:{kicker:'THE PHONE RINGS',calling:'CALLING\u2026',answer:'ANSWER'},
call:{
kicker:'THE PHONE RINGS',offer:'THE OFFER',offerKick:'A BIGGER CLUB CALLED',
ring:['It\'s {big} on the phone.','{big} on the line. They say it\'s about the future.',
'{big}. Their chairman is holding. He has been holding for some time.'],
letter:['{big} want you. You\'ve made a name.','{big} have rung. They want you. They rang twice, to be sure.'],
quote:['Their chairman: "We pay more. A lot more."','Their chairman: "We have a bigger ground and a bigger budget. Think about it."'],
why:{promotion:'AFTER THE PROMOTION',title:'AFTER THE TITLE',final:'AFTER THE FINAL'},
people:'YOUR PEOPLE',follow:'WHO WOULD COME WITH YOU',none:'They\'d all rather stay put.',
accept:'ACCEPT',stay:'STAY WITH YOUR PEOPLE',
stayed:['You turned down {big}. You stayed with {team}. The chairman shook your hand for a long time.','You said no to {big}. {team} have given you a longer contract and a parking space with a roof.'],
followed:['{player} follows you to {team}. {He} brought {his} own kit bag.','{player} has asked to come with you to {team}. {He}\'s already packed.'],
stayLine:'The board adds a quarter to the fund and two seasons to your contract. The fans go up a step.',
acceptLine:'The richer job. Your old side keeps your plan, your records and your stand. The fans will get over it. Some of them.'
},



along:{kick:'ALONGSIDE {team}',instead:'INSTEAD OF {team}',
signed:'The {job} job is yours, alongside {team}. Another tracksuit is in the post.'},

stand:{kicker:'A STAND IN YOUR NAME',line:'{team} have named a stand after you. It\'s yours, for good.'},

story:{
up:'Promoted to Division 1 of the T20.',down:'Relegated to Division 2 of the T20.',won:'Won the {comp}.',debut:'{player} made {his} debut from the academy.',
upFc:'Promoted to Division 1 of the four-day Championship.',downFc:'Relegated to Division 2 of the four-day Championship.',
nextSplit:'Next season: {team} in Division {div} of the T20 and Division {fc} of the four-day game.',
fans:'The fans: {word}.',
verdict:{keep:'The board kept you on, quietly.',extend:'The board gave you a longer contract. It said "continuity", twice.',
warning:'The board would like to see results. It said so slowly.',sacked:'The board let you go. The parking space went with you.'},
next:'Next season: more of the same, only better.',nextDiv:'Next season: {team} in Division {div}.',nextMarket:'Next season: the job market.'
},

trial:{
kicker:'THE FREE SEASON',title:'SEASON {n} COMPLETE',

ask:'To carry on with {team}, watch {need} adverts to unlock the next season, or buy the Manager Career once for every season with no adverts. This career carries on where it is.',
buy:'CONTINUE YOUR CLUB',later:'NOT NOW',
note:'Your free season ends here. NEXT SEASON asks for {need} adverts or the one-time Manager Career, and this career carries on where it is.',
noteNext:'NEXT SEASON asks for {need} adverts or the one-time Manager Career, and this career carries on where it is.'
},

inj:{
kinds:{niggle:'a niggle',ankle:'a twisted ankle',finger:'a split finger',hamstring:'a tight hamstring',side:'a side strain',back:'a sore back'},

news:['{player} is out for {n} {matches}: {kind}.','{player} has {kind}. Out for {n} {matches}. {He} says {he}\'s fine.',
'{player} is out for {n} {matches} with {kind}. {He} is not happy about it.',
'Injury news: {player} has {kind} and misses {n} {matches}. The physio has a plan.',
'{player} has {kind}. {He} will miss {n} {matches}. {He} has offered to throw balls in the nets instead.'],
newsBat:['{player} has {kind}: {he} can bat, not bowl, for {n} {matches}. {He} has been told to stop trying the run-up.',
'{player} has {kind}. {He} can bat but must not bowl for {n} {matches}. {He} has already asked to bowl twice.',
'{player} can bat, not bowl, for {n} {matches}: {kind}. The physio has hidden the ball.',
'{player} has {kind}, so no bowling for {n} {matches}. {He} can still bat.'],
fit:['{player} is fit again. {He} has been told to stop doing whatever it was.','{player} is back. The physio has signed {him} off and gone for a lie-down.',
'{player} is fit again. {He} was in the nets at six this morning.',
'{player} has been cleared by the physio. {He} celebrated with a careful jog.',
'{player} is back in training. The physio is watching from a distance, just in case.',
'{player} is fit again. {He} says {he} was fine all along.',
'{player} has passed a fitness test. {He} touched {his} toes for the physio, twice.'],
worse:['{player} played through {kind}. It got worse: {n} {matches} now. The physio has stopped smiling at {him}.',
'{player} played on with {kind} and made it worse. Out for {n} {matches} now.'],
replaced:'{sub} comes into the XI.',back:'{He} is back in the XI.',
warn:'{player} is injured ({kind}, {n} more {matches}). Picked, {he} plays through it, below {his} best, and it may get worse.',
warnBat:'{player} can bat but not bowl ({kind}, {n} more {matches}). Picked, {he} will not bowl.',
chip:'INJURED',chipBat:'BAT ONLY',out:'OUT INJURED'
},

mor:{
words:{DELIGHTED:'DELIGHTED',HAPPY:'HAPPY',CONTENT:'CONTENT',UNSETTLED:'UNSETTLED',UNHAPPY:'UNHAPPY'},
ask:['{player} has asked to see you. {n} {matches} out of the side, and {he} would like to play, or to leave. {He} has brought a folder.',
'{player} knocked on your door. {n} {matches} on the bench, and {he} has questions. {He} has written them down. There are a lot.',
'{player} wants to talk about {his} place. {n} {matches} out of the side is too many, {he} says.',
'{player} is waiting outside your office. {n} {matches} without a game. {He} wants to play, or to go.',
'{player} has asked for a meeting. {He} has sat out {n} {matches} and has been practising what to say.'],
kicker:'WANTS TO TALK',out:'WANTS TO TALK',
askLine:'Left out {n} {matches} running. {He} would like to play, or to leave.',
talk:'TALK TO {HIM}',promise:'PROMISE GAMES',letGo:'LET {HIM} GO',
talkNote:'Once a season. It lifts {him}; it changes nothing else.',
promiseNote:'PROMISE: {need} of the next {of} matches. Break it and {he} goes at the season\'s end.',
goNote:'LET {HIM} GO: another side now, half {his} fee ({fee}) to the fund.',
ignoreNote:'Leave it, and {he} goes at the season\'s end for nothing.',
talked:['You talked. {He} listened. {He} nodded twice, which the physio says is a good sign.',
'You talked for twenty minutes. {He} said "fair enough" once, and seemed to mean it.'],
promisedNews:['You promised {player} games: {need} of the next {of}. {He} wrote it down.'],
kept:['{player} got {his} games, as promised. {He} has stopped bringing the folder.'],
broken:['{player} says you promised {him} games. You did. {He} will go at the season\'s end.'],
gone:['{player} has gone to {to}. Half {his} fee, {fee}, goes into the fund. {He} left a short thank-you note.'],
left:['{player} has left for {to}. Nobody gave {him} an answer, so {he} gave {himself} one.',
'{player} has gone to {to}. {He} didn\'t say goodbye, but {he} returned the kit, washed.'],
warnPromise:'You promised {player} games: {got} of {need} so far, {left} {matches} to go.',
card:'MOOD',homeLine:'HOMEGROWN: STEADIER',promiseLine:'PROMISED GAMES · {got} OF {need} · {left} TO GO',
room:'THE DRESSING ROOM',none:'All quiet. No one has asked to see you.',
err:{talked:'You\'ve already talked this season.',min:'The squad cannot go below thirteen.',world:'Couldn\'t complete that.',ask:'{He}\'s gone quiet. Whatever it was, it\'s passed.'}
},

bail:{
kicker:'THE PHONE RINGS',offer:'THE OFFER',
ring:['It\'s {team}. No one else is ringing.','{team} on the line. They sound worse than you do.','The phone. It\'s {team}. They\'ve heard.'],
letter:['"We heard. We\'re worse. Interested?"','"We saw the news. We\'re in a worse state than that. Come and help."'],
sub:'A small salary, a small fund and a van. A board with nothing left to lose: it will not sack you this season unless it falls apart.',
take:'TAKE THE JOB',market:'THE MARKET'
}
};









var DERBY={
dom:{
NAM:[['khomas','erongo','THE COAST ROAD DERBY'],['oshana','kunene','THE NORTHERN DERBY'],['otjozondjupa','hardap','THE MAIN ROAD DERBY'],
['kavango','zambezi','THE RIVER DERBY'],['karas','omaheke','THE KALAHARI DERBY']],
RSA:[['gauteng','northwest','THE HIGHVELD DERBY'],['westerncape','easterncape','THE CAPE DERBY'],['kwazulunatal','freestate','THE DRAKENSBERG DERBY'],
['boland','northerncape','THE WEST COAST DERBY'],['limpopo','mpumalanga','THE LOWVELD DERBY'],['border','easterns','THE EAST DERBY']],
ENG:[['yorkshire','lancashire','THE PENNINES DERBY'],['kent','essex','THE ESTUARY DERBY'],['surrey','somerset','THE STONEHENGE DERBY'],
['derbyshire','leicestershire','THE EAST MIDLANDS DERBY'],['glamorgan','worcestershire','THE SEVERN DERBY'],['durham','sussex','THE LONG WAY ROUND']],
IND:[['karnataka','tamilnadu','THE SOUTHERN DERBY'],['delhi','punjab','THE NORTHERN DERBY'],['mumbai','bengal','THE OLD PORTS DERBY'],
['saurashtra','baroda','THE GUJARAT DERBY'],['vidarbha','hyderabad','THE DECCAN DERBY'],['kerala','assam','THE LONG TRAIN DERBY']],
AUS:[['newsouthwales','queensland','THE STATE LINE DERBY'],['victoria','tasmania','THE BASS STRAIT DERBY'],['westernaustralia','southaustralia','THE NULLARBOR DERBY'],
['northqueensland','goldcoast','THE QUEENSLAND DERBY'],['huntervalley','riverina','THE COUNTRY DERBY'],['canberra','northernterritory','THE TERRITORIES DERBY']],
NZL:[['auckland','northerndistricts','THE BOMBAY HILLS DERBY'],['canterbury','otago','THE SOUTHERN DERBY'],['wellington','centraldistricts','THE CAPITAL DERBY'],
['hawkesbay','bayofplenty','THE EAST COAST DERBY'],['taranaki','manawatu','THE COAST ROAD DERBY'],['southland','nelson','THE SOUTH ISLAND DERBY']],
PAK:[['sindh','karachi','THE SINDH DERBY'],['punjab','islamabad','THE GT ROAD DERBY'],['khyber','balochistan','THE WESTERN DERBY'],
['sialkot','gujranwala','THE NEIGHBOURS DERBY'],['peshawar','rawalpindi','THE MOTORWAY DERBY'],['faisalabad','multan','THE COTTON DERBY']],
SRI:[['colombo','galle','THE COAST ROAD DERBY'],['kandy','kurunegala','THE HILL ROAD DERBY'],['jaffna','dambulla','THE NORTH ROAD DERBY'],
['matara','ratnapura','THE SOUTHERN DERBY'],['batticaloa','trincomalee','THE EAST COAST DERBY'],['anuradhapura','badulla','THE LONG BUS DERBY']],
WIN:[['trinidad','guyana','THE GULF DERBY'],['jamaica','barbados','THE LONG FLIGHT DERBY'],['leewardislands','windwardislands','THE WIND DERBY'],
['antigua','stkitts','THE LEEWARD DERBY'],['stlucia','stvincent','THE CHANNEL DERBY'],['grenada','dominica','THE FERRY DERBY']],
BAN:[['dhaka','chattogram','THE HIGHWAY DERBY'],['khulna','barishal','THE RIVER DERBY'],['rajshahi','sylhet','THE MANGO AND TEA DERBY'],
['rangpur','bogura','THE NORTHERN DERBY'],['comilla','narayanganj','THE RIVER PORT DERBY'],['mymensingh','jessore','THE BUS STATION DERBY']],
AFG:[['kabul','nangarhar','THE PASS DERBY'],['kandahar','herat','THE SOUTH-WEST DERBY'],['balkh','kunduz','THE NORTHERN DERBY'],
['ghazni','paktia','THE SOUTH-EAST DERBY'],['bamyan','laghman','THE HIGH ROAD DERBY']],
IRE:[['leinster','munster','THE PROVINCIAL DERBY'],['ulster','northwest','THE NORTHERN DERBY'],['connacht','midlands','THE WESTERN DERBY'],
['donegal','sligo','THE NORTH-WEST DERBY'],['kerry','wexford','THE SOUTHERN DERBY']],
ZIM:[['harare','mashonaland','THE CAPITAL DERBY'],['bulawayo','matabeleland','THE MATABELELAND DERBY'],['manicaland','midlands','THE EASTERN ROAD DERBY'],
['kariba','chinhoyi','THE LAKE ROAD DERBY'],['masvingo','hwange','THE LONG ROAD DERBY']],
NED:[['northholland','southholland','THE HOLLAND DERBY'],['utrecht','gelderland','THE RIVER DERBY'],['brabant','zeeland','THE SOUTHERN DERBY'],
['friesland','groningen','THE NORTHERN DERBY'],['limburg','flevoland','THE LONG DYKE DERBY']],
SCO:[['edinburgh','glasgow','THE TWO CITIES DERBY'],['aberdeen','dundee','THE EAST COAST DERBY'],['highlands','borders','THE TOP AND BOTTOM DERBY'],
['fife','perthshire','THE TAY DERBY'],['ayrshire','stirling','THE CENTRAL BELT DERBY']],
USA:[['newyork','newjersey','THE TUNNEL DERBY'],['texas','california','THE BIG STATE DERBY'],['florida','georgia','THE PEACH AND ORANGE DERBY'],
['maryland','pennsylvania','THE STATE LINE DERBY'],['illinois','washington','THE LONG FLIGHT DERBY']],
NEP:[['bagmati','gandaki','THE VALLEY AND LAKE DERBY'],['koshi','madhesh','THE FAR EAST DERBY'],['lumbini','karnali','THE FAR WEST DERBY'],
['dhankuta','ilam','THE TEA HILLS DERBY'],['chitwan','mustang','THE MOUNTAIN ROAD DERBY']],
CAN:[['ontario','quebec','THE ST LAWRENCE DERBY'],['britishcolumbia','alberta','THE ROCKIES DERBY'],['manitoba','novascotia','THE CROSS-COUNTRY DERBY'],
['saskatchewan','yukon','THE NORTH WEST DERBY'],['newbrunswick','newfoundland','THE MARITIME DERBY']],
UAE:[['dubai','abudhabi','THE HIGHWAY DERBY'],['sharjah','ajman','THE NEXT-DOOR DERBY'],['rasalkhaimah','fujairah','THE NORTH EMIRATES DERBY'],
['ummalquwain','alain','THE INLAND DERBY'],['khorfakkan','dibba','THE OTHER COAST DERBY']],
OMA:[['muscat','albatinah','THE COAST ROAD DERBY'],['addakhiliyah','aldhahirah','THE INTERIOR DERBY'],['dhofar','ashsharqiyah','THE FAR SOUTH DERBY'],
['nizwa','sur','THE OLD TOWNS DERBY'],['salalah','khasab','THE FAR ENDS DERBY']],


ITA:[['lombardy','veneto','THE TWO CITIES DERBY'],['emiliaromagna','tuscany','THE APENNINE DERBY'],['lazio','sicily','THE NIGHT FERRY DERBY'],
['liguria','campania','THE TWO PORTS DERBY'],['piedmont','sardinia','THE LONG WAY ROUND DERBY']],
PNG:[['central','morobe','THE NO ROAD DERBY'],['milnebay','madang','THE COAST DERBY'],['eastnewbritain','westernhighlands','THE MOUNTAIN AND SEA DERBY'],
['enga','easternhighlands','THE HIGHLANDS DERBY'],['manus','newireland','THE ISLANDS DERBY']]
},
clubs:[['wcc','uptn','THE OTHER SIDE OF TOWN'],['dock','cons','THE NIGHT SHIFT'],['hill','allot','THE GARDEN WALL'],['river','barn','THE OLD SCHOOL DERBY']],

franchises:[['hbb','gcg','THE TASMAN DERBY'],['cdk','rdr','THE GIVE WAY DERBY'],['rpr','app','THE AMERICAS DERBY'],
['mmn','dcl','THE BIG CITY DERBY'],['cfc','rrr','THE SOUTHERN DERBY'],['kno','hlr','THE LATE NIGHT DERBY'],['jpu','phv','THE NORTHERN DERBY'],
['ppr','gsw','THE NEWCOMERS DERBY']],


calm:['dom:PAK-balochistan|dom:PAK-khyber','dom:SRI-dambulla|dom:SRI-jaffna','nat:IND|nat:PAK','nat:AFG|nat:PAK','nat:BAN|nat:IND'],

nations:{ENG:'AUS',AUS:'ENG',IND:'PAK',PAK:'IND',NZL:'AUS',RSA:'AUS',SRI:'IND',WIN:'ENG',BAN:'IND',AFG:'PAK',IRE:'SCO',SCO:'IRE',
NED:'SCO',ZIM:'RSA',NAM:'RSA',USA:'WIN',NEP:'UAE',UAE:'NEP',CAN:'USA',OMA:'UAE',ITA:'NED',PNG:'AUS'},
classic:{'AUS|ENG':'THE CINDERS','IND|PAK':'THE BIG ONE','AUS|NZL':'ACROSS THE DITCH','AUS|RSA':'THE LONG HAUL','IND|SRI':'THE STRAIT','ENG|WIN':'THE ATLANTIC',
'BAN|IND':'THE NEIGHBOURS','AFG|PAK':'THE PASS','IRE|SCO':'THE IRISH SEA','NED|SCO':'THE NORTH SEA','RSA|ZIM':'THE LIMPOPO','NAM|RSA':'THE ORANGE RIVER',
'USA|WIN':'THE SHORT FLIGHT','CAN|USA':'THE OLDEST FIXTURE','NEP|UAE':'THE HOT TICKET','OMA|UAE':'THE GULF',
'ITA|NED':'THE EUROPE FINAL','AUS|PNG':'THE CORAL SEA'},

personas:{
mind:{name:'THE MIND-GAMER',line:'Says things to the papers. Some of them are about your players.'},
old:{name:'THE OLD-SCHOOL ONE',line:'Nets, lunch, nets. Distrusts laptops, the papers and you.'},
money:{name:'THE MONEYBAGS',line:'His chairman owns a carpet warehouse. Several. They like to spend.'},
copy:{name:'THE COPYCAT',line:'Watches what you do, then does it a week later in a different hat.'}
},


lines:{
here:['{opp} have not won in their last {n} visits here.','{opp} have come here {n} times without a win.',
'No win here for {opp} in {n} visits. Their bus driver knows the way home without a map.'],
away:['We haven\'t won in our last {n} visits to their place.','{Nw} visits to their place without a win. The away end has stopped bringing flasks.'],
streakUs:['We\'ve won the last {n}. They\'ve stopped looking us in the eye.','{Nw} derby wins in a row. The other end of town has gone quiet.'],
streakThem:['{opp} have won the last {n}. The bus home has been very quiet.','{Nw} derbies in a row to {opp}.'],
lastWon:['Last time: ours, by {m}. They haven\'t mentioned it. We have.','Last time: we won by {m}. The scoreboard was photographed.'],
lastLost:['Last time: {opp}, by {m}. They\'ve mentioned it often.','Last time: {opp} by {m}. One of their fans sent a postcard.'],
lastDrawn:['Last time: a draw. Both ends of town claimed it.'],
firstUs:['We won the first one this season, by {m}. A double is on.'],
firstThem:['{opp} won the first one this season, by {m}. It hasn\'t been forgotten.'],
level:['One each this season. This one settles it, until the next one.'],
fresh:['Your first derby. The fans have had this date circled since the fixtures came out.'],
books:['The record books: {p} played, {w} to {l}.']
},
short:{here:'{OPP}: NO WIN HERE IN {N} VISITS',away:'NO WIN AT THEIR PLACE IN {N} VISITS',streakUs:'WE HAVE WON THE LAST {N}',streakThem:'THEY HAVE WON THE LAST {N}',
lastWon:'LAST TIME: OURS, BY {M}',lastLost:'LAST TIME: THEIRS, BY {M}',lastDrawn:'LAST TIME: A DRAW',firstUs:'WE WON THE FIRST ONE THIS SEASON',
firstThem:'THEY WON THE FIRST ONE THIS SEASON',level:'ONE EACH THIS SEASON',fresh:'YOUR FIRST DERBY',books:'{P} PLAYED · {W} TO {L}'},

result:{
won:['The derby is ours. The other end of town has drawn its curtains.','Derby won. The bragging rights are ours, until the next one.',
'We won the derby. A man in the stand cried. He says it was the wind.',

'The derby is ours. The players stayed on the field for a long time afterwards.',
'Derby won. The fans are already working out how to mention it at work tomorrow.',
'We beat {opp} in the derby. The kit man has kept the stumps.'],
lost:['The derby is theirs. The dressing room is silent.','Derby lost. The bragging rights have gone across town on the bus.',
'We lost the derby. The kit man is washing the shirts very slowly.',
'Derby lost to {opp}. Some of our fans have gone home a different way to avoid theirs.',
'The derby goes to {opp}. Their fans sang all the way to the car park.',
'We lost the derby. No one in the dressing room wants to see the papers tomorrow.'],
drawn:['A derby draw. Both ends of town are claiming it.','Honours even in the derby.',
'A draw in the derby. Neither end of town knows what to say about it.',
'The derby is drawn. The arguments in the stands will go on all week.']
},
rights:{yours:'YOURS',theirs:'THEIRS',shared:'SHARED'},

press:{
mind:['"I hear {player} has not been sleeping. I hope {he} is all right. I do hope so."','"{player} is a lovely player. Lovely. A bit nervous, but lovely."',
'"I wouldn\'t want to be {coach} this week. That\'s all I\'ll say."','"They\'re a fine side on paper."'],
old:['"Derbies are won in the nets, not in the papers." He then spoke to the papers for forty minutes.','"We will turn up, play cricket and go home. In my day that was plenty."',
'"I don\'t read the papers."',


'"A derby is a cricket match. Eleven against eleven. I have told my players to calm down."',
'"I have coached in a lot of these. The side that bowls straight usually wins."',
'"Talk is cheap. We have been in the nets since seven."'],
money:['"We could buy their whole team. We have looked into it."','"Our chairman has asked me to say we have more money. We have more money."',
'"Their best player? We\'ve priced him. It\'s not a big number."',
'"We have new kit, a new bowling machine and a new team bus. Let\'s see what they have."',
'"Our chairman will be at the game. He has booked the whole front row."',
'"Money does not win matches. It helps, though. It helps a lot."'],
copy:['"We\'ll play our own game." Their game, the papers note, is ours from last month.','"We have studied them very closely. Very, very closely."',
'"Our plan is simple: do what works." It\'s our plan, the papers say.',
'"We have some new ideas for this one." The papers say the ideas look familiar.',
'"Our warm-up is our own." It is the warm-up {team} have done all season.',
'"I have a lot of respect for {coach}. I have been taking notes."']
},
pressNews:'{rival} ({opp}), before the derby: {quote}',
barb:'{player} has read it.',

answer:{
kicker:'THE PRESS',title:'ANSWER THE PRESS',sub:'Their coach has said his piece. Your turn, or not.',
quiet:{label:'SAY NOTHING',sub:'Nothing changes.',news:['Not a word. The journalists wrote it down anyway.']},
fire:{label:'FIRE BACK',sub:'The XI is a little happier. The derby counts for more with the fans and the board.',
news:['{coach} on {rival}: "We will see on the day." The dressing room has pinned it to the door.','{coach}: "He talks a lot for a man with that bowling attack." The squad has printed it.']},
praise:{label:'PRAISE THEM',sub:'It takes the heat out: the derby counts for less with the fans and the board.',
news:['{coach} on {opp}: "A fine side, very well coached."']},
said:{quiet:'YOU SAID NOTHING',fire:'YOU FIRED BACK',praise:'YOU PRAISED THEM'}
},

war:{
kicker:'A BIDDING WAR',title:'THEY WANT {HIM} TOO',
open:['{opp} want {player} too. {rival} has offered {fee}. Of course he has.','{rival} has heard. {opp} have offered {fee} for {player}. Your move.'],
won:['{player} signs for {team} after a bidding war with {opp}. {rival} says he was never that interested.'],
bluffWon:['{rival} never wanted {player}. He wanted you to pay {extra} more. You did.'],
lost:['{player} signs for {opp}. {rival} was photographed smiling, which is rare.','{player} goes to {opp}. {rival} has sent a thank-you card.'],
bluffWalk:['You walked away, and so did {rival}: he never wanted {player}. {player} is still available, and a little confused.'],
outbid:'OUTBID · {fee}',walk:'WALK AWAY',
note:'Outbid them and {he} is yours at {fee}. Walk away and {he} goes to them.',noFund:'The fund does not stretch to {fee}. Walk away, or come back with more.',
auction:['The {team} again. They have heard who you want.','{team}, {price}. Their coach is looking at you, not at the lot.']
},

poach:{
kicker:'THE RIVAL CALLED',line:'{opp} want {him}. They have offered {fee}.',
no:['{opp} asked about {player}. {He} said no. {He} said it twice, for the cameras.','{rival} rang {player}. {player} put the phone down. Then unplugged it, to be sure.'],
head:['{opp} have been in {player}\'s ear. {He} has started looking at houses near their ground.','{rival} has had a word with {player}. {player} has gone quiet at lunch.'],
go:['{opp} want {player}, and {he} wants to talk to them. {rival} has offered {fee}.','{player} would like to hear {opp} out. {rival} has offered {fee}. The car is outside.'],
sell:['{player} joins {opp} for {fee}. {He} didn\'t look back.'],
keep:['You told {opp} no. {player} stays. {He}\'s not happy about it.','{player} stays. {rival} has been told.'],
gone:['{player} has gone to {opp}. {fee} came in.'],
sellBtn:'SELL · {fee}',keepBtn:'KEEP {HIM}',
note:'Sell and {he} goes to them now, the fee into the fund. Keep {him} and {he} stays, unhappier. Leave it and {he} goes to them at the season\'s end for half.'
},
hub:'THE RIVAL CALLED'
};
OBJECTIVES.derby='Win the derby: beat {opp} more often than they beat you this season.';
FEED.derby_won=[['carol','DERBY WON. {team}. I\'ve waited all year to type that. DERBY WON.'],['pies','Derby day. Sold out of everything. Even the vegetarian one.'],
['hype','{team} own this town now.'],['reg','Derby won. The outfield was perfect for it.'],
['goblin','Derby won. Bragging rights: ours. Duration: until the next derby.'],
['terry','Derby won. Free refills on the tea all evening.'],
['larry','Beat {opp}. I stayed for every ball, and I\'d stay for every ball again.']];
FEED.derby_lost=[['doom','Lost the derby. To THEM. It\'s over.'],['harold','Losing the derby to {opp}. At some clubs that\'s a sacking offence.'],
['terry','Derby lost. I\'ve put the urn on.'],['dev','derby L lmao'],
['carol','Lost the derby. I\'m not going to work tomorrow. Well, I am, but I won\'t talk to anyone.'],
['goblin','Derby lost to {opp}. My charts are fine. I am not.'],
['nadia','Up late hoping for a derby win. Going to bed without one.']];
FEED.derby_drawn=[['goblin','A derby draw. Bragging rights: unassigned. Mood in both ends of town: furious.'],['reg','Derby drawn. Both ends of town will say they were robbed. My pitch says nothing.']];
FEED.derby_week=[['carol','Derby week! I\'ve ironed my scarf.'],['goblin','Derby week. Chance of something silly in the papers: high. Update: it\'s happened.'],
['pies','Derby week. Double order of pastry. Triple order of gravy.'],
['harold','Derby week. Lose this one and nothing else this season matters. I mean that.'],
['reg','Derby week. I\'ve cut the square twice and checked it three times.'],
['hype','Derby week. {team} v {opp}. I\'ve booked the day off work.'],
['oldpro','Derby week. In my day we didn\'t speak to them for the whole week before. Or after.']];
FEED.poach_no=[['carol','{player} told {opp} no. Of course {he} did. {He} is ours.'],['hype','LOYALTY. {player} turned down {opp}. Build the statue.']];
FEED.poach_go=[['doom','{player} has gone to {opp}. To THEM. It\'s over.'],['harold','Selling {player} to {opp}? I wouldn\'t sell them a raffle ticket.']];
FEED.war_won=[['hype','We beat {opp} to {player}. Bidding war won.'],['goblin','{player} signs after a bidding war with {opp}. Overpaid: likely. Satisfying: very.']];
FEED.war_lost=[['doom','{opp} got {player}. Of course they did. They get everything.'],['carol','{player} has gone to {opp}. I\'ve taken {his} poster down.']];
LEGACY.derbyWins=['{Nw} derby wins for {coach}. The other end of town has noticed, and minds.','Derby win number {n} for {coach}. The kit man keeps a separate tally for these.'];
LEGACY.hofCrit.derby='THE DERBY';
LEGACY.hofWhy.derby='owning the derby';


var FIN={
red:['{team} are in the red. The board has noticed, and so has the bank.','The bank says {team} are overdrawn. The board would like that to stop.'],
lines:{sponsor:'SPONSOR',gate:'GATE',prize:'PRIZE MONEY',sales:'SALES',wages:'WAGES',fees:'FEES',staff:'STAFF',works:'BUILDING'}
};
var BAR={
words:['PATIENT','EXPECTANT','DEMANDING','TITLE OR BUST','EVERYTHING'],
lines:['The board judges you on the squad you have.',
'You have won something. The board now expects a place better than the squad.',
'The board expects a final, at least, every season.',
'The board expects the title. Second is now a bad year.',
'The board expects both titles. It has stopped saying well done.'],
up:['{team} have raised the bar. The board is now {aim}.','Success has consequences. The {team} board is now {aim}.']
};
var AI={
signed:['{team} sign {player} from {from}.','{player} joins {team} from {from}.'],
sold:['{team} sign {player} from {from}.','{player} moves from {from} to {team}.'],
bought:['{team} buy {player} from {from}. They can afford it.','{team} spend big on {player} from {from}.'],
rebuild:['{team} are rebuilding. {player} is the first in through the door.','{team} sign {player} to stop the slide.'],
sale:['{team} sell {player} to {to} for {fee}.','{player} goes to {to}. {team} bank {fee}.'],
ids:{rich:'big spenders',youth:'the young side',spin:'the spin side',pace:'the pace side',canny:'the canny side'}
};


var VERDICT={
words:{paid:'PAID OFF',cost:'COST YOU',even:'EVEN',base:'THE BASE'},
lines:{paid:'{name} was worth about {n} runs.',cost:'{name} cost about {n} runs.',
paidPlan:'{name} worked: about {n} runs better than par.',costPlan:'{name} did not work: about {n} runs worse than par.'},
note:'Each setting against your NORMAL balls in this match: the runs, less what the wickets were worth when they fell.'
};







var RESULT_TAIL={
win:['The dressing room played its one song afterwards. Twice.',
'The assistant has filed it under "more of this".',
'The chairman stayed until the end, which is new.',
'The bus home was quiet in the good way.',
'The physio had nothing to do all day and was delighted.',
'The clubhouse ran out of sandwiches by six o\'clock.',
'The players say it was a team effort. For once it was.',
'The fixture list looks a little friendlier this morning.',
'The scorers were packed up and home before dark.',
'The assistant\'s notes for this one fit on a single page.'],
loss:['The bus home was very quiet.',
'The assistant has booked an extra net session for Monday.',
'The chairman left at tea and did not come back.',
'The video review is on Monday. The video is long.',
'Training starts half an hour earlier this week.',
'The fixture list looks longer this morning.',
'The dressing room was tidied very slowly afterwards.',
'The local paper has put the report on page eleven.',
'The assistant says there were positives and is still looking for them.',
'The scoreboard operator took the numbers down quickly.'],
draw:['The pitch was the best player on show.',
'Neither side blinked. The groundsman was pleased with that.',
'The bowlers will be sore for days.',
'The assistant calls it "a fair result". The assistant says that about most draws.',
'Both sides go home level after all that cricket.',
'Both sides shook hands and agreed it had been long.'],
tie:['The scorers checked it three times.',
'Both sides walked off looking like they had lost.',
'The scoreboard operator checked the bulbs.',
'It will be talked about at this ground for years.',
'The assistant had never seen one and does not want to again.',
'The umpires asked for a cup of tea and a sit-down.'],
streak:['That is {n} wins in a row. The assistant has stopped mentioning it in case it stops.',
'{N} wins in a row. The kit man now washes the shirts in the same order every week.',
'A {nth} win in a row. The bus driver has been told not to change the route.',
'{N} in a row. The chairman has started arriving before the toss.',
'{N} straight wins. Other coaches have started asking what the warm-up is.',
'The run goes on: {n} wins in a row.',
'That makes {n} straight. The club shop has ordered more shirts.',
'{N} wins in a row. The assistant has bought a new notebook for the good news.'],
slump:['{N} defeats in a row. The assistant has moved the meeting to the big room.',
'That is {n} defeats in a row. The chairman has asked for a list of reasons. A short one.',
'A {nth} straight defeat. The nets have been booked for the whole week.',
'A {nth} defeat in a row. The bus home is now as quiet as a library.',
'{N} defeats running. The club shop has put the shirts on sale.',
'{N} straight defeats. The groundsman has stopped asking how it went.'],
h2h:['Against {opp} under {coach}: won {w}, lost {l}.',
'The record against {opp} is now {w} wins and {l} defeats.',
'{opp} again: {played} meetings under {coach}, and {w} wins.',
'Meeting number {played} with {opp}. The record says {w} won, {l} lost.',
'A {nth} meeting with {opp} since {coach} took over: {w} won, {l} lost.',
'The assistant keeps a page on {opp}. It now says {w} wins and {l} defeats.'],
h2hFirst:['A first win over {opp}, at the {nth} attempt.',
'{opp} beaten at last, at the {nth} try. The assistant has kept the scorecard.',
'The first win over {opp} under {coach}. It took {played} matches.',
'{opp} had won every meeting under {coach} until today.',
'A first win against {opp}. The assistant wants the scorecard framed.',
'After {l} defeats to {opp}, a win. The dressing room played the song louder than usual.'],
ground:['A first win at {ground} under {coach}, at the {nth} visit.',
'{ground} has never been kind to this side. Today it was.',
'At last, a win at {ground}. It took {visits} visits.',
'The first win at {ground} since {coach} took the job.',
'A win at {ground}, the first there in {visits} tries.',
'They finally won at {ground}. The bus took the long way home to enjoy it.'],
top:['{team} are top of the table, {points} clear.',
'Top of the table by {points}. The assistant has only looked at it ten times.',
'Still top, {points} clear. The chairman has printed the table out.',
'The table has {team} on top, {points} clear of {second}.',
'Top by {points}. The rest of the league has noticed.',
'{points} clear at the top. The assistant says it is too early to say anything.'],
chase:['Now {pos} in the table, {points} behind {leader}.',
'The gap to {leader} at the top is {points}.',
'{leader} lead the table. {team} are {points} back.',
'The table says {pos}, {points} off the top.',
'{points} behind the leaders, {leader}. The assistant has done the sums twice.',
'Still {points} short of {leader} at the top. The season is long.',
'The side sits {pos}. {leader} are {points} ahead and know it.',
'Top spot is {points} away. {leader} have it for now.']
};

TC.ManagerData={
RESULT_TAIL:RESULT_TAIL,
AGG:AGG,POSTS:POSTS,CHAIRMEN:CHAIRMEN,WELCOME:WELCOME,BOARD:BOARD,REVIEW_WORDS:REVIEW_WORDS,OBJECTIVES:OBJECTIVES,ASSISTANT:ASSISTANT,
NEWS:NEWS,FEED:FEED,VOICES:VOICES,OFFER:OFFER,SACKED:SACKED,AWARDS:AWARDS,SCOUT:SCOUT,AUCTION:AUCTION,TAC:TAC,DYN:DYN,JOBS:JOBS,INTERVIEW:INTERVIEW,LEGACY:LEGACY,
PROG:PROG,DERBY:DERBY,FIN:FIN,BAR:BAR,AI:AI,VERDICT:VERDICT
};
})(typeof window!=='undefined'?window:globalThis);
