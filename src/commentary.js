

























































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var LINES={
six:[
"Six. {batter} gets under it and sends it a long way back.",
"That's gone. Clean over the rope.",
"Six. {batter} watches it all the way into the crowd.",
"Huge hit. That's gone deep into the stand.",
"Six. The crowd is on its feet. {batter} just resets.",
"Six, and out of the ground. Into the car park.",
"{bowler} looks up. Keeps looking up. Six.",
"Maximum. A spectator takes a clean catch in the stand.",
"Six. Barely any effort from {batter}. Pure timing.",
"Over the rope with plenty to spare.",
"{batter} clears the front leg. The ball clears everything else.",
"Gone. {bowler} missed {bowler.his} length and paid for it.",
"Six. Flat and hard, into the crowd.",
"Out of the ground. They'll need another ball.",
"That's out of here. {bowler} needs a new plan.",
"Six. Right out of the middle.",
"High and into the crowd. {bowler} doesn't watch it land.",
"Gone. The {bowler.man|fielder} on the rope doesn't even turn round."
],
four:[
"{batter} leans into it. Four. The fielders don't bother chasing.",
"Races away for four. {fielder} jogs after it anyway.",
"Four. Thuds into the advertising boards.",
"{batter} finds the rope. Four more.",
"Crisp shot. Four. Polite applause from the pavilion.",
"Four. {bowler} stares down the pitch at {batter}.",
"Beautifully timed. Four.",
"Four runs. Too well hit for anyone to cut off.",
"Boundary. {batter} holds the pose for the cameras.",
"No need to run. {batter} doesn't.",
"{batter} hits it hard and flat. Four.",
"Four. {bowler} asks for the ball back and walks to {bowler.his} mark.",
"{batter} sends it to the rope. Four.",
"{batter} leans on it and splits the field. Four.",
"Racing away. The chasing fielder gives up halfway.",
"That's to the rope. {bowler} wipes {bowler.his} hands on {bowler.his} trousers.",
"Lovely stroke. Four to {batter}."
],
edge_four:[
"Off the edge and away for four. They all count.",
"Thick edge, four runs. {batter} acts like {batter.he} meant it.",
"Four through the slips. {bowler} can't believe it.",
"Edged, and it runs away for four. Lucky.",
"Streaky four. {batter} gets away with that one.",
"Down to third man for four. The edge did all the work.",
"It flew off the edge and kept going. {batter} accepts the gift.",
"A thick edge, and four. A long look from {bowler}."
],
runs1:[
"Pushed into the gap for one.",
"Single. {batter} jogs through without a fuss.",
"One run. Strike rotated.",
"Dabbed into the gap. One. Very neat.",
"Tapped and run. One more on the board.",
"{batter} nudges a single and keeps the scoreboard moving.",
"One. Not pretty, but it's on the board.",
"Worked into a gap. One. Simple business.",
"Single, fielded by {fielder}.",
"Pushed away for one. Easy run.",
"One. {batter} gets off strike, and looks happy to.",
"{batter} takes the single. {batter.His} partner was already going.",
"Run for one. No shy at the stumps.",
"A quick single, taken without fuss.",
"They trot through for one. Good running.",
"Soft hands, and a quick single.",
"Knocked into the gap for a single.",
"One more. {bowler} would have preferred none.",
"One. {batter} is quick between the wickets.",
"Single. The scoreboard ticks on.",
"Tucked off the pads for one.",
"One run. {fielder} gathers and returns.",
"A quick single. {batter} was home before the ball stopped.",
"Worked away. An easy single, walked.",
"A push and a call. One run.",
"Turned into the gap. One.",
"{batter} dabs and runs. Smart cricket.",
"A quiet single. They all add up.",
"Into the gap. A run, and a change of ends.",
"Easy run. {batter} gets to the other end comfortably.",
"Pushed and run. {bowler} wanted a dot there."
],
runs2:[
"Two. Hard running between the wickets.",
"Pushed into the gap, back for the second. Two.",
"Two runs. {fielder} cuts it off before the rope.",
"They come back for two. Good, alert running.",
"Two. {batter} turns quickly for the second.",
"Two. {batter} calls it early and they make it easily.",
"Into the gap and they're back for two. Brisk.",
"Two. {fielder} throws it in to the keeper.",
"Placed into the gap. Two.",
"Two more. {bowler} isn't happy with the field.",
"Hard running, and they get two.",
"Two. They'd have run three if either of them liked running.",
"Back for the second before {fielder} gets to it.",
"{batter} pushes it wide of the {bowler.man|fielder}. They come back for two.",
"Down for the second. {bowler} gives the fielder a long look.",
"They turn quickly and make the second. No drama.",
"Placed, and run hard. Two on the board.",
"{batter} and {batter.his} partner run two well.",
"Worked away, and back for the second.",
"{batter} takes two and leans on {batter.his} bat for a breather.",
"Back for the second, comfortably in.",
"{batter} hustles the second. {batter.His} partner is less keen. {partner.He} goes.",
"Into the deep, and they come back for two, easily.",
"A couple. {batter} turns well for the second.",
"Into the gap, and the second is never in doubt.",
"They push hard for the second and make it.",
"A brace, run hard. {fielder}'s throw is too late.",
"Nicely placed. The second is there for the taking. Taken."
],
runs3:[
"All the way back for the third. Both of them are out of breath.",
"{batter} turns for a third and gets it. Good running.",
"Into the deep, and they keep running. Three in the end.",
"Three. Tiring legs, but they make it.",
"They run three. Both batters need a breather.",
"Three runs. {fielder} gets there just before the rope.",
"Three. They think about a fourth, then stay put.",
"Three. Run down just inside the rope.",
"Three runs. {batter} leans on the bat, breathing hard.",
"They run three. The outfield is bigger than it looked.",
"Three. Hands on knees for both of them.",
"Three runs. The throw comes in, but they're home.",
"{batter} pushes it into the deep and they run hard.",
"Into the outfield, and they're back for the third before the throw.",
"{batter} turns for the third. {batter.His} partner goes with it.",
"A long chase for {fielder}. They run three.",
"Placed into the deep. One, two, and a cheeky third.",
"Hard running. The third is close. It's in."
],
dot:[
"Dot ball. {batter} can't get it away.",
"No run. Good ball from {bowler}.",
"Dot ball. Right on the spot.",
"Dot ball. {bowler} keeps it tight.",
"No run. {bowler} nods and walks back to {bowler.his} mark.",
"Dot ball. Another one for {bowler}.",
"Nothing doing. {batter} adjusts a glove that didn't need adjusting.",
"Nothing off it. Good line from {bowler}.",
"A quiet one. No run.",
"{batter} gets bat on it. That is all {batter.he} gets.",
"No harm done, no runs either. On we go.",
"{bowler} wins that one. Small win, but {bowler.he}'ll take it.",
"No run. {batter} looks for a gap. There isn't one.",
"A dot in the book for {bowler}.",
"Nothing from it. The square leg umpire shifts {leg.his} weight.",
"No run. {bowler} walks back with a plan.",
"Another dot in the scorebook.",
"No run. {batter} and {batter.his} partner have a word.",
"Nothing in it. The fielders throw it round the ring.",
"No run. {bowler} has the ball back quickly.",
"That goes in the book as a dot. They add up."
],

dot_block:[
"Defended with a dead bat.",
"Blocked. {bowler} walks back to {bowler.his} mark.",
"Blocked. Solid defence.",
"{batter} keeps it out. {bowler} keeps coming.",
"Kept out. {bowler} has a long look and walks back.",
"Bat and pad together. The ball stops dead.",
"{batter} gets right behind it. The ball has nowhere to go.",
"Smothered. {batter} plays it with soft hands.",
"Soft hands. It drops at {batter.his} feet and stays there.",
"{batter} blocks it and stays in {batter.his} crease.",
"Pushed firmly. No run in it.",
"Textbook block.",
"{batter} kills it dead. No run.",
"Defended with the full face. {bowler} wanted a bit less face.",
"Back and across, and blocked. No fuss.",
"Nothing given away. Good defence from {batter}."
],

dot_field:[
"Straight to {fielder}. No run.",
"Pushed to {fielder}. They think about a run and stay.",
"Into the field and straight back. No run in it.",
"Hit well, but straight at {fielder}.",
"Cracked at {fielder}, who stops it cleanly.",
"Beautifully struck, and {fielder} stops it well.",
"Good shot. Wrong direction. {fielder} gathers.",
"Hit hard, and {fielder} does well to stop it.",
"Firmly hit to {fielder}. No run.",
"Timed, and stopped by {fielder}.",
"Straight at {fielder}, who barely has to move.",
"{batter} hits the one {bowler.man|fielder} {batter.he} was trying to miss.",
"{fielder} gets down and stops it. No run.",
"Picked out {fielder}. The field was set for exactly that.",
"{fielder} swoops. {batter} stays at home.",
"Right at {fielder}. A yard either side and it was runs.",
"Well hit, and {fielder} stops it with one hand."
],

dot_bowler:[
"Straight back to {bowler}. {bowler.He} keeps it. No run.",
"Back down the pitch. {bowler} fields off {bowler.his} own bowling.",
"{bowler} stops it in {bowler.his} follow-through.",
"Hit back at {bowler}, who gets a boot to it. No run.",
"Driven back to {bowler}, who picks it up cleanly.",
"{bowler} gathers in {bowler.his} follow-through and turns back.",
"{bowler} stops it with {bowler.his} shin. That'll sting.",
"{bowler} fields {bowler.his} own ball. No run.",
"{bowler} stops it with both hands and a small, satisfied nod.",
"Straight at {bowler}. Picked up, polished, walked back. No run.",
"{bowler} gets down and gathers it. The batters stay put.",
"Back to the bowler. {bowler} flicks it on to the keeper.",
"{bowler} dives on it in the follow-through. Grass on the knees."
],

four_ground:[
"Four. Along the carpet all the way.",
"Four. Bisects the field.",
"Pierces the field. Four runs.",
"Along the ground and into the boards. {bowler} studies {bowler.his} boots.",
"{batter} times it into the gap. The chase is called off halfway.",
"That runs all the way. Only the rope could stop it.",
"{batter} finds the gap, and it races to the rope.",
"Through the ring and gone. {fielder} gives chase, but no chance.",
"Never more than an inch off the grass. Gone.",
"Skims across the outfield and into the rope.",
"Placed between two {bowler.men|fielders} who each thought it was the other's."
],

four_air:[
"Over the circle, one bounce, and into the rope.",
"In the air, but safe. It lands, skips, and is four.",
"Lofted over the ring. One bounce and the boards take it.",
"{batter} goes over the top with the field up.",
"Up and over the inner ring, into empty space.",
"Chipped over the top. {bowler} wanted it in the air. Not like that.",
"Aerial, but well clear of anyone. One bounce into the boards.",
"Hoisted. It lands short of the rope and keeps going."
],

six_edge:[
"Top edge, and it keeps going. Six.",
"Off the edge and over the keeper. Six, and lucky with it.",
"Skied off the edge, and the rope was closer than the fielder.",
"Miscued, and it still carries for six.",
"The ugliest six of the day. It still counts as six.",
"Off the toe and over the rope. {batter} accepts it without comment.",
"Edged, and it carries all the way over the rope.",
"Nowhere near the middle, and still in the crowd. Pure power."
],

win_six:[
"And that's the match. Finished with a six. {batter} doesn't smile.",
"Six to win it. {batter} raises the bat to the dressing room.",
"{batter} ends it over the rope. What a way to finish.",
"Over the rope, and over. {batter} tucks the bat under {batter.his} arm.",
"That's the winning hit, and it's in the crowd.",
"Six, and the game's done. {bowler} sits on the pitch for a moment.",
"Won with a six. {batter} shakes hands, all business.",
"It's won with a six. The dressing room is out before it lands."
],
win_four:[
"Four, and that's the game. {batter} grabs a stump.",
"And that wins it. Into the rope. {batter} raises the bat, halfway.",
"{batter} finishes it with a boundary. Well played.",
"Those are the winning runs. Four of them, in one go.",
"The winning hit races away. {batter} has started walking already.",
"Won it with a four. {bowler} stands with {bowler.his} hands on {bowler.his} hips.",
"Through the field, and that's the match. Handshakes all round.",
"That'll do it. Four, and {batter} has won it."
],
win_runs:[
"That's the match. {batter} runs on, all the way to the pavilion.",
"The winning run. Not pretty. Counts the same.",
"That's it. {batter} pushes the winning runs and shakes a hand.",
"Scampered home. The scorers can stop. Match won.",
"{batter} gets them over the line with a nudge into the gap.",
"Pushed into the gap, and that's the game. A calm finish.",
"That's the winning run. {bowler} looks for somewhere to sit.",
"Game won. {batter} tucks the bat under {batter.his} arm and walks off."
],

win_extra:[
"Won on an extra. An odd way to finish.",
"It ends with an extra. {bowler} will think about that for a while.",
"The winning run is a gift. {batter} accepts it. Of course {batter.he} does.",
"And it ends there, on an extra. Not the finish anyone rehearsed.",
"Won by something {batter} didn't hit. The scorebook doesn't mind.",
"That's the match, on an extra. {bowler} covers {bowler.his} face.",
"The game ends on an extra. It all counts.",
"An extra to finish it. {bowler} looks at {bowler.his} feet for a long time."
],

ctx_tie:[
"Scores level. Neither side quite knows how to react.",
"Level. Exactly level.",
"That ties it. The umpires look at each other. Then at the rules.",
"Dead level at the end. The scorers check. Still dead level.",
"All square. Two sides on the same score.",
"It finishes level. Both dressing rooms sit very still.",
"A tie. {bowler} sinks to {bowler.his} haunches.",
"Level, and nothing left. {batter} stares at the scoreboard."
],

ctx_chase_lost:[
"That's the last ball. The chase ends short. Quietly.",
"The overs are gone, and the chase falls short.",
"No more balls. {batter} looks at the scoreboard. It doesn't change.",
"And that's that. Not enough, and no more overs to find it.",
"It's over. {bowler} held {bowler.his} nerve. {batter} holds {batter.his} bat.",
"The chase runs out of balls. {batter} walks off, bat under arm.",
"That's the end. {bowler} is mobbed. {batter} is not.",
"Short. The target stays out of reach."
],

ctx_chase_lost_hit:[
"Too little, too late. A lovely shot to lose by.",
"A boundary off the last ball, and it's still short. Cruel game.",
"{batter} finds the rope with nothing left to play for.",
"The last ball goes for plenty. Not plenty enough.",
"A big hit at the end. The scoreboard notes it and moves on.",
"Lovely shot. Wrong time. The chase ends short."
],

ctx_chase_dot:[
"Another dot. {need} needed off {left} now.",
"No run. The ask is {need} off {left}.",
"Nothing from it, and the target doesn't move. {need} off {left}.",
"That's a dot the chase can't afford. {need} off {left}.",
"{bowler} squeezes another one. {need} needed, {left} left.",
"The required rate climbs. {need} off {left}.",
"{batter} can't get it away. {need} now from {left}.",
"Nothing. The board says {need} off {left} and nothing else."
],

ctx_chase_close:[
"{need} to win off {left}. Every run is news now.",
"Down to {need} off {left}. The whole ground is counting.",
"They scramble it. {need} needed off {left}.",
"A run is a run. {need} to get, {left} to get them.",
"Closer. {need} off {left}, and the crowd is standing.",
"Chipping away. {need} off {left}, and the field is up.",
"{batter} keeps it moving. {need} off {left} now.",
"Every single cheered like a six now. {need} off {left}."
],

ctx_chase_boundary:[
"That changes the sums. {need} off {left} now.",
"Big moment. The ask drops to {need} off {left}.",
"The chase is very much on. {need} needed off {left}.",
"{batter} takes a chunk out of it. {need} off {left}.",
"Now it's {need} off {left}. {bowler} walks back slowly.",
"Game on. {need} to win off {left}.",
"The equation shrinks. {need} off {left}, and the crowd is up.",
"{need} off {left} now. {batter} hasn't changed expression once."
],

ctx_death_dot:[
"A dot at the death. {bowler} celebrates it like a wicket.",
"Nothing off it, this late on. That's gold for {bowler}.",
"A dot in the final overs. {batter} can't believe it either.",
"No run, with the overs running out. {bowler} allows a small fist.",
"Precious nothing. The batting side would like that one back.",
"At this stage, a dot is a trophy. {bowler} accepts it.",
"The last overs, and {bowler} gives nothing away. Not one run.",
"No run this late on. A groan from the crowd."
],

ctx_maiden:[
"That's a maiden. A fine over from {bowler}.",
"Maiden over. Six balls, no runs.",
"A maiden. The scorer pencils in the M.",
"Maiden over from {bowler}. The batters have a quiet word.",
"Not a run off the over. {bowler} takes {bowler.his} cap back, pleased.",
"Six dots. That's a maiden, and {bowler} knows exactly how good.",
"No runs in the over. The batting side look at each other.",
"A maiden for {bowler}. The over goes in the book as a row of dots."
],

ctx_dots:[
"That's the {nth} dot in a row. {batter} is starting to fidget.",
"{nth} dot on the bounce. The pressure is a physical thing now.",
"The {nth} dot running. The crowd has gone quiet, nervously.",
"{nth} dot in a row. {bowler} has found the spot and moved in.",
"The {nth} straight dot. {batter} takes a walk to square leg.",
"Dots piling up. The {nth} in a row.",
"{nth} without a run. {batter} looks for a gap that isn't there.",
"The {nth} dot. {bowler} is right on the spot."
],

ctx_first_ball:[
"First ball for {batter}. Survived. That's a start.",
"{batter} hasn't scored, but {batter.he}'s still here.",
"{batter}'s first ball. No damage done. Deep breath.",
"Nothing to begin with. {batter} settles over the bat.",
"{batter} gets the first one out of the way.",
"That's one ball faced. {batter} would like a few more.",
"First ball, no run, no damage. {batter} taps the crease twice.",
"Welcome to the crease, {batter}. The first one goes nowhere."
],

ctx_off_mark:[
"{batter} is off the mark. One less thing to worry about.",
"Off the mark. {batter} can stop thinking about the zero.",
"{batter} gets off nought. Relief.",
"Up and running. {batter} has a number next to {batter.his} name.",
"The first run. {batter} looks relieved.",
"{batter} is away. The duck stays in the pond.",
"Off the mark, and {batter} jogs it like it never mattered. It did.",
"The first one. {batter} lets out a breath {batter.he}'d been keeping."
],

ctx_nervy:[
"{batter} on {score}. The number that matters is close.",
"{score} for {batter}. {batter.He}'s started looking at the scoreboard.",
"{batter} on {score}. Nobody mention the number.",
"{batter} on {score} and suddenly very interested in {batter.his} gloves.",
"{score}. {batter} is close enough to taste it and won't say so.",
"{batter} is on {score}. The crowd is doing the maths for {batter.him}.",
"{score} now. {batter} has a long chat with {batter.his} partner.",
"{batter} on {score}. Every ball is a small exam."
],

ctx_six_again:[
"Again. Same spot. {bowler} might want to change something.",
"Another. {batter} has found the range and kept it.",
"Two in a row. The people behind the sightscreen are ducking.",
"And again. {bowler} looks at {bowler.his} captain. The captain looks away.",
"Back-to-back. {bowler} has no answer to this.",
"Same shot, same result. {batter} is a {batter.man} of routine.",
"Another one up and gone. The crowd has stopped sitting down.",
"Again. The ball has spent more time in the stands than the field."
],

ctx_four_again:[
"Another. {bowler} wanders back to {bowler.his} mark the long way.",
"Back-to-back. {bowler} moves the field. The gaps move too.",
"Again. {batter} has decided this over is {batter.hers}.",
"Another boundary. The field is running out of places to stand.",
"Two in two. {bowler} is under pressure now.",
"And another. The rope is seeing more of the ball than the keeper."
],

ctx_over_leak:[
"The {nth} boundary of the over. {bowler} is losing the room.",
"{nth} boundary of the over. {bowler} looks at the pitch.",
"{nth} boundary of the over. The captain is walking over. Slowly.",
"The {nth} one this over. {bowler} has stopped watching them go.",
"{nth} boundary in the over. {bowler} would like the over to end.",
"That's the {nth} in the over. Expensive for {bowler}."
],

ctx_out_golden:[
"First ball. {batter} had a lovely walk out, at least.",
"Gone first ball. A nightmare start for {batter}.",
"A golden duck for {batter}. {batter.He}'ll have a quiet drive home.",
"{batter}, first ball. The pads are barely warm.",
"Out first ball. {batter} turns round before the noise stops.",
"One ball, one wicket. {batter}'s day is a short story.",
"Golden duck. {batter} walks off past the {batter.man|next batter} walking in.",
"{batter} lasts one ball."
],
ctx_out_duck:[
"{batter} goes for nought.",
"Out for a duck. {batter} can't believe it.",
"Nought for {batter}. A short innings with nothing in it.",
"{batter} goes without scoring. {batter.He}'ll be in the nets early.",
"A duck for {batter}. Not {batter.his} day.",
"Gone for nought. {batter} had a good look, at least.",
"No runs for {batter}. The walk back is longer than the innings.",
"Out without troubling the scorer."
],
ctx_out_nineties:[
"Gone for {score}. So close to a hundred.",
"Out on {score}. {batter} looks at the sky for a long time.",
"{batter} falls for {score}. The ground stands for {batter.him} anyway.",
"{score}, and out. The nervous nineties take another one.",
"Short of the hundred. {batter} walks off very slowly.",
"Out in the nineties. {batter} will replay that one tonight.",
"{batter} goes for {score}. The applause is warm. The face isn't.",
"So near. {batter} out for {score}. The hundred will have to wait."
],
ctx_out_hundred:[
"{batter} goes for {score}. The whole ground stands to see {batter.him} off.",
"Out for {score}. A proper innings. {batter} raises the bat on the way.",
"{score} for {batter}, and it ends there. A fine knock.",
"The end of a fine innings: {score}. {bowler} applauds as {bowler.he} goes.",
"Gone, but {score} on the board. {batter} has earned the walk.",
"{batter} out for {score}. The applause follows {batter.him} up the steps.",
"{score} and out. A fine innings from {batter}.",
"A big innings ends at {score}. {batter} lifts the bat to all sides."
],


ctx_out_after_six:[
"Six last ball, out this ball. {bowler} has the last word.",
"The ball after the six. {bowler} gets {bowler.his} own back.",
"{batter} hit the last one for six. This one got {batter.him}.",
"Six, then gone. The crowd hasn't sat down from the last one.",
"That's the answer to the six. {bowler} needed one ball.",
"From six to gone in one ball. {bowler} won't mention the six.",
"{bowler} took the six on the chin, then took the wicket."
],
ctx_out_set:[
"{batter} goes for {score}, just when set.",
"Out for {score}. {batter} was looking good for plenty more.",
"{score} for {batter}, and done. {batter.He}'ll want that one back.",
"A good knock ends at {score}. {batter} walks, head down.",
"{batter} had {score} and the bowlers' number. Not any more.",
"Gone for {score}. The hard work done, and then this.",
"{score} and out. {batter} looks back at the pitch.",
"That ends a fine {score}. {bowler} has {bowler.his} {batter.man|wicket} at last."
],

ctx_collapse:[
"That's {fallen} in a hurry. The dressing room has gone very quiet.",
"Another one. {fallen} wickets in a few overs. Pads on, in a panic.",
"{fallen} down in no time. This is a collapse.",
"Wickets tumbling. That's {fallen} quickly.",
"{fallen} wickets in a rush. The next batter hurries out.",
"Another. The innings has gone soft in the middle. That's {fallen}.",
"{fallen} wickets for not many. Big trouble.",
"Another one goes. {fallen} in a clatter. They need a partnership."
],

ctx_haul:[
"{bowler} has {wkts} now. {bowler.He}'s bowling beautifully.",
"That's {wkts} for {bowler}. The batters have stopped looking at {bowler.him}.",
"{wkts} for {bowler}. The captain has stopped asking if {bowler.he}'s tired.",
"Another for {bowler}. That's {wkts}, and {bowler.he}'s not finished.",
"{bowler} takes {bowler.his} tally to {wkts}.",
"{wkts} wickets now for {bowler}. Hard to face.",
"{bowler} again. {wkts} in the book, and a very straight face.",
"That's {wkts}. {bowler} wants the ball back straight away."
],

intro_last:[
"Last over. {bowler} has the ball and the whole ground's attention.",
"The final over. {bowler} takes a long time over {bowler.his} run-up.",
"{bowler} to bowl the last. Six balls, and everyone is standing.",
"Last over of the innings. {bowler} rolls {bowler.his} shoulders. Here we go.",
"One over left. {bowler} has it. The fielders spread to the rope.",
"{bowler} gets the last over. A big responsibility."
],
intro_last_chase:[
"{need} needed off the last over. {bowler} to bowl it.",
"Last over. {need} needed. {bowler} has the ball, and the nerves.",
"{need} needed off six. {bowler} at the top of {bowler.his} mark.",
"{bowler} has {need} to defend in the final over.",
"The last over, {need} to win. {bowler} wipes the ball on {bowler.his} shirt.",
"{need} needed off the final six. {bowler} takes a deep breath."
],

intro_wkts:[
"{bowler} again, with {wkts} already. The batters must be careful.",
"Back comes {bowler}. {wkts} wickets so far. The slips are keen.",
"{bowler} has {wkts} already, and wants more.",
"Here's {bowler}, {wkts} in the book and a spring in the run-up.",
"{bowler} again. {wkts} down to {bowler.him} already.",
"{bowler} returns. {wkts} wickets, and the same short run-up."
],

intro_costly:[
"{bowler} gets another over. Brave captaincy, or kind.",
"{bowler} again. It hasn't gone well. {bowler.He}'s trying not to show it.",
"Back comes {bowler}. The batters look rather pleased about it.",
"{bowler} has the ball again. The fielders on the rope look up.",
"Another over for {bowler}. The captain sticks with {bowler.him}.",
"{bowler} to bowl. {bowler.He}'s been expensive so far."
],
leave:[
"Left alone. {batter} wants no part of it.",
"Shoulders arms. Doesn't look back.",
"{batter} lets it go through. Not {batter.his} business.",
"Watched all the way into the gloves.",
"Left. {bowler} wanted {batter} to play at that.",
"No shot offered. Hands held high.",
"Left alone. Good leave.",
"Let through to the keeper. Admirable restraint.",
"Leave. {bowler} goes back to {bowler.his} mark.",
"Bat up, and through to the keeper.",
"{batter} lifts the bat high and lets it pass. Nothing to see.",
"Outside off, and {batter} wants nothing to do with it.",
"Shouldered arms. The keeper takes it at chest height.",
"{batter} watches it all the way. A good leave.",
"Bat raised, eyes on it, let go. {bowler} wanted a nibble.",
"Not interested. {batter} lets it sail through.",
"{batter} watches it go through outside off.",
"Ignored. The keeper takes it and throws it back.",
"{batter} lets it be. It wasn't doing anything to {batter.him}."
],
duck:[
"{batter} ducks. It whistles past at helmet height.",
"Under it. {batter} ducks well.",
"Bouncer, and {batter} hits the deck. Smart, not pretty.",
"Short and nasty. {batter} sways away just in time.",
"Bouncer. {batter} gets right underneath it.",
"{batter} sways inside the short one.",
"Over {batter.his} head into the keeper's gloves. {batter} stands up slowly.",
"{bowler} digs it in. {batter} is somewhere underneath it.",
"{batter} rocks back and lets it fly past {batter.his} nose.",
"{batter} sways out of the way. The keeper takes it high.",
"Head-high, and {batter} is out of the way in time.",
"{bowler} bangs it in. {batter} leaves that to the keeper.",
"Short again. {batter} ducks under it.",
"Bouncer. {batter} gets low and stays low. The ball carries on."
],
beaten:[
"Beaten. Past the outside edge. {bowler} holds {bowler.his} head.",
"Swing and a miss. The bat was somewhere else entirely.",
"Played and missed. Good ball from {bowler}.",
"Beaten all ends up. Lovely delivery.",
"Big swing, big air. The keeper takes it.",
"Past the bat. {bowler} stares. {batter} stares back.",
"Missed. {batter} pretends that was a practice swing.",
"Missed it by a distance. {bowler} looks up at the sky.",
"{batter} feels for it and finds nothing.",
"A play and a miss. Lucky to survive.",
"{batter} plays the wrong line. The ball takes the right one."
],


miss_late:[
"Too late. The ball was already in the gloves.",
"The bat arrives after the ball has gone. Beaten.",
"Late on it. The ball is past the bat before the swing starts."
],
miss_early:[
"Too early. The bat goes through before the ball gets there.",
"Early on it. The swing is finished before the ball arrives.",
"{batter} is through the shot far too soon. Beaten."
],
pad_not_out:[
"Hits the pad. Big appeal. Not out.",
"Off the pad. {bowler} asks politely. The answer is no.",
"Pad first, sliding down leg. Not out. Move along.",
"Struck on the pad. {bowler} turns, hopeful. The umpire is not.",
"Pads it away. A half-appeal, but nothing doing.",
"Rapped on the pad, but missing leg. Not out.",
"Pad, a shout, a shake of the head. {bowler} walks back muttering.",
"On the pad, going down. The umpire doesn't even blink."
],

legbye:[
"Off the pad and away. They scamper a leg bye.",
"Hits {batter} on the pad. They run one anyway.",
"Off the thigh pad, into the leg side. A leg bye.",
"Pads it away and they're off. One leg bye."
],
legbyes:[
"Off the pad, down to fine leg. They come back for more.",
"Leg byes. The pad is having a better day than the bat.",
"Off the body and into the gap. Leg byes, run hard."
],
bye:[
"Past the bat, past the keeper. A bye.",
"Through the gloves. One bye. The keeper studies them.",
"It beats everybody. They take a bye."
],
byes:[
"Past the keeper and away. Byes.",
"Through the keeper's gloves and off they go. Byes.",
"Byes. The keeper couldn't get across to it."
],
bowled:[
"Bowled {batter.him}. Stumps everywhere.",
"Stumps down. {batter} walks off without changing expression.",
"Castled. {batter} walks off past {batter.his} own bails.",
"Through the gate. {bowler} barely nods.",
"Clean bowled. {batter} looks back at the stumps.",
"{bowler} knocks {batter.him} over. The bails are still in the air.",
"Bowled. Middle stump knocked flat.",
"The stumps are a mess. {batter} doesn't look back at them.",
"Bowled. {batter} walks off without a word.",
"Through {batter.him}. The off stump is out of the ground.",
"Middle stump cartwheels. {bowler} lets it land before {bowler.he} celebrates.",
"Knocked over. The keeper starts picking up the furniture.",
"The bails fly. {batter} stands still for a second, as if to argue.",
"Gone. The stumps took the full force. {bowler} barely blinks."
],
caught:[
"Caught by {fielder}. Didn't have to move.",
"Up in the air\u2026 and taken. {batter} walks, no questions.",
"Caught. {fielder} takes it comfortably.",
"Hit it straight to {fielder}. Out.",
"Holed out. {batter} knows straight away.",
"Caught. {bowler} points to the sky.",
"Taken by {fielder}. That's a wicket and a small nod.",
"Skied it, and {fielder} settles under it. Gone.",
"Caught. {batter} tucks the bat under {batter.his} arm and goes.",
"{fielder} clings on. The crowd lets out a long breath.",
"Up it goes. {fielder} waits, waits, and takes it.",
"{batter} picks out {fielder}. Of all the {bowler.men|fielders} to find.",
"Hit hard, but in the air. {fielder} holds on with both hands.",
"Taken. {batter} can't believe {batter.he} hit it there.",
"{fielder} pouches it. {batter}, halfway down the pitch, stops.",
"In the air, and {fielder} is under it. Two hands. Gone."
],
boundary_catch:[
"Caught on the rope by {fielder}! Toes just inside.",
"{fielder} takes it inches from the rope. Very tidy.",
"A catch on the rope. Brilliantly judged by {fielder}.",
"Juggled on the rope and held! Great catch from {fielder}.",
"{fielder} leans back over the rope and plucks it. Spectacular.",
"Caught right on the rope. {batter} can't believe the reach.",
"Held in the deep, a stride inside the rope. {batter} stops running.",
"Taken on the rope. That was nearly six."
],
caught_and_bowled:[
"Caught and bowled. {bowler} did the whole thing {bowler.himself}.",
"Straight back to {bowler}, who holds it.",
"Return catch. {bowler} takes it cleanly.",
"Back down the pitch and {bowler} pouches it. A one-{bowler.man} operation.",
"Caught and bowled. A sharp chance, well taken.",
"Reflex catch by {bowler}. {bowler.He} was as surprised as anyone.",
"{batter} drives it back. {bowler} takes it on the follow-through.",
"Bowled it, caught it. {bowler} asks if {bowler.he} can bat as well."
],
caught_behind:[
"Edged and taken behind. {batter} knew before anyone.",
"Caught behind. A simple take for the keeper.",
"Nicked off. Gloves up, finger up, off {batter.he} goes.",
"Feather to the keeper. Out. {batter} doesn't wait.",
"Outside edge, safe gloves. {batter} walks, eyes down.",
"Nicked it, and the keeper takes it cleanly.",
"A thin edge, a soft sound, a keeper with the ball. Gone.",
"{batter} follows one outside off. Caught behind."
],

caught_bat_pad:[
"Bat, pad, and {fielder} takes it.",
"Inside edge, onto the pad, and {fielder} takes it.",
"Bat-pad and taken. {fielder} was standing there for exactly this.",
"Off bat and pad, and {fielder} dives forward to take it.",
"Off the inside edge and the pad. {fielder} gathers it.",
"Bat-pad. {fielder} catches it without looking up from {fielder.his} crouch.",
"A lob off the pad, a dive from {fielder}. Gone.",
"{batter} smothered it. It went to {fielder} anyway."
],
edge_dot:[
"Edged, and it drops safely.",
"Thick edge, but safe.",
"Off the edge and into the ground. {bowler} stares at it.",
"An edge that went nowhere. Lucky.",
"Nicked, short of the cordon. Everyone breathes out.",
"Edge, bounce, keeper. No harm done, except to {bowler}.",
"A thin one, dying on the bounce. {bowler} holds {bowler.his} head.",
"{batter} finds the edge, but it goes into the ground."
],
caught_slip:[
"Edged to {fielder}. Caught.",
"Held by {fielder}. {batter} went fishing and got caught.",
"Nick, catch, gone. {fielder} hardly blinked.",
"Outside edge into the cordon. {fielder} holds it.",
"Thin edge, safe hands. {fielder} takes it low.",
"Into the slips and held. {batter} has to go.",
"{batter} pushes at it. {fielder} is waiting in the cordon. Out.",
"A nick, low and quick. {fielder} gets two hands under it.",
"Edge, slips, gone. {fielder} throws it up. {batter} walks."
],
lbw:[
"LBW. The finger goes up. {batter} accepts it silently.",
"Trapped in front. {batter} has to go.",
"Leg before. The umpire didn't even think about it.",
"LBW. A huge appeal from {bowler}, and given.",
"Pinned on the pad. Given.",
"Out, leg before. {batter} stares at the umpire, then walks.",
"Pad first, plumb in front. {batter} doesn't bother asking.",
"Struck on the knee roll. Up goes the finger. Off goes {batter}.",
"Plumb. {batter} walks without looking back.",
"Hit on the pad, in line. The finger is up before the appeal ends.",
"Plumb. {batter} has a brief, silent word with {batter.his} front pad.",
"Stuck on the crease. Up goes the finger. Down goes {batter}'s head.",
"Struck in front, and given. {bowler} was already celebrating.",
"That was hitting. The umpire agrees, and {batter} doesn't argue."
],
played_on:[
"Dragged on! {batter} did the bowler's job for {bowler.him}.",
"Inside edge onto the stumps. Unlucky.",
"Played on. Self-inflicted.",
"Chopped onto the stumps. {bowler} accepts the gift.",
"Played on, off the bottom edge.",
"Off the inside edge and into the stumps. {batter} can't look.",
"{batter} gets a bat on it. Onto {batter.his} own stumps. Cruel game.",
"A bottom edge, a click, a bail on the floor. {bowler} takes it.",
"It rolls off the bat and nudges a bail off. Slow, and final."
],
dropped:[
"Dropped! {fielder} had it. Then didn't.",
"Put down by {fielder}. A big chance missed.",
"Chance goes begging. {fielder} stares at {fielder.his} hands.",
"Spilled. {bowler} looks at {fielder}. {fielder} looks away.",
"Dropped. {batter} survives.",
"Through the fingers. {fielder} blames the sun. It's cloudy.",
"Through the fingers. {fielder} blames the sun. Fair, this once.",
"Through the fingers. {fielder} blames the floodlights. They're fine.",
"Through the fingers. {fielder} blames the dew. Wet ball, to be fair."
],


run_out:[
"Run out. The call was yes, then no, then a long walk back.",
"Run out. Two batters at one end.",
"Run out. {fielder} throws, and the stumps are broken.",
"Direct hit from {fielder}. Run out.",
"Run out. A bad call, and a long walk back.",
"Run out. A single too far, and the walk back is longer than the run.",
"A mix-up in the middle. Run out.",
"Run out. The call was a gamble that didn't pay off.",
"A yes, a no, a sorry. The bails are off before the sorry.",
"Sent back, and too late. {fielder} has the bails off.",
"The throw beats the bat. One of them has to go.",
"Both batters at the same end. One of them has to leave.",
"Short of the crease. A fine throw from {fielder}.",
"Gone, for a run that was never there. The call will be discussed.",
"A tight single, a quick throw, a long walk.",
"The dive arrives just after the bails. {fielder} wheels away."
],


keeper_catch:[
"Edged and gone. {fielder} takes a simple catch.",
"A feather, a glove. {fielder} makes no mistake.",
"Nicked off. {fielder} barely had to move. Lovely.",
"Thin edge, safe gloves. {fielder} tosses it skywards.",
"{batter} nicks it, {fielder} pockets it.",
"Into {fielder}'s gloves. Out."
],
keeper_stump:[
"Stumped! {fielder} had the bails off in a blink.",
"{batter} was out of {batter.his} ground. {fielder} made no mistake.",
"Quick hands from {fielder}. {batter} was well short.",
"Down the track, beaten, and {fielder} does the rest.",
"Gloves, bails, finger. {fielder} makes it look easy."
],
keeper_drop:[
"Put down behind! A chance missed.",
"Through the gloves. {bowler} stares at the sky for a while.",
"Edged, and it bursts out of the gloves. {batter} survives.",
"Shelled behind the stumps. {bowler} has gone very quiet."
],
keeper_miss:[
"Missed stumping! {batter} was miles out. Back in now.",
"The bails stayed put. {batter} gets a let-off.",
"A fumble behind the stumps. {batter} scrambles home.",
"Beaten, out of the crease, and the chance is missed."
],
keeper_runout:[
"Sharp work at the keeper's end. The bails are off. Run out.",
"The throw comes in, the keeper does the rest. Run out.",
"Gloves on the ball, ball on the stumps. Run out.",
"Quick hands behind the stumps. Run out by a whisker."
],
stumped:[
"Stumped. {batter} was out of {batter.his} ground.",
"Down the track, beaten, stumped. {fielder} whips the bails off.",
"Stumped! {fielder} had the bails off before {batter} looked back.",
"{batter} came down the pitch. {fielder} was waiting. Stumped.",
"A lunge, a miss, a keeper. Stumped. {batter} is on the way back.",
"Floated, lunged, stumped. {fielder} tidies up behind {batter}.",
"Stumped. The bat was in the air, the feet nowhere near the crease.",
"Out of the crease and out of luck. {fielder} finishes the job.",
"Down the pitch and beaten. {fielder} does the rest. Quickly.",
"Out of {batter.his} ground, and {fielder} has all the time in the world.",
"{batter} charged. The ball didn't wait. Neither did {fielder}.",
"Beaten in the flight. The bails are off before {batter.he} turns round."
],

stumped_wide:[
"Wide of {batter.him}, and {fielder} has the bails off. Wide, and stumped.",
"{batter} charges, it's wide, and {fielder} stumps {batter.him}.",
"It's a wide, and it's a wicket. Stumped out of {batter.his} ground.",
"Wide of the bat and of the crease. One wide, one stumping.",
"{bowler} fired it wide. {fielder} did the rest. Stumped off a wide.",
"The wide counts. So does the stumping. {batter} has to go."
],
hit_wicket:[
"Hit wicket. {batter} has dismissed {batter.himself}.",
"Hit wicket. The backswing clipped the stumps.",
"Clipped {batter.his} own stumps. {batter} apologises to the bowler.",
"Hit wicket! {batter} checks the bat, then the stumps.",
"{batter} brushes a bail off. Hit wicket.",
"Hit wicket. A rare way to go.",
"{batter} treads on {batter.his} own stumps. Hit wicket.",
"A bail falls. Nobody touched it but {batter}. Hit wicket."
],
free_hit_saved:[
"Would've been out, but it's a free hit. Rules are rules.",
"Out? No. Free hit. {batter} survives.",
"Free hit, so that counts for nothing. {bowler} is crushed.",
"Not out. Free hit. {bowler} can only shrug.",
"Bowled {batter.him}, but it's a free hit. Not out.",
"Caught, but no. Free hit. {batter} keeps {batter.his} face very still.",
"That would have been a wicket. Free hit. {batter} breathes again.",
"{bowler} gets {batter.him} and gets nothing for it. Free hit. Not out."
],
free_hit:[
"Free hit, and {batter} makes it count. Nothing to lose.",
"Free hit. {batter} swings hard.",
"Free hit used properly.",
"Free hit, free runs. Nothing to lose, plenty gained.",
"Free hit, and {batter} goes big. {bowler} checks the crease.",
"{batter} can't be caught or bowled on a free hit. {batter.He} swings.",
"{batter} has a free swing and takes it. {bowler} saw it coming.",
"No fear on a free hit. {batter} clears the front leg and goes."
],

noball:[
"No ball. Over the line by a shoe. Free hit coming.",
"{bowler} oversteps. Free hit. {bowler.He} glares at {bowler.his} own foot.",
"No ball. Out goes the umpire's arm.",
"Front-foot no ball. An extra run and a free swing.",
"No ball. Extra run, free hit. {batter} cracks {batter.his} neck.",
"{bowler} has overstepped. The free hit is next, and {bowler.he} knows it.",
"Over the line. An extra run and a free hit. {bowler} winces.",
"The umpire's arm goes out. A free hit for {batter}.",
"The front foot strays. One extra, and the next ball is free.",
"Over the line, says the umpire. {batter} rubs {batter.his} hands together.",
"{bowler} checks {bowler.his} front foot. Free hit to come."
],
noball_test:[
"No ball. Over the line by a shoe. One extra.",
"{bowler} oversteps. {bowler.He} glares at {bowler.his} own front foot.",
"No ball. The umpire's arm goes out. {bowler} goes back to {bowler.his} mark.",
"Front-foot no ball. An extra run, and a long walk back.",
"Over the line. An extra run. {bowler} winces at the crease.",
"{bowler} has overstepped. One extra.",
"The arm goes out. No ball. {bowler} checks {bowler.his} run-up again.",
"A no ball. One extra. {batter} adjusts a glove and waits."
],
wide:[
"Wide. {bowler} sprays it. Out goes an arm.",
"Wide. Not even the keeper wanted that one.",
"Called wide. One extra.",
"Wide. {bowler} strays too far.",
"That's a wide. {batter} didn't even lift the bat.",
"Wide. A free run to the batting side.",
"{bowler} loses {bowler.his} line. An extra for nothing.",
"Too far away for anyone. The umpire's arms go out. One extra.",
"{batter} watches it go by and waits for the signal. Extra run.",
"Down the leg side, and the arms go out.",
"Too far outside off. One extra, and the ball to be bowled again.",
"Way down leg. The keeper does well to stop it.",
"{batter} leaves it and points. The umpire agrees. One extra.",
"That's sprayed. {bowler} will have to bowl it again."
],
perfect:[
"Perfect timing. The sound alone was worth the ticket.",
"CRACK. Right off the middle. That's the whole point.",
"Middled. Right off the sweet spot.",
"Sweetly struck. The bat barely felt it.",
"Timed to perfection.",
"What a sound off the bat.",
"Out of the middle of the bat. Perfect timing.",
"Perfect. {batter} barely seemed to try.",
"Barely a sound off the bat. That's how you know.",
"Pure timing. {batter} holds the follow-through.",
"Middle of the bat. The ball flew off it.",
"Out of the very middle. Glorious timing."
],

mistimed:[
"Mistimed. Came off the toe of the bat.",
"Not off the middle. {batter} shakes {batter.his} wrists.",
"Scuffed it. Still counts.",
"Off the splice. {batter} checks the bat for damage.",
"Ugly shot, but effective.",
"Didn't time that, but it's runs.",
"Toe-ended, but safe.",
"Off the bottom of the bat and into a gap.",
"The inside half of the bat. The scorebook doesn't ask.",
"Not timed at all, but it's on the board.",
"{batter} gets runs out of a bad shot. Results over style.",
"It squirts away, and they run.",
"Not one for the coaching book, but it scores."
],
mistimed_dot:[
"Mistimed. Off the toe, and it goes nowhere.",
"Off the bottom of the bat. It stops dead.",
"Not off the middle. {batter} shakes the sting out of {batter.his} hands.",
"Toe-ended into the ground. No run in it.",
"Scuffed into the ground. No run.",
"Off the splice and dead at {batter.his} feet. {batter} stares at the bat.",
"The inside half of the bat. Nothing doing.",
"Mistimed, and it dies in the infield. Back {batter.he} goes.",
"{batter} didn't time that. The fielder didn't have to move.",
"A dull sound off the bat. No run.",
"Off the toe to {fielder}. They stay where they are.",
"That came off a part of the bat with no name. No run.",
"Squirted off the bottom of the bat. No run."
],
fifty:[
"Fifty for {batter}. A quick raise of the bat.",
"Half-century. {batter} nods once. That's the celebration.",
"{batter} brings up fifty. A kid in the stand claps the loudest.",
"{batter} gets to fifty and takes a fresh guard.",
"Fifty for {batter}. One wave of the bat. Back to it.",
"That's fifty. {batter} checks the scoreboard, then the field.",
"Half-century for {batter}. {batter.He} takes the applause in silence.",
"{batter} reaches fifty and asks for a new pair of gloves."
],
hundred:[
"A hundred! {batter} raises the bat. Still no expression.",
"Century for {batter}. A superb innings.",
"{batter} gets to a hundred and asks for a drink of water.",
"Three figures for {batter}. The bat goes up for exactly one second.",
"Hundred up for {batter}. The applause goes on and on.",
"{batter} reaches a century and marks {batter.his} guard again.",
"A hundred. {batter} and {batter.his} partner embrace.",
"That's a hundred for {batter}. Thoroughly deserved."
],

ms_fifty:[
"Fifty for {batter}. A polite ripple of applause. {batter.He} nods once.",
"{batter} raises the bat for fifty. The face stays exactly the same.",
"Half-century. {batter} acknowledges the applause.",
"Fifty up for {batter}. The bat goes up to the dressing room.",
"Fifty. {batter} raises the bat to the pavilion.",
"{batter} brings up fifty. Well played.",
"Half a hundred. {batter} wants plenty more.",
"Fifty for {batter}. Warm applause all round."
],
ms_hundred:[
"A hundred for {batter}! Helmet off, bat raised.",
"Century. {batter} raises the bat to every corner of the ground.",
"That's a hundred. {batter} takes it all in.",
"{batter} has a hundred. The crowd is up.",
"Hundred! The helmet comes off and the bat goes up.",
"Three figures for {batter}. A day {batter.he} will remember.",
"A century. {batter} holds the bat up high.",
"{batter} reaches a hundred and looks to the sky.",
"One hundred. {batter} holds the bat up and lets the noise come.",
"There it is. A hundred for {batter}."
],
ms_hundred_fifty:[
"A hundred and fifty for {batter}. {batter.He} has started to enjoy this.",
"And 150. {batter} raises the bat again. The arm knows the way now.",
"{batter} reaches 150. The bowlers have stopped making eye contact.",
"A hundred and fifty. {batter} is in complete control.",
"A hundred and fifty for {batter}. A marathon effort.",
"Another fifty on the hundred. {batter} treats it as routine.",
"That's 150 for {batter}. The bowlers are checking the time.",
"{batter} goes past 150. Relentless."
],
ms_double:[
"Two hundred! {batter} drops to one knee.",
"A double hundred for {batter}. The whole ground is standing.",
"Double century. {batter} finally breaks into a smile.",
"Two hundred! {batter} has batted the bowlers into silence.",
"Two hundred for {batter}. An epic innings.",
"Double hundred. {batter} drops to one knee, then up goes the bat.",
"That's 200 for {batter}. Both arms go up, this time.",
"{batter} has two hundred. The whole ground stands for {batter.him}."
],
ms_two_fifty:[
"Two-fifty for {batter}. At this point the pitch belongs to {batter.him}.",
"Two hundred and fifty. {batter} is still not visibly tired.",
"{batter} reaches 250. The bowlers are out of answers.",
"Two hundred and fifty. The crowd stands again.",
"Two-fifty for {batter}. A remarkable knock.",
"{batter} goes to 250. A huge score.",
"Two-fifty. {batter} raises the bat, again. It's a habit now.",
"Up to 250 for {batter}. A roar, and the bat goes up again."
],
ms_triple:[
"Three hundred! {batter} roars.",
"A triple hundred for {batter}. Grandchildren will hear about this.",
"Three hundred. {batter} kneels and looks to the sky.",
"Triple century. A rare feat.",
"Three hundred for {batter}. History, made with a straight face.",
"{batter} reaches three hundred. The whole ground stands.",
"Three hundred. An innings to remember.",
"A triple century. {batter} allows {batter.himself} both arms in the air."
],

ms_four_hundred:[
"Four hundred! Very few batters have ever made this many.",
"Four hundred for {batter}. The whole ground is on its feet.",
"Four hundred. {batter} drops to one knee and roars.",
"Four hundred in one innings. {batter} will tell people for years.",
"{batter} has four hundred. People will talk about this for years.",
"Four hundred! {batter} has earned both arms in the air.",
"Four hundred for {batter}. The scorer needs a new pencil.",
"A quadruple hundred. The bowlers ran out of plans a long time ago."
],
ms_five_hundred:[
"Five hundred! The biggest score anyone here has ever seen.",
"Five hundred for {batter}. The bowlers would like to go home now.",
"Five hundred runs. {batter} raises the bat again. Still not tired.",
"{batter} reaches five hundred. The crowd is standing again.",
"Five hundred. The scorer has asked for a second scorebook.",
"Five hundred for {batter}. That is a lot of running."
],
ms_six_hundred:[
"Six hundred! {batter} just keeps going.",
"Six hundred for {batter}. The bowlers have tried everything twice.",
"Six hundred runs in one innings. The crowd is up again.",
"{batter} has six hundred. The scoreboard has never shown that.",
"Six hundred. {batter} raises the bat and the bowlers look down.",
"Six hundred for {batter}. The fielders know every blade of grass."
],
ms_seven_hundred:[
"Seven hundred! {batter} is still out there, and still hitting it.",
"Seven hundred for {batter}. The crowd stands again.",
"{batter} reaches seven hundred. The bowlers want a new plan.",
"Seven hundred. {batter} raises the bat to every corner.",
"Seven hundred for {batter}. The scoreboard can barely keep up.",
"Seven hundred runs. Write it down, then check it."
],
ms_eight_hundred:[
"Eight hundred! {batter} has batted the other side out of the game.",
"Eight hundred runs. {batter} raises the bat. The arm must be tired.",
"{batter} reaches eight hundred. The whole crowd has stayed.",
"Eight hundred. The fielders applaud. They have had plenty of practice.",
"Eight hundred for {batter}. Still the same face and straight bat.",
"Eight hundred for {batter}. The crowd is on its feet again."
],
ms_nine_hundred:[
"Nine hundred! {batter} is a hundred short of a thousand.",
"Nine hundred for {batter}. The ground is on its feet again.",
"Nine hundred runs in one innings. Check it twice: it is right.",
"{batter} reaches nine hundred. The bowlers have stopped appealing.",
"Nine hundred. {batter} raises the bat, then takes guard again.",
"Nine hundred for {batter}. One more hundred and it's a thousand."
],
ms_thousand:[
"One thousand! {batter} has a thousand runs in one innings.",
"A thousand runs for {batter}. The whole ground is on its feet.",
"One thousand. {batter} drops to one knee, then the bat goes up.",
"{batter} has a thousand. This innings goes in every record book.",
"A thousand in one innings. The scorer has run out of pages.",
"One thousand for {batter}: four figures in one innings."
],

ms_past_thousand:[
"Another hundred for {batter}. The crowd stands again.",
"And another hundred. {batter} raises the bat, as before.",
"Another hundred for {batter}. The scorer has started a new page.",
"{batter} goes past another hundred. The bowlers have nothing left.",
"Another hundred. {batter} is not out, and not finished yet.",
"One more hundred for {batter}. The applause has not really stopped."
],
ms_maiden_intl_fifty:[
"A first international fifty for {batter}.",
"Maiden fifty for {batter.his} country. The bat goes up to the dressing room.",
"{batter}'s first international fifty. The selectors were right.",
"First fifty in the colours. {batter} raises the bat high.",
"A maiden international fifty. {batter} keeps the face very still.",
"{batter}'s first fifty for {batter.his} country. A proud moment.",
"Fifty on the big stage. {batter} raises the bat to the balcony.",
"International fifty number one for {batter}. {batter.He}'ll want more."
],
ms_maiden_intl_hundred:[
"A maiden international hundred for {batter}!",
"First hundred for {batter.his} country. {batter} holds the bat up a while.",
"{batter}, a hundred for {batter.his} country. Helmet off, down on one knee.",
"Maiden international ton. {batter} drops to one knee.",
"First international hundred for {batter}. The helmet comes off.",
"A hundred for {batter.his} country. {batter} looks up at the sky.",
"{batter} reaches three figures in the colours. The crowd stands.",
"First ton in the colours. {batter} lets the noise wash over {batter.him}."
],
ms_first_hundred:[
"{batter.His} first hundred! {batter} is overjoyed.",
"A maiden century for {batter}. Remember the name.",
"First ever hundred. {batter} raises the bat and keeps it up there.",
"The first hundred of {batter.his} life. {batter} isn't sure where to look.",
"{batter}'s maiden century. {batter.He} looks for {batter.his} family in the stand.",
"A first hundred for {batter}. Thoroughly deserved.",
"Three figures, for the first time. {batter} takes {batter.his} helmet off.",
"{batter.His} first ever century. Down on one knee, then the bat goes up."
],
ms_career_runs:[
"A career landmark for {batter}.",
"{batter} passes a career milestone. The scorer adds a little star.",
"Another career mark for {batter}. Years of work in one number.",
"Another round number in {batter}'s career. The runs add up.",
"A career milestone for {batter}. The numbers keep piling up.",
"{batter} passes another career mark. The scoreboard flashes it.",
"That run takes {batter} past a career landmark. Long service.",
"A career landmark. {batter} raises the bat briefly."
],
ms_three_for:[
"Three for {bowler}. A fine spell.",
"That's three. {bowler} allows the slip cordon one high five.",
"Third wicket for {bowler}. {bowler.He}'s starting to look interested.",
"Three wickets. {bowler} is on top now.",
"{bowler} has three. {bowler.He} asks for the same field again.",
"Three wickets for {bowler}. The captain gives {bowler.him} another over.",
"That's a third for {bowler}.",
"Three down to {bowler}. {bowler.He} wants more."
],
ms_five_for:[
"Five for {bowler}! {bowler.He} holds the ball up to the ground.",
"A five-wicket haul. {bowler} shows the ball to every stand.",
"Five-for! The team-mates come over to {bowler}.",
"That's five for {bowler}. {bowler.He} gets to keep that ball.",
"Five wickets. {bowler} raises the ball to the crowd.",
"A five-for for {bowler}. The ball goes up to the crowd.",
"Five for {bowler}. {bowler.He} holds the ball up to the dressing room.",
"{bowler} has five. A superb spell."
],
ms_ten_match:[
"Ten in the match for {bowler}!",
"Ten wickets in a Test for {bowler}. Remarkable.",
"{bowler} has ten in the match. Outstanding.",
"Ten-for. {bowler} raises the ball, and the whole ground stands.",
"{bowler} has ten in the match. {bowler.He}'ll be telling this one for years.",
"Ten wickets in the game for {bowler}. What a performance.",
"A ten-wicket match for {bowler}. Tired legs, big smile.",
"Ten for the match. {bowler} holds the ball up to the crowd."
],
ms_hat_trick:[
"Hat-trick! {bowler} has three in three. The whole side runs to {bowler.him}.",
"Three in three! {bowler} roars as the team-mates come running.",
"A hat-trick for {bowler}. The fielders run to {bowler.him}.",
"That's a hat-trick! {bowler} roars. First sound out of {bowler.him} all day.",
"Hat-trick! The ball goes up. The side comes running.",
"Three in three for {bowler}. That ball is going home with {bowler.him}.",
"Three wickets, three balls. {bowler} shows the ball to everyone.",
"A hat-trick! {bowler} stands still and lets them come to {bowler.him}."
],
ms_on_hat_trick:[
"{bowler} is on a hat-trick. Everyone in the ground leans in.",
"Two in two. {bowler} on a hat-trick. The slips edge closer.",
"Hat-trick ball. {bowler} at the top of {bowler.his} mark. Deep breaths.",
"On a hat-trick. The crowd is on its feet. {bowler} is very calm.",
"{bowler} has two in two. The new {batter.man|batter} walks out very slowly.",
"A hat-trick ball coming. The fielders crowd in. {bowler} waits.",
"Two in two for {bowler}. The crowd is counting with {bowler.him}.",
"On a hat-trick. {bowler} walks back to {bowler.his} mark. Every eye goes too."
],
ms_debut:[
"{batter} on debut. A big day.",
"A debut for {batter}. {batter.He} has polished {batter.his} boots twice.",
"{batter}'s first game at this level. {batter.He} looks entirely unfazed.",
"Debut day for {batter}. {batter.He} looks calm.",
"First game for {batter}. {batter.He} got to the ground three hours early.",
"A debut for {batter}. The shirt still has its fold lines.",
"{batter} makes {batter.his} debut. The family has taken a whole row.",
"Debut for {batter}. {batter.He} walks out looking confident."
],

ms_cap:[
"The cap for {batter}. A proud moment.",
"Capped. {batter} pulls it on. A tiny nod.",
"{batter} gets {batter.his} cap. The team is round {batter.him}.",
"A cap for {batter}. {batter.He} touches the badge.",
"Cap presented. {batter} puts it straight on.",
"The cap for {batter}. {batter.He} will keep it for life.",
"The team in a circle. {batter} gets the cap.",
"Capped. {batter} pulls it on. The team applauds."
],



ms_cap_great:[
"{fielder} wore this cap for years. Now {batter} has one.",
"A few words from {fielder}. {batter} listens to every one.",
"{fielder} was one of the best. Now {batter} gets {batter.his} chance.",
"{fielder} keeps the speech short. The cap does the talking."
],
ms_cap_captain:[
"Everyone in this ring has had this day. Now it is {batter}'s turn.",
"A few words from {fielder}. {batter} listens to every one.",
"{fielder} keeps it short. {batter} will keep this cap for life.",
"The whole side gathers round {batter}. Play starts after this."
],

ms_cap_num:[
"{batter} is the {nth} player to win this cap.",
"{batter} becomes the {nth} player to wear this cap.",
"A cap to keep for life. {batter} is the {nth} player to get one."
],

ms_cap_card:[
"{batter} was capped this morning. A proud day.",
"Capped before play. The cap is slightly too big.",
"{batter} got {batter.his} cap this morning.",
"Capped before play. Family in the stand."
],
ms_final_won:[
"{team} are champions! The team-mates come running.",
"Champions! A roar, then the arms go up.",
"{team} win the final! The crowd is up.",
"A final won for {team}! Wild celebrations.",
"{team} win the final! The whole ground roars.",
"Champions. {team} have done it, and the crowd lets them know.",
"A final won. {team} will remember this one for a long time.",
"{team} are champions. A few tears out there."
],
ms_series_won:[
"Series to {team}!",
"{team} take the series. The tour diary gets a happy ending.",
"Series won. The team-mates come over to celebrate.",
"{team} have the series. A long night of celebrating ahead.",
"{team} win the series. A deserved result.",
"Series sealed for {team}. Big grins all round.",
"The series belongs to {team}. A roar, then the arms go up.",
"{team} take the series. The crowd gets loud."
],


ms_honours_hundred:[
"A hundred for {batter}. {batter.His} name goes on the honours board here.",
"{batter} makes the honours board. On paper, until it is painted."
],
ms_honours_five_for:[
"Five for {bowler}. {bowler.His} name goes on the honours board here.",
"{bowler} makes the honours board. On paper, until it is painted."
],
intro_fast:[
"{bowler} marks out a long run. This will be quick.",
"{bowler} to bowl. Genuinely quick.",
"Pace from {bowler}. The keeper takes two steps back.",
"{bowler}, fast and aggressive.",
"Here's {bowler}. Quick arm, hits the deck hard.",
"{bowler} takes the ball. The slips take a step back.",
"Here comes {bowler} off a long run.",
"{bowler} into the attack. The keeper's gloves will sting.",
"Here's {bowler}, charging in.",
"{bowler} comes on. The batter checks {batter.his} helmet strap.",
"{bowler} into the attack. Watch the speed gun.",
"{bowler} has the ball. The slips have gone back a yard.",
"{bowler} at the top of {bowler.his} mark. The umpire tucks {umpire.his} elbows in.",
"{bowler} paces out the run-up, then adds two steps for luck.",
"Here's {bowler}. Pace and bounce to come.",
"{bowler} takes the ball. Expect some short stuff.",
"Quick stuff from {bowler}. Helmets on."
],
intro_medium:[
"{bowler} into the attack. Medium pace, tight lines.",
"{bowler} with the ball. Looks for a bit of wobble.",
"Medium pace from {bowler}. Accurate.",
"{bowler} on. Steady medium pace.",
"{bowler} to bowl. Looking for swing and seam.",
"{bowler} to bowl. Line, length, and no fuss whatsoever.",
"Here's {bowler}. Gentle pace. The batters look interested.",
"{bowler} comes on. {bowler.He}'ll land it on a coin all day.",
"{bowler} on. Wobbly seam, honest pace.",
"{bowler} to bowl. {bowler.He}'ll hit the same spot over and over.",
"Here's {bowler}. Medium pace, good control.",
"{bowler} has the ball. Nothing fancy. Nothing loose, {bowler.he} hopes.",
"{bowler} on. Not quick, but very persistent.",
"{bowler} on. Medium pace and a lot of patience.",
"{bowler} to bowl. Steady pace, with a plan behind it.",
"Here's {bowler}. Hits the deck, hits the seam, hits the same spot.",
"{bowler} comes on. The batters were hoping for someone quicker."
],
intro_spin:[
"Spin from {bowler}. Short run-up, long stare.",
"{bowler} tosses it up. Plenty of air.",
"Here's {bowler}, twirling the ball in {bowler.his} fingers.",
"{bowler} brings on the spin. The keeper stands up.",
"{bowler} to bowl. Slow and loopy.",
"{bowler} gives the ball a flick. The field comes in close.",
"Spin, from {bowler}. Three steps and a lot of thinking.",
"{bowler} wants to bowl. Slow through the air, quick to appeal.",
"{bowler} on. A short run and a lot of flight.",
"{bowler} to bowl. The keeper comes right up to the stumps.",
"{bowler} has the ball. Slow through the air.",
"The fielders creep in. Here's {bowler}.",
"Spin from {bowler}. Every ball a small puzzle.",
"{bowler} on. Flight and dip.",
"Here's {bowler}, spinning the ball from hand to hand.",
"{bowler} brings the field in. Silly point puts a helmet on.",
"Spin now. {bowler} walks back four paces and has a think."
],
result_win:[
"Chased it down. A good win.",
"Target reached. {team} win it.",
"{team} win the match.",
"A well-earned win for {team}.",
"That's the game. {team} take it.",
"Job done. {team} shake hands and head for the showers.",
"A win. {team} celebrate together.",
"{team} have won the match."
],
result_lose:[
"Lost. {team} pack the kit bags quietly.",
"{team} came up short this time.",
"Defeat. Plenty to work on.",
"That's a loss. A tough one to take.",
"Beaten. {team} walk off with a lot to think about.",
"Lost. A quiet changing room.",
"Not today. {team} shake hands."
],





result_lose_close4:[
"{short} short. One boundary in the last over would have done it.",
"{runs} short. One four was all it needed.",
"So close: {short} short. One more four and it was won.",
"{short} short at the end. Next time that four comes."
],
result_lose_close6:[
"{short} short. One six in the last over would have done it.",
"{runs} short. One big hit would have won it.",
"So close: {short} short. One six and it was won."
],
result_lose_lastwkt:[
"All out, {short} short. The last pair nearly got there.",
"Bowled out {runs} short. So nearly.",
"{short} short when the last wicket fell. That close."
],
result_lose_collapse:[
"{wkts} wickets for {score}. That was the match.",
"The game turned when {wkts} wickets fell for {score}.",
"{wkts} wickets went for {score}. Hold firm there next time."
],
result_lose_heavy:[
"Outplayed today. Their total was too many.",
"A long way short today. They were the better side.",
"Well beaten. Back to the nets, then try again."
],
result_lose_slow:[
"{wkts} wickets in hand at the end. The runs came too slowly.",
"Wickets left over and runs still needed. Go harder earlier next time.",
"Plenty of wickets left, not enough runs. The early overs cost it."
],
result_lose_allout:[
"All out with {need} still needed. The wickets kept falling.",
"Bowled out, {short} short. One more partnership would have done it.",
"All out, {runs} short. Too many wickets went."
],
result_tie:[
"Tied. Neither side could find a way to win.",
"Scores level. A tie.",
"A tie. Rare, and dramatic.",
"Dead level. The scorers check their sums twice. Still level.",
"A tie. Two teams, one score.",
"Level. Exactly level. The scorers check again. Still level.",
"A tie. {team} don't know whether to clap or sit down.",
"A tie. Both sides walk off with a share of it."
],
result_nets:[
"Nets done. Good session.",
"Session over. Pack the bat away.",
"That'll do. Same time next week.",
"Session done. The nets can have the rest of the day off.",
"That's the nets for today.",
"Nets over. The bowling machine gets a rest.",
"Done for today. Kit away.",
"That's enough nets. The ball has had a long day too."
],

heating_up:[
"Two in a row. {batter} is getting warm.",
"Back-to-back boundaries for {batter}.",
"{batter} is heating up.",
"Two in a row. {batter} is finding the rope.",
"{batter} has found the gaps, and {batter.he}'d like more of them.",
"Two on the bounce. The bowlers are starting to look at each other.",
"Back-to-back for {batter}. The field moves back a step.",
"{batter} is warming up nicely.",
"Two on the trot. {bowler} looks at {bowler.his} captain for help.",
"Two in a row. {batter} has worked something out.",
"{batter} has the range. {bowler} has a problem.",
"Two boundaries running. The crowd sits up."
],
on_fire:[
"{batter} is ON FIRE.",
"ON FIRE. {batter} is seeing it big.",
"{batter} is on fire. Everything is going to the rope.",
"Three in a row. {batter} is officially on fire.",
"{batter} is on fire. The captain needs ideas.",
"{batter} is on fire. The fielders are standing well back.",
"On fire. {bowler} has stopped looking at the scoreboard.",
"{batter} is ON FIRE. {bowler} has no answer.",
"{batter} is on fire. The bowlers want no part of it.",
"On fire. {batter} is batting in a different match to everyone else.",
"{batter} is ON FIRE. Hitting it cleanly.",
"On fire. {batter} could do this with a stump."
],
fire_extended:[
"Still on fire. {batter} keeps going.",
"{batter} keeps the flame going. {bowler} has tried every length.",
"More fuel on the fire. {bowler} is struggling.",
"Still blazing. {batter} isn't stopping for anyone.",
"Another log on the fire. {bowler} needs a new plan.",
"The fire rages on. The square leg umpire takes a step back.",
"Still burning. {batter} isn't slowing down.",
"The fire carries on. {bowler} would like a word with {bowler.his} captain.",
"Still on fire. Nothing is working for {bowler}.",
"The fire spreads. {batter} is not taking requests.",
"Still burning. The field is now mostly on the rope."
],
fire_out:[
"And the fire's out. {batter} looks mildly relieved.",
"Flame extinguished. Back to ordinary batting.",
"The fire goes out. {bowler} breathes for the first time.",
"Fire's out. {batter} cools down.",
"The heat dies down. {batter} goes back to nudging and nodding.",
"Fire's out. Back to basics for {batter}.",
"The fire's out. {bowler} allows {bowler.himself} a breath.",
"Back to normal. {batter} goes back to pushing singles."
],

eye_settling:[
"{batter} is settling in.",
"Settling. {batter} has worked out the pace of the pitch.",
"{batter} is starting to look at home.",
"The eye's warming up.",
"{batter} is getting a feel for it.",
"Settling in. {batter} has stopped checking the scoreboard.",
"{batter} nods at the pitch, starting to settle.",
"Getting there. {batter} looks more comfortable.",
"{batter} is seeing it better now.",
"{batter} has had a look. Now {batter.he}'d like a go.",
"Feet moving now. {batter} is settling.",
"{batter} is getting the pace of it. The bowler notices first."
],
eye_set:[
"{batter} is set, and looking good.",
"Set. {batter} is seeing the ball early and clearly.",
"{batter} is in. {bowler} has noticed and would rather not.",
"Well set now. {batter} is in control.",
"{batter} is set. The fielders have started having quiet words.",
"Set. {batter} is batting with real confidence.",
"{batter} has {batter.his} eye in. The fielders look worried.",
"Set. The ball looks big to {batter} now.",
"{batter} is set. The fielders are standing a little deeper.",
"Set now. {batter} is picking the length early.",
"{batter} has the measure of the pitch."
],
eye_zone:[
"{batter} is in the zone.",
"In the zone. Total concentration from {batter}.",
"{batter} is seeing it early.",
"In the zone. {bowler} can't find a way past.",
"Locked in. A phone rings in the crowd. {batter} doesn't hear it.",
"In the zone. {batter} hasn't put a foot wrong.",
"{batter} is in the zone. Totally settled.",
"In the zone. {batter} is reading it early.",
"{batter} is in the zone. Superb concentration.",
"{batter} is in the zone. The ball seems to arrive in slow motion.",
"In the zone. {batter} is two moves ahead of everybody.",
"{batter} is in the zone. Even the umpire has gone quiet."
],
eye_down:[
"{batter} has lost the thread a bit. Happens to the best of us.",
"That one rattled {batter}. The confidence takes a knock.",
"{batter} looks less sure now.",
"Bit of a wobble. {batter} is looking for {batter.his} confidence.",
"The eye flickers. {batter} isn't seeing it as well.",
"{bowler} has got into {batter}'s head.",
"{batter} is back to square one.",
"Less certain now. {batter} is struggling."
],
eye_new:[
"Fresh start for {batter}. The eye needs a moment.",
"{batter} is starting over.",
"New eyes. {batter} needs time.",
"{batter} starts again.",
"Back to scratch. {batter} takes guard again.",
"{batter} will need a few balls to settle. {batter.He}'s in no rush.",
"The eye's gone. {batter} has to start again.",
"{batter} is fresh. Needs a few balls."
],

callout_threads_gap:[
"Threads the gap. {batter} finds the hole.",
"Through the gap, all along the ground. Four.",
"Threaded. {fielder} had a lovely view of it going past.",
"Along the carpet. The gap was there. {batter} found it.",
"Threads the needle. The gap was there for about a second.",
"Between two fielders and gone.",
"Along the ground, into the gap, over the rope. Tidy.",
"Threads the gap. {bowler} looks at the field.",
"{batter} placed that perfectly."
],
callout_sweetly_placed:[
"Sweetly placed. Two runs, no fuss, no mess.",
"{batter} put it exactly where the fielders weren't.",
"Sweetly timed into the gap. They'll jog two. They do.",
"Placed. {batter} leans on it and they come back for the second.",
"Placed precisely by {batter}.",
"Sweetly placed. {fielder} can't get there.",
"Into the space, back for two. Sensible.",
"{batter} is picking the gaps at will."
],
callout_hard_running:[
"Hard running. Three. {batter} will feel that tomorrow.",
"Hard running between the wickets.",
"They've run three. Superb running.",
"Hard running. Three runs.",
"{batter} ran hard all the way.",
"Hard yards. Three runs.",
"Both batters are breathing hard.",
"They turn for the third. {fielder}'s throw is too late."
],

ran_after:[
"Well placed. {fielder} had a long way to go.",
"Good, alert running from both of them.",
"Into the gap. {bowler} wanted a fielder there.",
"The throw comes in. They were home long before it arrived.",
"Nicely placed by {batter}. {bowler} looks at the field again.",
"Placed precisely by {batter}.",
"Good running. Neither of them was in any danger.",
"{batter} keeps the scoreboard moving."
],

rhythm_build:[
"{batter} is ticking it over. Nice and steady.",
"Rhythm building. Runs off every ball.",
"Another one. {batter} is finding a groove.",
"Keeps the board moving. {bowler} keeps {bowler.his} thoughts to {bowler.himself}.",
"Scoring every ball. {batter} is on a little run.",
"Nice rhythm from {batter}.",
"{batter} keeps it ticking. Singles, twos, whatever's going.",
"In rhythm. The crowd is clapping along.",
"Ones and twos. {batter} is keeping the scorer busy.",
"{batter} keeps the board ticking.",
"Run, run, run. {bowler} can't find a dot anywhere.",
"{batter} is scoring off everything. Small things, often.",
"No dots lately. {bowler} has noticed.",
"{batter} keeps turning the strike over. Very hard to bowl to.",
"The runs keep coming. {bowler} needs a dot.",
"Busy batting. {batter} is never still."
],
rhythm_hot:[
"{batter} is on a roll.",
"Every ball's going somewhere. {bowler} has run out of ideas.",
"Rhythm. {batter} is scoring off everything.",
"Runs off every ball. The crowd is up.",
"{batter} is flowing. The captain has run out of field changes.",
"Relentless. {bowler} can't stop the runs.",
"The runs keep coming. {batter} hasn't seen a dot in ages.",
"Hot streak. The scoreboard is racing along."
],
rhythm_max:[
"Ten scoring balls in a row from {batter}.",
"Maximum rhythm. {batter} is in a place of pure tonk.",
"Ten on the trot. {bowler} can't buy a dot.",
"{batter} can't stop scoring.",
"Ten in a row. Superb batting.",
"Peak rhythm. {batter} is in total control.",
"Unstoppable. {batter} scores off every ball.",
"Top of the rhythm. The scorer can't keep up."
],
rhythm_break:[
"And breathe. The rhythm is broken.",
"That's the streak over.",
"{bowler} breaks the spell. {bowler.He}'s very pleased with {bowler.himself}.",
"The run ends. A dot at last.",
"Rhythm gone. Back to square one.",
"{bowler} finally finds a dot. Celebrates like it's a wicket.",
"The rhythm stops. {bowler} enjoys the dot.",
"No run. {batter} was enjoying that. {bowler} was not.",
"A dot. The streak is over for now.",
"{bowler} has stopped the flow.",
"That's the run ended. {batter} looks at the pitch, then the sky.",
"Nothing off that one. {bowler} allows {bowler.himself} a small smile."
],
rival_intro:[
"{bowler} is here. This is personal.",
"Here comes {bowler}. You have both been waiting for this one.",
"{bowler} marks out the run-up. Old grudges, new ball.",
"{bowler} to bowl. The crowd goes quiet. They know the history.",
"The rival has the ball. {bowler} has been looking forward to this.",
"{bowler} again. {bowler.He} remembers last time. So do you.",
"Here is {bowler}, your old rival.",
"{bowler} on to bowl. The handshake earlier was very short."
],

save_boundary:[
"{fielder} leaps and palms it back. One run. Great save.",
"Over the rope? Not with {fielder} there.",
"{fielder} flies at the rope and swats it back in.",
"That was six. {fielder} disagreed with {fielder.his} whole body.",
"Saved on the line by {fielder}.",
"Six all day, until {fielder} got there.",
"{fielder} hangs in the air and palms it back. Saved.",
"A leap at the rope. {batter} stares at {fielder}. Long stare.",
"{fielder} sends it back from the rope."
],
save_relay:[
"{fielder} tips it back to a team-mate. Teamwork.",
"Juggled at the rope, flicked back, gathered. Six, cancelled.",
"{fielder} keeps it in and a team-mate gathers.",
"A relay on the rope. Brilliant fielding.",
"Rope, leap, flick, gather. High fives all round. Not for {bowler}.",
"{fielder} palms it in for a team-mate to collect.",
"That's a relay save. Superbly done.",
"{fielder} flicks it to a mate mid-air. Six becomes a single."
],
save_dive:[
"{fielder} dives full length on the rope. Grass stains. Saved.",
"Four? {fielder} slides in to stop it.",
"A full-length dive at the rope. {fielder} will feel it tomorrow.",
"Kept in by a fingertip. Brilliant from {fielder}.",
"{fielder} hurls {fielder.himself} at it. The ball never reaches the rope.",
"Diving stop on the line. {batter} looks at the umpire. No.",
"That was four until {fielder} took it personally.",
"{fielder} drags it back off the cushion. Just the one."
],
save_missed:[
"{fielder} leaps. Not quite. Six. {fielder.He} lands in a heap.",
"Fingertips. Not enough of them. Six.",
"{fielder} goes for it at the rope. Not quite.",
"A huge leap, just short. Six.",
"Just over the fingers. Six. The fence takes the hit.",
"{fielder} timed the jump. {batter} timed the shot better. Six.",
"So close. Six. {fielder} was nearly there.",
"The leap was good. The shot was better. Six."
],
heat_streak:[
"Three in a row. The captain sends a {bowler.man|fielder} back.",
"That's three. The fielding side has noticed.",
"Another one sails. The deep fielders start stretching.",
"Three perfect lofts. {bowler} asks for a {bowler.man|fielder} on the rope.",
"{batter} is seeing it big. Another {bowler.man|fielder} goes back.",
"Three straight. The captain moves the field again.",
"{batter} has three of them. More {bowler.men|fielders} go to the rope.",
"Third one. The deep fielders get ready."
],
field_back:[
"The field goes back. {batter} has been warned.",
"Men on the rope now. {bowler} is running out of ideas.",
"The captain waves everyone back. {batter} waves back.",
"Fielders retreat to the rope.",
"Two more on the rope. The ring is thin now.",
"The captain stops attacking and starts hoping.",
"Deep fielders everywhere. {batter} counts them.",
"The field goes back. Respect for {batter}."
],
plan_wide_yorkers:[
"{bowler} goes full and wide.",
"Wide yorkers now. {bowler} has given up on the stumps.",
"{bowler} aims right at the wide line.",
"Full and wide. {bowler} wants {batter} reaching for it.",
"The wide-yorker plan. Fine margins.",
"{bowler} hides it outside off.",
"{bowler} goes wide of off and full. {batter} has to reach.",
"Full and outside off stump. {bowler} wants {batter.him} reaching."
],
plan_bouncers:[
"{bowler} digs it in. The short-ball plan.",
"Bouncers now. {batter} has to be ready.",
"{bowler} bangs it in short.",
"The short-ball test for {batter}.",
"{bowler} goes short. The helmet badge gets a workout.",
"Short and hostile from {bowler}.",
"{bowler} pitches it short again. {batter} gets the message.",
"Short stuff from {bowler} now. The helmet will earn its money."
],
plan_slower:[
"Slower ball from {bowler}.",
"{bowler} takes the pace off.",
"Off-pace stuff now. {bowler} wants {batter} early on it.",
"{bowler} rolls the fingers. The ball arrives next week.",
"A slower one. {bowler} is mixing it up.",
"{bowler} varies the pace. Hard to time.",
"{bowler} starts taking pace off. {batter} must wait for it.",
"Change of pace from {bowler}. The timing goes out the window."
],
test_leave:[
"Left alone outside off.",
"{batter} shoulders arms.",
"Leave. Disciplined.",
"Outside off, ignored. Good judgement.",
"Another leave. {batter} has packed for a long stay.",
"{batter} lets it go. The keeper takes it.",
"Watched carefully and left.",
"Leave. {bowler} wanted a nibble. {bowler.He} got a raised bat.",
"{batter} knows where {batter.his} off stump is. That one wasn't near it.",
"Bat high, ball gone. The slips settle back into their crouch.",
"{batter} lets it go. Patient batting.",
"Another one left alone. The keeper is doing all the work today.",
"Through to the keeper. {batter} doesn't move the bat.",
"{batter} raises the bat high and lets it pass.",
"Nothing doing. {batter} lets it pass and taps {batter.his} crease."
],
test_defence:[
"Dead bat. Perfectly defended.",
"Forward defence. Soft hands.",
"{batter} smothers it.",
"Defended. Stubborn batting.",
"Back and across, dead bat. Test cricket, everyone.",
"Blocked. The ball stops at {batter.his} feet.",
"{batter} kills it on the pitch.",
"Solid. {bowler} might need another plan."
],
test_discipline:[
"{batter} has settled in. The edges have gone quiet.",
"Judging the line beautifully now. {bowler} needs a new idea.",
"{batter} knows where {batter.his} off stump is. That's half of Tests.",
"Leaving well, blocking better. An innings is being built.",
"Discipline. {batter} is making {bowler} bowl to {batter.him}.",
"The good balls get respect. The bad ones get punished.",
"{batter} has the measure of it. The slips look bored.",
"Settled. {bowler} is struggling to find a way through."
],
test_vigil:[
"Another hundred balls. {batter} has started to own the crease.",
"{batter} has been out there a while.",
"Long vigil. {bowler} is starting to take it personally.",
"Another hour survived. {batter} looks good for a week.",
"{batter} is building an innings, brick by brick.",
"The scoreboard ticks over. {batter} doesn't care. {batter.He}'s staying.",
"Patience. {batter} is batting time.",
"Still there. {batter} has batted through two drinks breaks."
],

test_tiring:[
"{batter}'s concentration is wandering.",
"Long innings. {batter} blinks more than {batter.he} used to.",
"{batter} is tiring. The bowlers can smell it.",
"Heavy legs. {batter} leans on {batter.his} bat between balls.",
"{batter} has faced a lot of balls. It shows.",
"A yawn from {batter}. {bowler} takes it as a compliment.",
"Focus fading. {batter} reads the scoreboard twice.",
"{batter} needs a rest."
],
test_pressure:[
"Six dots in a row. {bowler} has found {bowler.his} spot.",
"The squeeze is on. {batter} is going nowhere, slowly.",
"Dot, dot, dot. {bowler} bowls at the same blade of grass.",
"{batter} is stuck. The fielders creep in for a closer look.",
"No runs. {bowler} goes after the weakness.",
"The pressure builds. {batter} pats the pitch for comfort.",
"Nothing doing. {bowler} has {batter} tied down.",
"The scoreboard has stopped."
],
test_break:[
"Back after the break. {batter} had tea and a think.",
"Back after the dinner break. {batter} has eaten and had a think.",
"Fresh from the interval. {batter} looks more awake.",
"Back out. {batter} had a sandwich and looks the sharper for it.",
"After the break, {batter} has {batter.his} eye back.",
"The interval did {batter} good.",
"Play resumes. {batter} looks rested.",
"Back from the interval. {batter} takes guard all over again.",
"Back from the break. {batter} marks {batter.his} guard again.",
"Play resumes. {batter} has had a sit-down and a word with {batter.himself}."
],
test_new_day:[
"A new day. {batter} slept on it and came back sharp.",
"Day starts. {batter} looks fresh. The bowlers look the same.",
"Morning. {batter} has reset everything but {batter.his} expression.",
"New day, clean slate. {batter} takes guard like it's day one.",
"Overnight rest done. {batter} looks alert.",
"Good morning from the middle. {batter} is wide awake.",
"A new day, under lights again. {batter} slept in.",
"Afternoon start, floodlights later. {batter} looks rested."
],

m_farewell:[
"A guard of honour for {batter}. {batter.He} pretends not to notice.",
"{batter} walks out one last time. Both sides applaud.",
"The whole side lines up for {batter}. Even the bowler claps.",
"One last walk for {batter}. The crowd stands. {batter.He} nods once.",
"{batter}'s last match. A guard of honour.",
"They line up for {batter}. An emotional moment.",
"Both sides clap {batter} to the crease. {batter.He} walks a little faster.",
"A final innings for {batter}. The applause starts early and stays."
],
m_rival_bowl:[
"Here {bowler.he} is. {bowler} wants {batter}. Everyone knows it.",
"{bowler} has the ball. {batter} has history with {bowler.him}.",
"The rival is on. {bowler} marks out {bowler.his} run-up.",
"{bowler} versus {batter}. The crowd leans in.",
"{bowler} to {batter}. They have met before. It was not friendly.",
"Enter {bowler}. {bowler.He} has been looking forward to this.",
"{bowler} gets the ball. {batter} gets that look. Here we go.",
"The rival has the ball. {bowler} has not forgotten {batter}."
],
m_rival_bat:[
"The rival walks in. {bowler} has a plan for {batter}.",
"{bowler} gets {batter}. A big contest.",
"Here is {batter}. {bowler} has been waiting for this one.",
"{batter} takes guard and stares at {bowler}. A long stare.",
"{batter} versus {bowler}, once again.",
"{batter} is in. {bowler} rolls {bowler.his} shoulders. Here we go.",
"{batter} takes guard. {bowler} has thought about this moment.",
"Old friends, old enemies. {batter} against {bowler} again."
],
m_rival_xi:[
"And {batter} is in their XI. You two have unfinished business.",
"Look who's playing: {batter}. This should be civil. It won't be.",
"{batter} is out there too. The rivalry gets a new chapter.",
"{batter} walks out with them. This will be interesting.",
"{batter} is in the side today. This one's personal.",
"Spotted in their XI: {batter}. The rivalry is back on.",
"{batter} plays today. Watch this contest.",
"Their XI has {batter} in it. You've both been waiting for this."
],

m_walkout:[
"Here they come. The players walk out.",
"Out they walk to warm applause.",
"The players are out. The crowd claps. The pigeons leave.",
"Out onto the field. Caps on, sleeves rolled.",
"And the teams walk out. {team} look ready.",
"Out they come, past the pavilion.",
"Here come {team}, spreading out to their spots. Here we go.",
"The fielders jog out. One does a stretch for the cameras."
],
m_flyover:[
"Welcome to {team}. Full house, mild weather.",
"A lovely day at {team}. The pitch looks good.",
"{team} from above. Every seat taken.",
"Good evening from {team}. The lights are on. The crowd is in.",
"{team}. The groundsman says it'll play true.",
"Here we are at {team}. Play is about to start.",
"{team} from the air. The square is neat. The outfield is huge.",
"Welcome to {team}. The stands are filling. The pitch is waiting."
],


m_flyover_day:[
"Afternoon at {team}. The pitch has been rolled. Twice.",
"{team} by day. Every seat taken.",
"Good afternoon from {team}. The groundsman looks smug.",
"{team}, mid-afternoon. A good day for cricket.",
"Daylight at {team}. Short shadows. Long day ahead.",
"{team} in the daytime. The flags flap. The groundsman watches.",
"A day game at {team}. A big crowd in.",
"Daytime at {team}. Everybody is here."
],
m_flyover_dusk:[
"Evening at {team}. The light is going. The crowd isn't.",
"Good evening from {team}. The lights will be on soon.",
"{team} at day's end. The players are only starting.",
"Twilight at {team}. The bats are out.",
"Dusk at {team}. The floodlights are warming up.",
"{team} in the evening light. Long shadows, tired legs.",
"Evening at {team}. The lights flicker on, one tower at a time.",
"Last light at {team}. The ball will be hard to pick up."
],
m_flyover_night:[
"{team} under lights. A big crowd in.",
"Under lights at {team}. Every player has four shadows.",
"{team} after dark. The lights hum.",
"Night cricket at {team}. Lights on.",
"Night at {team}. Four towers of light and a full house.",
"{team} at night. The outfield glows. The crowd is loud.",
"Lights blazing at {team}. The night belongs to the batters.",
"A night game at {team}. The atmosphere is building."
],
m_flyover_sunny:[
"Blue sky over {team}. Sun cream on.",
"Sunshine at {team}. Flat pitch. Worried bowlers.",
"Clear skies over {team}. A good day to bat.",
"Bright sun at {team}. The bowlers squint. The batters grin.",
"{team} in the sunshine. Hats on. Collars up.",
"Not a cloud over {team}. The pitch will be a road.",
"Sun out at {team}. A batting day.",
"A sunny one at {team}. The ice-cream stall has a long queue."
],
m_flyover_hot:[
"{team} is baking. The fielders queue for the shade.",
"A hot one at {team}. Plenty of drinks breaks.",
"{team} at dusk, still roasting.",
"Hot night at {team}. Shirts soaked already.",
"{team} is sweltering. The drinks break can't come soon enough.",
"Hot at {team}. The bowlers have asked for shorter run-ups.",
"A scorcher at {team}. Nobody is wearing a sweater.",
"{team}, and the heat is the story. Water all round."
],
m_flyover_humid:[
"Thick air at {team}. The ball will swing. Shirts will stick.",
"Humid at {team}. Good for swing.",
"{team}, close and sticky.",
"Muggy at {team}. The ball will talk. The batters won't like it.",
"{team} is steaming. Shirts are wet before a ball is bowled.",
"Heavy air at {team}. The swing bowlers can't wait to start.",
"Close and clammy at {team}. Towels are being passed around.",
"Humid at {team}. The ball should move. The bowlers are smiling."
],
m_flyover_grey:[
"Grey skies over {team}. The seamers try not to smile.",
"{team} under low cloud. Swing weather. Everyone knows.",
"Heavy cloud at {team}. The openers check the forecast.",
"Overcast at {team}. The seamers have been waiting for this.",
"{team}, gloomy and still. The openers will earn their runs.",
"Dull and damp at {team}. The ball will do a bit.",
"Grey over {team}. The batting coach is pacing.",
"Low cloud at {team}. The ball should move around."
],
m_flyover_rain:[
"Rain at {team}. The covers are on standby.",
"Wet at {team}. The umpires are having a meeting.",
"{team}, damp and drizzly.",
"Drizzle at {team}. The umpires have their hands out, checking.",
"Rain about at {team}. The covers are folded on the boundary.",
"{team} is wet. The groundstaff are ready.",
"Showers around {team}. Everyone has one eye on the sky.",
"Damp at {team}. The players walk out with their collars up."
],
m_flyover_dew:[
"Lights on at {team}. Dew later. Spinners, bring a towel.",
"Night at {team}. The dew is coming. The bowlers know it.",
"{team} after dark. Later on, the ball will be wet.",
"{team} under lights. The dew will come. Bowlers, keep a towel.",
"A night game at {team}. Wet ball later. Spinners beware.",
"Lights up at {team}. The grass will be wet by the end.",
"Night falls on {team}. The dew is on its way. Grip matters.",
"Under the lights at {team}. Dew will help the chasers."
],


m_potm:[
"Player of the Match: {batter}.",
"The Player of the Match is {batter}. Well deserved.",
"Award to {batter}. {batter.He} thanks the team.",
"{batter}, Player of the Match. A short speech. Very short.",
"{batter} is Player of the Match. Very formal handshakes."
],


m_potm_trophy:[
"The trophy goes up. {batter.He} has earned this one.",
"{batter.He} holds the trophy up for the cameras. A big grin.",
"Up goes the trophy. A big cheer from the stands.",
"A trophy for the cabinet. {batter.He} will find room for it."
],
m_potm_cheque:[
"A giant cheque. It will not fit in the car.",
"The big cheque. The real one comes in the post.",
"{batter.He} holds up the giant cheque. The bank will want a smaller one.",
"A giant cheque for {batter}. {batter.He} grins at the size of it."
],
m_potm_medal:[
"The medal goes up to the stand. {batter.He} has earned it.",
"A medal and a firm handshake. A day to remember.",
"{batter.He} holds the medal up for the stand to see.",
"A medal on its ribbon. {batter.He} will keep this one."
],
m_potm_cert:[
"A certificate. It is going on the fridge.",
"A certificate from the school. One to keep.",
"A certificate in a frame. Mum will want it on the wall.",
"{batter.He} shows the certificate to the stand. Well deserved."
],

m_spirit_walk:[
"{batter} walks. The umpire said not out. {batter.He} did not wait.",
"Not given, and {batter} walks anyway. Proper cricket.",
"{batter} tucks the bat under {batter.his} arm and goes. Respect.",
"The finger never came. {batter} walked anyway.",
"{batter} knew {batter.he} hit it. Off {batter.he} goes. The crowd stand.",
"A walker. {batter} does not wait for anybody's finger.",
"Not out, says the umpire. Out, says {batter}. {batter.He} walks.",
"{batter} walks. The umpire looks grateful, then embarrassed."
],
m_spirit_stay:[
"{batter} stays put. The umpire said not out. That will do.",
"{batter} is going nowhere. The fielders are not amused.",
"Not given. {batter} looks at the sky, then at nobody.",
"{batter} stands {batter.his} ground. The crowd have an opinion.",
"{batter.He} hit that. {batter} is staying anyway. Bold.",
"{batter} stays. The keeper has a lot to say about it.",
"The umpire missed it. {batter} is not helping {umpire.him}.",
"{batter} re-marks {batter.his} guard. Very slowly. Very deliberately."
],



m_runon:[
"That's the win. {team} run on to meet the two of them.",
"Won it. The {team} dressing room comes running out.",
"{team} have won it. Here comes the rest of the side.",
"That's the match. {team} pour on to the field.",
"The winning runs. {team} come out of the pavilion to share it.",
"{team} win it. The rest of the side come out to join them."
],
m_runon_pair:[
"That's the win. {batter} and the partner meet halfway.",
"Won it. A glove punch. Then {batter} raises the bat.",
"{team} have won it. The two batters meet in the middle.",
"That's the match. A glove punch. Then the bat goes up."
],
m_runon_one:[
"That's the win. {batter} raises the bat.",
"Won it. {batter} lifts the bat to the dressing room.",
"{team} have won it. {batter} was there at the end."
],
m_handshake:[
"The handshakes. Firm, brief, very polite.",
"Hands shaken all round. A good game.",
"The lines meet in the middle for the handshakes.",
"Handshakes. {team} accept the result with grace and a sigh.",
"Well played, well played, well played. Repeat eleven times.",
"The traditional handshake. Quick, and a bit awkward.",
"Handshakes in the middle. The umpires hand back the sweaters.",
"The teams shake hands. {team} are first in line."
],


m_handshake_calm:[
"The match is over. The umpires collect the stumps.",
"That's the match. The players head for the pavilion.",
"Full time. The umpires pull up the stumps and walk off."
],
m_replay_bowled:[
"Again from the stump cam. Straight through.",
"Let's see that again. Through the gate.",
"From the stump cam. Clean through.",
"Slow it down. Bat here, ball there, stumps everywhere.",
"Replay. {batter} played for the wrong ball entirely.",
"The stump cam view. Clean bowled.",
"Once more, slowly. Bat lifted, stumps rearranged.",
"Watch it again. {batter} never got the bat down in time."
],
m_replay_lbw:[
"Side-on. Pad first, bat second, umpire third.",
"Have a look. In line, hitting, and {batter} knows it.",
"Slowed right down. That pad was in a very bad place.",
"Replay. It would've hit middle.",
"Again, side-on. {batter} is still looking for the bat.",
"That's plumb. No doubt about it.",
"Again. Ball on the pad, pad in front of the stumps. Simple.",
"Slowed down. {batter} was stuck on the crease. Plumb."
],
m_replay_edge:[
"Super slow-mo. There's the nick. You can hear it, too.",
"Watch the bat. Faintest of edges. Not faint enough.",
"Side-on, slowed down. A faint edge.",
"Again. {batter} feels for it and finds the edge.",
"Slow it right down. Just a whisper off the edge.",
"There's the edge. Barely there, but it counts.",
"One more time. A tiny deflection, and that was that.",
"There it is, side-on. The ball changes direction. Just."
],
m_replay_caught:[
"Let's see the catch again. {fielder} made it look easy.",
"Once more. Up, up, and into {fielder}'s hands.",
"The replay. {fielder} never looked like dropping that.",
"Slowed down. {batter} watches it all the way into the hands.",
"Again. A good catch is still a good catch in slow motion.",
"Again, slowly. {batter} picked out the fielder.",
"The catch, one more time. Eyes on the ball, hands soft. Taken.",
"Again. {fielder} waits under it. Never in doubt."
],
m_replay_runout:[
"Side-on at the crease. Bat in the air. Bails off. Gone.",
"Frame by frame. {batter} was a stride short.",
"The replay. Never in. Never close to in.",
"Slow it down. The bat arrives just too late.",
"Side-on, frame by frame. The bat is in the air when the bails go.",
"Again from square. A dive, a throw, a broken wicket. Out.",
"Slowed right down. Short of the line. Not by much. Enough.",
"The replay. The bails are off before the bat is down."
],
m_highlights:[
"Here's how that innings went.",
"The best bits of the innings.",
"The highlights. All the key moments.",
"Let's relive it. All the good parts, none of the dots.",
"The innings, the short version. The good bits and the wickets.",
"A quick look back. The bowlers may want to look away.",
"The story of the innings, in a few moments.",
"Here are the moments that mattered."
],
m_gasp:[
"Ooh. That's gone past the outside edge by a whisker.",
"Oh, that was close. {bowler} looks to the heavens.",
"Just missed the stumps. A collective gasp from the stands.",
"Past the edge. {batter} looks at {batter.his} bat for an explanation.",
"So close. The whole ground goes 'ooh' together.",
"Inches. That's all it was. {bowler} can't believe it.",
"Ooh. The crowd breathes in. {batter} breathes out.",
"A whisker away. {bowler} stands there, hands on head."
],



m_near_stumps:[
"Just past the stumps. {bowler} can't believe it.",
"That was close. The bails nearly came off.",
"A whisker from the stumps. {batter} breathes again.",
"Through to the keeper. It missed the stumps by a finger.",
"Missed the stumps by a fraction. {bowler} stares at the pitch.",
"The stumps survive. Only just."
],
m_near_short:[
"Just short of {fielder}! It dies on the grass.",
"Fell just short of {fielder}. {batter} got away with that one.",
"In the air, and down in front of {fielder}. Close.",
"Short of {fielder} by a stride. The chance never quite came.",
"That dropped a yard short of {fielder}.",
"Nearly. It bounces just in front of {fielder}."
],
m_near_rope:[
"Down just inside the rope. Nearly six.",
"A metre more and that was six.",
"Just inside the rope. {batter} wanted it all.",
"Almost over the rope. Not quite.",
"That came down a stride inside the rope.",
"Inches short of six. The crowd went up, then down."
],
m_near_six:[
"Six, just. It clears the rope by a whisker.",
"Over the rope, only just. Six all the same.",
"That barely made it. Six.",
"Six, by a stride. The fielder can only watch it go.",
"Just enough on it. Six.",
"It clears the rope with not much to spare. Six."
],
m_chant:[
"The crowd's singing.",
"Listen to that. The stands want a six. They always do.",
"A chant goes round the ground. {batter} pretends not to hear.",
"They're singing {batter.his} name.",
"The stands are singing again.",
"A song from the crowd. {batter} might be enjoying it. Hard to tell.",
"Drums, a trumpet and a lot of noise from the stands.",
"The crowd has found its voice."
],
m_wave:[
"And there goes the Mexican wave. The pavilion does not join in.",
"The wave's going round. It skipped the VIP box.",
"A Mexican wave goes round.",
"There it goes again, all the way round.",
"The wave comes round again. A man in a blazer stays seated.",
"Up goes the wave. The scoreboard operator joins in.",
"A Mexican wave. Even the stewards have a go.",
"There goes the wave. It's faster than the over rate."
],
m_rain:[
"Rain. The covers are coming on.",
"Drizzle. The umpires look at the sky.",
"Here comes the rain. The groundstaff are ready.",
"That's rain. Tea might come early.",
"Rain at dusk, and the light was going anyway.",
"Rain in the floodlights. Play is held up.",
"Rain under the lights. Off they go.",
"Rain stops play. The players jog off. The umpires walk.",
"The umpires confer, look up, and the covers are on their way.",
"Rain. The players walk off. The groundstaff run on.",
"Here comes the drizzle. The crowd discovers its hoods."
],
m_covers:[
"Covers off. Good work from the groundstaff.",
"Play will resume. The covers are rolled away. Applause.",
"The sun's back. The covers come off. Here we go again.",
"Covers off. The floodlights never left.",
"The rain has moved on. The covers come off.",
"The covers come off. Play will resume soon.",
"Covers away. The umpires inspect the pitch with their boots.",
"Back on. The covers are rolled up and the players come out.",
"Covers off. The groundstaff get the biggest cheer of the day.",
"The covers are peeled back. The pitch looks damp."
],
m_banner:[
"Lovely banner there, held up proudly.",
"Spotted in the crowd: a big homemade sign.",
"Nice banner. Spelt correctly, which is a first.",
"The crowd has brought signs.",
"A banner in the crowd. Bold claims, big letters.",
"A homemade sign in the stand.",
"Banner spotted. Plenty of work went into that.",
"The camera finds a sign. It is mostly capital letters."
],

m_toss:[
"Out to the middle for the toss. The coin has been polished.",
"The captains meet. A handshake, and the coin.",
"Toss time. {team} call. The coin does the rest.",
"The toss. Two grown adults watching a coin very closely.",
"Here's the toss. The captains shake hands.",
"The coin goes up. Two captains look up. One looks pleased.",
"Toss time. A coin, a call, and a decision to make.",
"The captains walk out together for the toss."
],
m_toss_won:[
"{team} win the toss.",
"It's {team}'s call.",
"{team} have won the toss. First win of the day.",
"Toss to {team}.",
"{team} win the toss. The captain has a decision to make.",
"The coin goes {team}'s way. A small cheer from their balcony.",
"Toss won by {team}. The other captain shrugs.",
"{team} call it right."
],
m_drs_review:[
"{batter.He}'s made the T. Upstairs we go.",
"They're going upstairs. Over to the third umpire.",
"A review. The third umpire takes a look.",
"To the technology.",
"The review is on. The big screen fills with replays.",
"Up goes the T. Everyone looks at the big screen.",
"A review. The players gather in little groups to wait.",
"To the third umpire. This could take a minute."
],
m_drs_none:[
"No review. They trust the umpire.",
"They don't fancy it. The umpire is quietly pleased.",
"No review. A shrug, and on we go.",
"No review. On we go.",
"They think about it, and decide against. Next ball.",
"No review. The umpire's decision stands.",
"A quick chat, a shake of the head. No review.",
"They keep the review in their pocket. Fair enough."
],
m_partnership:[
"A stand worth having. The bowlers would like it to stop.",
"A proper partnership. They keep running. They keep talking.",
"These two are getting comfortable. The fielders are not.",
"Fifty together. A good stand.",
"A good stand, this. The bowlers need something new.",
"These two are batting well together. Runs at both ends.",
"A partnership building. The captain moves a fielder, then another.",
"They're running well and talking more. A proper stand."
],
m_trophy:[
"There it goes, up above the captain's head.",
"The trophy is lifted. It is heavier than it looks.",
"{team} lift the trophy.",
"Champions. The trophy goes up to a big cheer.",
"The trophy goes up. {team} waited all season for this.",
"Up it goes. The captain holds it high.",
"{team} lift it, and the whole team cheers.",
"The silverware is raised. Cameras flash."
],

m_trophy_club:[
"A handshake, a small trophy, polite applause. Club cricket.",
"{team} get the trophy.",
"The trophy is handed over. The applause is polite, and brief.",
"{team} are champions. The members clap. One stands up.",
"Up goes the trophy. Small trophy, big smiles.",
"A handshake and the trophy. Champions, {team}.",
"Champions. Well played, {team}."
],

m_trophy_table:[
"{team} lift it. Champions.",
"Up it goes in front of the sponsor board. {team} win it.",
"Off the table and up it goes. {team} have earned it.",
"Champions. The sponsor board behind them, the trophy above them.",
"{team} lift the trophy. Hands go up all along the line.",
"The captain lifts it off the table. Well played, {team}."
]
};




var DRY_LINES={
dot:[
"No run. {batter} shadow-plays the shot again. It works this time.",
"No run. {batter} calls 'no'. {batter.His} partner hadn't moved.",
"No run. {bowler} stares. {batter} takes guard again, slowly.",
"No run. {batter} pats down the pitch. It was flat already.",
"Nothing off it. {batter} counts the fielders. Still eleven.",
"No run. {bowler} polishes the ball and stares at {batter}.",
"No run. {batter} taps the crease three times. Same as last ball.",
"No run. {batter} adjusts everything {batter.he} is wearing.",
"No run. The field creeps in. {batter} pretends not to notice."
],
dot_field:[
"Hit hard at {fielder}, who blows on {fielder.his} fingers.",
"{fielder} dives for it. It was coming straight at {fielder.him}.",
"Fielded. {batter} sets off, then thinks better of it.",
"Hit straight to a fielder. {batter} glares at the gap {batter.he} wanted.",
"Stopped by {fielder}, who acts as though it was a hard one.",
"Into the field. {batter} wants a run. {batter.His} partner's hand says no.",
"Hit to {fielder}. {batter} asks {batter.his} partner where the gap went.",
"A simple stop by {fielder}. The fielders applaud it anyway."
],
dot_bowler:[
"Back to {bowler}, who shapes to throw. {batter} never left.",
"Straight back to {bowler}, who has a few words for {batter} too."
],
runs1:[
"Quick single. A shy at the stumps. They're still standing.",
"Fumbled by {fielder}, who looks round to see who saw.",
"Just the one, and the batters still touch gloves in the middle.",
"Into the gap. Yes, no, yes. {batter} just makes it.",
"Into the gap for one. {fielder} dives, a second after it passed.",
"Run for one. The batters almost collide halfway, and apologise.",
"Another single. {bowler} wants a fielder there. One ball too late.",
"A run, with a 'yes' they heard in the back row."
],
runs2:[
"Back for two, with a full-length dive. {batter} was in by a yard.",
"A misfield, and they take two. The bowler glares at the fielder.",
"Back for two. The throw goes to the end they had already left."
],
runs3:[
"They run three. {batter} leans on the bat and pretends {batter.he}'s fine."
],
leave:[
"Shoulders arms. {batter} looks very sure about it, now it's gone.",
"Let go. A lovely ball, and {bowler}'s face says it was wasted.",
"Let through. The keeper is seeing more of the ball than {batter}.",
"No shot. {bowler} sighs all the way back to the mark."
],
test_leave:[
"Let go again. {batter} could do this until stumps, and might.",
"Another leave. {bowler} is bowling beautifully to the keeper.",
"Shouldered arms again. The slips have started standing up early.",
"Another leave. {batter}'s bat is mostly for decoration so far.",
"Shoulders arms. The crowd applauds the leave. It's that sort of day.",
"Another leave. {bowler} asks the keeper if {batter} has a bat."
],
test_defence:[
"Forward defence. {bowler} has seen a lot of that bat today."
],
rhythm_build:[
"Another run. {batter} finds the spot the fielder just left.",
"Runs again. {bowler} looks at the captain, who looks at the field.",
"{batter} keeps scoring, in places the field hadn't thought of."
],
rhythm_hot:[
"Runs again. The captain has moved every fielder at least once."
],
rhythm_break:[
"A dot at last. {bowler} would like that one framed."
],
duck:[
"Bouncer. {batter} sways, close enough to read the maker's name.",
"Bouncer. {batter} ducks, gets up, and gives {bowler} a long look.",
"Bouncer, ducked. {bowler} follows through halfway down the pitch."
],
perfect:[
"Middled. The sound gets there before the fielders do.",
"Perfect timing. {bowler} hears it and doesn't turn round."
],
four:[
"To the rope. Not one fielder moves. They knew off the bat.",
"To the rope. {fielder} is cheered on the walk back."
],
six:[
"Up, and up. The {bowler.man|fielder} on the rope stops and becomes a spectator. Six.",
"Gone. {bowler} wants the ball back. It's still on the way down.",
"Into the crowd. A fan takes the catch, and the bigger cheer."
],
six_edge:[
"Top edge, over the rope. {batter} acts as though that was the plan."
],
wide:[
"Too wide. {batter} signals it before the umpire can.",
"Wayward. The keeper dives to stop it, then gives {bowler} a look.",
"Called wide. {bowler} checks the pitch for whatever did that."
],
beaten:[
"Played and missed. {batter} checks the bat for a hole.",
"Missed. {batter} prods the pitch, blaming a spot that isn't there.",
"Missed it. {batter} gives {bowler} a nod. It costs {batter.him} something.",
"Past the bat. The slips all go 'ooh' at once. They've practised."
],
edge_dot:[
"Edged, and it dies short of the cordon. The slips glare at the spot.",
"Edged into the ground. {batter} gives the bat a long, hard look."
],
dropped:[
"Dropped. Pats on the back from everyone except {bowler}.",
"Dropped! {batter} had started walking off. {batter.He} quietly comes back.",
"Spilled. The ball is thrown back very fast, to change the subject."
],
caught:[
"Skied, so high that {fielder} has time to worry. Held.",
"Taken, and the catcher throws it higher than {batter} hit it."
],
ctx_maiden:[
"A maiden. {bowler} gets applause all the way down to fine leg.",
"Maiden over. {bowler} collects {bowler.his} cap from the umpire very slowly."
],
mistimed:[
"Off the toe, into a gap. {batter} will call that placement."
],
ctx_off_mark:[
"Off the mark. The cheer is louder than the runs deserve."
],
ctx_first_ball:[
"First ball survived. {batter} looks relieved, then hides it."
],
noball:[
"Over the line. {bowler} checks the crease. It's where it always was."
],
lbw:[
"Pad, appeal, and a long wait. The finger goes up very slowly."
],
pad_not_out:[
"On the pad, and a big shout. The umpire's answer is a slow no."
]
};



var DRY_SET={},DRY_MEMORY=0,dryMem=[];
Object.keys(DRY_LINES).forEach(function(k){
LINES[k]=(LINES[k]||[]).concat(DRY_LINES[k]);
DRY_LINES[k].forEach(function(t){DRY_SET[t]=1;DRY_MEMORY++;});
});
DRY_MEMORY=Math.round(DRY_MEMORY*0.8);





var MORE_LINES={
dot:[
"No run. {bowler} gets the ball back and is already walking.",
"No run. {batter} looks at the scoreboard. It hasn't moved.",
"No run off it. The fielders clap {bowler} on the way back.",
"Nothing in it. {batter} goes back to the crease and waits.",
"No run. {bowler} has found a length {batter} doesn't like.",
"No run. The keeper says something encouraging to {bowler}.",
"No run. {batter} takes a fresh guard, as if that was the problem.",
"Nothing off it. {bowler} looks at the captain, who nods for more.",
"No run. {batter} looks at the bat, then back at {bowler}.",
"Nothing doing. {bowler} is on top for now.",
"No run. {bowler} wipes the ball on {bowler.his} trousers and turns.",
"No run. {batter} is still waiting for one to hit.",
"No run. {batter} swings the bat at nothing, annoyed.",
"No run. {bowler} is making {batter} wait for a loose one.",
"No run. A few claps for {bowler} from the fielders.",
"No run. {batter} nods, as if that was the plan."
],
dot_field:[
"Straight to {fielder}. {batter} had picked the wrong gap.",
"{fielder} stops it and looks at {batter}. {batter} stays put.",
"Hit into the ring, and {fielder} is there. No run.",
"{fielder} gets a hand to it. That saved a run.",
"Into the field. {fielder} throws it back to the keeper. No run.",
"{fielder} picks it up cleanly. The batters don't move.",
"Good stop by {fielder}. {bowler} gives {fielder.him} a thumbs-up.",
"Hit to {fielder}. The gap was a few steps to the left.",
"Stopped by {fielder}. The field is set well for {bowler}.",
"Into {fielder}'s hands on the bounce. No run.",
"{fielder} moves two steps and stops it. Easy for {fielder.him}."
],
dot_bowler:[
"Back to {bowler}, who stops it and walks back. No run.",
"{bowler} gets a hand to it on the way past. No run.",
"Hit back at {bowler}, who traps it under {bowler.his} boot."
],
leave:[
"{batter} lets it go. The keeper takes it at waist height.",
"No shot. {batter} watched it all the way and kept the bat away.",
"{batter} pulls the bat out of the way. Sensible.",
"Bat up high. {bowler} wanted {batter} to chase that one.",
"{batter} doesn't play. {bowler} doesn't look pleased.",
"No shot offered. {batter} knows where the stumps are.",
"{batter} watches it past and taps the bat on the ground.",
"Through to the keeper. {batter} judged that one early."
],
test_leave:[
"Another one left outside off. {batter} is in no hurry today.",
"{batter} lets it go again. Tests are long. {batter.He} knows it.",
"Bat raised. The keeper takes it. {bowler} walks back to try again.",
"{batter} leaves it. {bowler} needs to bowl straighter.",
"Watched past the off stump. The slips stay crouched, waiting.",
"Runs can wait in a Test. {batter} lets it go.",
"{bowler} wants a shot. {batter} lets it go by.",
"Through to the keeper again. {batter} is waiting for a bad ball."
],
four:[
"{batter} hits it into the gap and it beats everyone to the rope.",
"Hit with plenty of power. The rope stops it. Four.",
"That's four. {bowler} looks at the field, then at the captain.",
"{batter} picks the gap. The fielder in the deep can only watch.",
"To the rope in a hurry. {bowler} asks for a fielder to move.",
"Four more for {batter}. {bowler} goes back to {bowler.his} mark quietly.",
"{batter} gets hold of that one. The fielders just watch.",
"A clean hit, and four. The crowd behind the rope is happy.",
"Too quick for the fielders. Four to {batter}.",
"Four runs to {batter}. The field moves around, a bit late.",
"{batter} finds the boundary. {bowler} looks down at the pitch.",
"That one is four from the moment it leaves the bat.",
"{batter} punishes the loose ball. Four.",
"The fielder chases, but the ball wins the race. Four.",
"{bowler} strays, and {batter} doesn't miss out. Four.",
"Four to {batter}. The scoreboard ticks over quickly.",
"A boundary for {batter}. {bowler} wanted that one back.",
"Easy runs. {batter} waited for the right ball. Four."
],
four_ground:[
"Along the ground and into the rope. The fielders never got close.",
"Along the turf. It speeds up on its way to the rope.",
"Hit along the grass, through the ring, and gone.",
"Kept down and hit hard. The fielder on the rope arrives after it.",
"{batter} keeps it down and finds the gap. Into the rope.",
"Along the ground, past the diving fielder, into the boards.",
"Never off the ground. It just keeps going to the rope.",
"Along the ground, and the fielder dives over it. Four.",
"Hit flat along the ground. The rope stops it, nothing else does.",
"Placed along the ground, wide of the fielder. Four.",
"Kept on the ground the whole way. Four, and no risk."
],
four_air:[
"In the air, over the fielders, and down before the rope.",
"Lifted over the ring. It bounces once and hits the rope.",
"Up and over the fielder's head. It lands and runs away for four.",
"{batter} lifts it over the top. One bounce, then the rope.",
"Over the infield. The fielder on the rope runs in, too late.",
"Lofted into space. It lands well inside the rope and skips over."
],
perfect:[
"Timed so well that {batter} hardly moved {batter.his} feet.",
"Right out of the middle. The ball races off the bat.",
"Sweet timing. {bowler} knew it was gone from the sound.",
"That's a beautiful shot. The bat makes the sound every batter wants.",
"Perfect timing. {batter} holds the pose a moment longer.",
"All timing, no slog. The fielders don't even move.",
"Middled. {bowler} turns round to watch it go.",
"Off the sweet spot. {batter} barely felt it in {batter.his} hands."
],
six:[
"That's six. {bowler} waits a long time for the ball to come back.",
"Six. The fielders on the rope look up and step back.",
"Over the rope, a long way. {batter} stands and watches it.",
"High, long and gone. The crowd in that stand gets a souvenir.",
"Six more. {bowler} needs something different.",
"{batter} sends it into the stands. The scoreboard jumps by six."
],
caught_behind:[
"A faint edge and the keeper takes it. {batter} is on {batter.his} way.",
"Caught behind. The keeper was ready for exactly that.",
"Nicked, and the keeper holds it low. Out.",
"{batter} pushes at it. The edge goes straight to the keeper.",
"The keeper takes it and throws it high. {batter} walks.",
"Edged behind. {bowler} had been bowling for that edge."
],
bowled:[
"Bowled. {batter} played down the wrong line.",
"Through the gap between bat and pad. The stumps are a mess.",
"It hits the top of off stump. {batter} looks at it for a second.",
"{bowler} finds the stumps. {batter} stands still for a moment."
],
ctx_haul:[
"That's {wkts} for {bowler}. The captain won't take {bowler.him} off now.",
"{bowler} has {wkts}. The batting side would like {bowler.him} to go away.",
"{wkts} wickets for {bowler}. The fielders run to {bowler.him} again.",
"{bowler} again. That makes {wkts}, and the spell isn't over yet."
],
ctx_out_duck:[
"{batter} is out for nought. {batter.He} shakes {batter.his} head.",
"Nothing for {batter} today. Back to the dressing room.",
"A duck for {batter}. {batter.He}'ll want to forget this one quickly."
],
ctx_dots:[
"The {nth} dot in a row. {batter} needs a run soon.",
"{nth} dot ball running. The crowd is getting restless.",
"That's the {nth} dot. {bowler} has {batter} stuck."
],
intro_fast:[
"{bowler} to bowl. The keeper stands a long way back.",
"Here's {bowler}, running in hard. The batters have been warned.",
"{bowler} marks out the run-up. The slips crouch a little lower.",
"{bowler} into the attack. The first one will be quick."
],
intro_medium:[
"{bowler} to bowl. Nothing quick, but it will be on the stumps.",
"Here's {bowler}. Short run-up, steady pace, straight lines.",
"{bowler} into the attack. {bowler.He} will make the batters wait for runs.",
"{bowler} has the ball. A bit of swing, a lot of patience."
],
intro_spin:[
"{bowler} to bowl. The fielders move in close around the bat.",
"Here's {bowler}. Slow through the air, and it will spin.",
"{bowler} into the attack. A short walk back, and a lot of spin.",
"{bowler} brings on the spin. Time to use the feet."
],
eye_settling:[
"{batter} has seen a few now. The feet are starting to move.",
"{batter} is getting used to the pace of the ball.",
"{batter} looks more settled with every ball."
],
eye_set:[
"{batter} is set. {batter.He} is picking the line early now.",
"Set now. {batter} is getting into position early.",
"{batter} is set, and the bowlers know it."
],
eye_zone:[
"In the zone. {batter} is picking every ball early.",
"{batter} is in the zone. The gaps look wide to {batter.him}.",
"{batter} is in the zone. The bowlers are running out of plans."
]
};
Object.keys(MORE_LINES).forEach(function(k){LINES[k]=(LINES[k]||[]).concat(MORE_LINES[k]);});

var HEAT_CATS={save_missed:'save_missed',streak:'heat_streak',field_back:'field_back',wide_yorkers:'plan_wide_yorkers',
bouncers:'plan_bouncers',slower:'plan_slower',leave:'test_leave',defence:'test_defence',
discipline:'test_discipline',vigil:'test_vigil',

tiring:'test_tiring',pressure:'test_pressure','break':'test_break',new_day:'test_new_day'};
var FIRE_EVENTS={heating_up:true,on_fire:true,fire_extended:true,fire_out:true};

var MEMORY_SIZE=14;
var memory=[];
var MAX_LEN=70;






var COOL_LINES=90,LEAD_LINES=30,saidN=0,coolMem={},leadMem={};
var LEAD_RE= /^([A-Za-z']+)[\s,.!]+([A-Za-z']+)/;
function leadOf(tpl){var m=typeof tpl==='string'?LEAD_RE.exec(tpl):null;return m?(m[1]+' '+m[2]).toLowerCase():null;}
function cooling(tpl){
var at=coolMem[h36(tpl)];
if(at!==undefined&&saidN-at<COOL_LINES)return true;
var ld=leadOf(tpl),al=ld?leadMem[ld]:undefined;
return al!==undefined&&saidN-al<LEAD_LINES;
}
function coolNote(tpl){
saidN++;
coolMem[h36(tpl)]=saidN;
var ld=leadOf(tpl);
if(ld)leadMem[ld]=saidN;
}
function coolReset(){saidN=0;coolMem={};leadMem={};}




var RAIN_ON=0.3,DEW_ON=0.25;
var BRIGHT=['sunny','hot'],CLOUD=['cloudy','overcast','damp','humid'],MILD=['sunny','cloudy'];
var WHEN={
"Through the fingers. {fielder} blames the sun. It's cloudy.":{t:['day','dusk'],s:CLOUD},
"Through the fingers. {fielder} blames the sun. Fair, this once.":{t:['day','dusk'],s:BRIGHT},
"Through the fingers. {fielder} blames the floodlights. They're fine.":{t:['night']},
"Through the fingers. {fielder} blames the dew. Wet ball, to be fair.":{dew:true},
"Back after the break. {batter} had tea and a think.":{t:['day','dusk']},
"Back after the dinner break. {batter} has eaten and had a think.":{t:['night']},
"Morning. {batter} has reset everything but {batter.his} expression.":{t:['day']},
"Good morning from the middle. {batter} is wide awake.":{t:['day']},
"A new day, under lights again. {batter} slept in.":{t:['night']},
"Afternoon start, floodlights later. {batter} looks rested.":{t:['night']},
"Welcome to {team}. Full house, mild weather.":{s:MILD,wet:false},
"A lovely day at {team}. The pitch looks good.":{t:['day'],s:MILD,wet:false},
"Good evening from {team}. The lights are on. The crowd is in.":{t:['dusk','night']},
"Blue sky over {team}. Sun cream on.":{t:['day']},
"Sunshine at {team}. Flat pitch. Worried bowlers.":{t:['day']},
"{team} is baking. The fielders queue for the shade.":{t:['day']},
"Grey skies over {team}. The seamers try not to smile.":{t:['day','dusk']},
"Lights on at {team}. Dew later. Spinners, bring a towel.":{t:['night']},
"Night at {team}. The dew is coming. The bowlers know it.":{t:['night']},
"{team} after dark. Later on, the ball will be wet.":{t:['night']},
"{team} at dusk, still roasting.":{t:['dusk']},
"Hot night at {team}. Shirts soaked already.":{t:['night']},
"That's rain. Tea might come early.":{t:['day']},
"Rain at dusk, and the light was going anyway.":{t:['dusk']},
"Rain in the floodlights. Play is held up.":{t:['night']},
"Rain under the lights. Off they go.":{t:['night']},
"The sun's back. The covers come off. Here we go again.":{t:['day','dusk'],s:['sunny','hot','cloudy','humid']},
"Covers off. The floodlights never left.":{t:['night']},

"Bright sun at {team}. The bowlers squint. The batters grin.":{t:['day']},
"{team} in the sunshine. Hats on. Collars up.":{t:['day']},
"Not a cloud over {team}. The pitch will be a road.":{t:['day']},
"Sun out at {team}. A batting day.":{t:['day']},
"A sunny one at {team}. The ice-cream stall has a long queue.":{t:['day']},
"Grey over {team}. The batting coach is pacing.":{t:['day','dusk']},
"Low cloud at {team}. The ball should move around.":{t:['day','dusk']},
"{team} under lights. The dew will come. Bowlers, keep a towel.":{t:['night']},
"A night game at {team}. Wet ball later. Spinners beware.":{t:['night']},
"Lights up at {team}. The grass will be wet by the end.":{t:['night']},
"Night falls on {team}. The dew is on its way. Grip matters.":{t:['night']},
"Under the lights at {team}. Dew will help the chasers.":{t:['night']}
};
var SKY_OF={clear:'sunny',sunny:'sunny',hot:'hot',cloudy:'cloudy',overcast:'overcast',humid:'humid',damp:'damp'};
function num01(v){return typeof v==='number'&&isFinite(v)?Math.max(0,Math.min(1,v)):0;}

function normScene(o){
if(!o||typeof o!=='object')return null;
var t=o.time==='evening'?'dusk':o.time==='day'||o.time==='dusk'||o.time==='night'?o.time:null;
var sky=SKY_OF[String(o.sky||o.label||'').toLowerCase()]||null;
if(!t&& !sky&& !o.street)return null;
return{time:t,sky:sky,rain:num01(o.rain),dew:num01(o.dew),dewLater: !!o.dewLater,street: !!o.street};
}

function sceneOf(ctx){
if(!ctx||typeof ctx!=='object')return null;
if(ctx.scene!==undefined)return normScene(ctx.scene);
var c=ctx.conditions||null,m=ctx.match||(ctx.batters&&ctx.conditions?ctx:null),live=null;
try{
if(c&&c.chips)live=c;
else if(m&&m.conditions&&TC.Match&&typeof TC.Match.conditions==='function')live=TC.Match.conditions(m);
else if(c&&TC.Conditions&&typeof TC.Conditions.at==='function')live=TC.Conditions.at(c,{});
}catch(e){live=null;}
var base=(m&&m.conditions)||c||null;
return normScene({time:ctx.time||(live&&live.time)||(base&&base.time),sky:ctx.sky||(live&&live.sky)||(base&&base.sky),
rain:typeof ctx.rain==='number'?ctx.rain:live?live.rain:0,dew:typeof ctx.dew==='number'?ctx.dew:live?live.dew:0,
dewLater:ctx.dewLater!==undefined?ctx.dewLater: !!(base&&base.dew>=DEW_ON&&base.format!=='TEST')});
}



var STREET_NO= /\b(rope|ropes|stands|crowd|sightscreen|boards|fence|the circle|outfield|dressing room|grandstand|terraces?)\b/i;

function streetOf(ctx){return ctx&&ctx.scene&&ctx.scene.street?{time:null,sky:null,rain:0,dew:0,dewLater:false,street:true}:null;}

function fits(tpl,sc){
var w=WHEN[tpl];
if(!w)return true;
if(!sc||(sc.street&& !sc.time&& !sc.sky))return false;
if(w.t&&(!sc.time||w.t.indexOf(sc.time)<0))return false;
if(w.s&&(!sc.sky||w.s.indexOf(sc.sky)<0))return false;
if(w.wet!==undefined&&w.wet!==sc.rain>=RAIN_ON)return false;
if(w.dew&& !(sc.dew>=DEW_ON))return false;
return true;
}


function flyoverPool(sc){
if(!sc)return LINES.m_flyover;
if(sc.rain>=RAIN_ON)return LINES.m_flyover_rain;
var pool=[],sky=sc.sky;
var wx=sky==='overcast'||sky==='damp'?'m_flyover_grey':sky==='hot'?'m_flyover_hot':sky==='humid'?'m_flyover_humid':null;
if(sc.time==='night'&&(sc.dew>=DEW_ON||sc.dewLater))pool=pool.concat(LINES.m_flyover_dew);
if(wx)pool=pool.concat(LINES[wx]);
if(!pool.length){
pool=(sc.time?LINES['m_flyover_'+sc.time]:[]).concat(LINES.m_flyover);
if(sky==='sunny')pool=pool.concat(LINES.m_flyover_sunny);
}
return pool;
}

function rnd(rng){return typeof rng==='function'?rng():Math.random();}
function titleCase(s){
return String(s||'').toLowerCase().replace(/(^|[\s\-'])([a-z])/g,function(m,a,b){return a+b.toUpperCase();});
}
function nameOf(p){
if(!p)return null;
if(typeof p==='string')return/[a-z]/.test(p)?p:titleCase(p);
if(p.short)return titleCase(p.short);
if(p.name)return String(p.name).split(' ').pop();
return null;
}
function fielderText(label){
if(!label)return null;
var l=String(label);
if(/^keeper$/i.test(l))return'the keeper';
if(/^bowler$/i.test(l))return null;
return(TC.Pron&&TC.Pron.womenGame&&TC.Pron.womenGame()?'the fielder at ':'the man at ')+l.toLowerCase();
}

function fdG(){return TC.Pron&&TC.Pron.womenGame&&TC.Pron.womenGame()?'f':'m';}
function capFirst(s){return s.charAt(0).toUpperCase()+s.slice(1);}



function LG(){return TC.Lang&&TC.Lang.on&&TC.Lang.on()?TC.Lang:null;}
function lt(tpl){var L=LG();return L?L.tpl(tpl):tpl;}
function lv(k,v){var L=LG();return L&&typeof L.val==='function'?L.val(k,v):v;}
function lenOf(s){var L=LG();return L&&typeof L.width==='function'?L.width(s):s.length;}
function fill(tpl,names){
tpl=lt(tpl);

if(names&& /s$/i.test(String(names.team||'')))tpl=tpl.replace(/\{team\}'s\b/g,"{team}'");




var out=tpl.replace(/\{(batter|bowler|fielder|team|need|left|score|nth|fallen|wkts|short|runs)\}/g,function(m,k,offset){
var v=lv(k,names[k]!==undefined&&names[k]!==null&&names[k]!==''?String(names[k]):fallbackName(k));
var startsSentence=offset===0|| /[.!?]\s+$/.test(tpl.slice(Math.max(0,offset-3),offset));
return startsSentence?capFirst(v):v;
});
return capFirst(pronFill(out,names));
}



var PRON_ROLES=['batter','bowler','fielder','partner'];
function pronRoles(n){
var r={};
n=n||{};
for(var i=0;i<PRON_ROLES.length;i++){
var k=PRON_ROLES[i],o=n['$'+k];
r[k]=o!==undefined&&o!==null&&o!==''?o:(n[k]||null);
}
return r;
}
function pronFill(s,names){
return TC.Pron&&typeof s==='string'&&s.indexOf('{')>=0?TC.Pron.fill(s,null,pronRoles(names)):s;
}

function recIn(list,short){
if(!Array.isArray(list)|| !short||typeof short!=='string')return null;
for(var i=0;i<list.length;i++)if(list[i]&&list[i].short===short)return list[i];
return null;
}

function whoIn(list,x){
if(!x)return null;
if(typeof x==='object')return x;
return recIn(list,x)||x;
}
function fallbackName(k){
return k==='batter'?'The batter':k==='bowler'?'the bowler':k==='fielder'?'the fielder':k==='team'?'The team':'';
}
function remember(line,cat,size){
coolNote(line);
memory.push(line);
if(memory.length>MEMORY_SIZE)memory.shift();
if(DRY_SET[line]){dryMem.push(line);if(dryMem.length>DRY_MEMORY)dryMem.shift();}


if(cat){
cmemLoad();
var m=catMemory[cat]||(catMemory[cat]=[]),pool=LINES[cat],keep=Math.max(1,Math.min(CAT_MEMORY,Math.ceil((size||(pool?pool.length:4))*0.75)));
m.push(h36(line));
while(m.length>keep)m.shift();
cmemTouch(cat);
}
}





var CAT_MEMORY=16,catMemory={};
var CMEM_KEY='tonk.cmem.v1',CMEM_CATS=48,CMEM_EVERY=8,cmem={loaded:false,order:[],n:0,hooked:false};
function cmemLoad(){
if(cmem.loaded)return;
cmem.loaded=true;
var o=null;
try{var ls=root.localStorage;o=ls?JSON.parse(ls.getItem(CMEM_KEY)||'null'):null;}catch(e){o=null;}
if(o&&o.v===1&&o.c&&typeof o.c==='object'&&Array.isArray(o.o)){
for(var i=0;i<o.o.length&&cmem.order.length<CMEM_CATS;i++){
var k=o.o[i],a=o.c[k];
if(typeof k!=='string'|| !Array.isArray(a)||catMemory[k])continue;
var keep=[];
for(var j=Math.max(0,a.length-CAT_MEMORY);j<a.length;j++)if(typeof a[j]==='string'&&a[j].length<=8)keep.push(a[j]);
if(!keep.length)continue;
catMemory[k]=keep;
cmem.order.push(k);
}
}
cmemHook();
}


function cmemTouch(cat){
var i=cmem.order.indexOf(cat);
if(i>=0)cmem.order.splice(i,1);
cmem.order.unshift(cat);
if(++cmem.n%CMEM_EVERY===0)cmemSave();
}
function cmemSave(){
if(!cmem.loaded)return false;
var c={},o=[];
for(var i=0;i<cmem.order.length&&o.length<CMEM_CATS;i++){
var k=cmem.order[i];
if(catMemory[k]&&catMemory[k].length){c[k]=catMemory[k];o.push(k);}
}
try{var ls=root.localStorage;if(!ls)return false;ls.setItem(CMEM_KEY,JSON.stringify({v:1,o:o,c:c}));return true;}catch(e){return false;}
}

function cmemHook(){
if(cmem.hooked)return;
cmem.hooked=true;
try{
var d=root.document;
if(d&&typeof d.addEventListener==='function')d.addEventListener('visibilitychange',function(){if(d.visibilityState==='hidden')cmemSave();});
if(typeof root.addEventListener==='function'&&d)root.addEventListener('pagehide',function(){cmemSave();});
}catch(e){}
}


function memoryReset(how){
if(how==='save')cmemSave();
else{
coolReset();
if(how==='reload')cmemSave();
for(var k in catMemory)if(Object.prototype.hasOwnProperty.call(catMemory,k))delete catMemory[k];
cmem.order.length=0;cmem.loaded=false;cmem.n=0;
if(how===true){try{var ls=root.localStorage;if(ls)ls.removeItem(CMEM_KEY);}catch(e){}}
}
var lines=0;
for(var p in catMemory)if(Object.prototype.hasOwnProperty.call(catMemory,p))lines+=catMemory[p].length;
return{pools:cmem.order.length,lines:lines};
}



var POP_WORDS={
dot: /^(dot( ball)?|blocked)\b/i,mistimed_dot: /^dot( ball)?\b/i,edge_dot: /^dot( ball)?\b/i,
runs1: /^(one|single|a single|1)\b/i,runs2: /^(two|2)\b/i,runs3: /^(three|3)\b/i,mistimed: /^(one|two|three|single)\b/i,
four: /^(four|boundary)\b/i,edge_four: /^(four|boundary)\b/i,six: /^(six|maximum)\b/i,perfect: /^(six|four)\b/i,
beaten: /^beaten\b/i,leave: /^(left( alone)?|leave)\b/i,test_leave: /^(left( alone)?|leave)\b/i,
wide: /^wide\b/i,noball: /^no ball\b/i,noball_test: /^(a )?no ball\b/i,bowled: /^bowled\b/i,lbw: /^lbw\b/i,played_on: /^(played on|bowled)\b/i,
caught: /^caught\b/i,caught_behind: /^caught\b/i,caught_slip: /^caught\b/i,caught_bat_pad: /^caught\b/i,boundary_catch: /^caught\b/i,
caught_and_bowled: /^caught\b/i,run_out: /^run out\b/i,stumped: /^stumped\b/i,stumped_wide: /^(stumped|wide)\b/i,hit_wicket: /^hit wicket\b/i
};



var RAN_RE= /\b(two|three|four|second|third|fourth|brace|couple|single)\b/i;

function pickLine(cat,names,rng,scene,popped,popCat,extra,ran){
var all=LINES[cat]||LINES.dot,re=popped?POP_WORDS[popCat||cat]:null;
if(extra&&LINES[extra])all=all.concat(LINES[extra]);
if(re){var kept=all.filter(function(t){return!re.test(t);});if(kept.length)all=kept;}
if(ran){
var quiet=all.filter(function(t){return!RAN_RE.test(t);});
if(quiet.length<3){all=LINES.ran_after;cat='ran_after';}else all=quiet;
}
return pickFrom(all,names,rng,scene,LINES[cat]?cat:'dot',all.length);
}

function pickFrom(all,names,rng,scene,cat,size){
if(cat)cmemLoad();
var list=[],fresh=[],i,recentCat=cat&&catMemory[cat]?catMemory[cat]:[];
for(i=0;i<all.length;i++)if(fits(all[i],scene)&& !(scene&&scene.street&&STREET_NO.test(all[i])))list.push(all[i]);
if(!list.length)for(i=0;i<all.length;i++)if(!WHEN[all[i]]&& !(scene&&scene.street&&STREET_NO.test(all[i])))list.push(all[i]);
if(!list.length)for(i=0;i<all.length;i++)if(!WHEN[all[i]])list.push(all[i]);
if(!list.length)list=all.slice();


var cand=list;
if(dryMem.length){cand=[];for(i=0;i<list.length;i++)if(!DRY_SET[list[i]]||dryMem.indexOf(list[i])<0)cand.push(list[i]);}
for(i=0;i<cand.length;i++)if(memory.indexOf(cand[i])<0&&(!recentCat.length||recentCat.indexOf(h36(cand[i]))<0))fresh.push(cand[i]);


if(fresh.length>1){var cool=[];for(i=0;i<fresh.length;i++)if(!cooling(fresh[i]))cool.push(fresh[i]);if(cool.length)fresh=cool;}
if(!fresh.length)for(i=0;i<cand.length;i++)if(memory.indexOf(cand[i])<0)fresh.push(cand[i]);
if(!fresh.length&&cand!==list)for(i=0;i<list.length;i++)if(memory.indexOf(list[i])<0)fresh.push(list[i]);
if(!fresh.length){

var last=memory[memory.length-1];
for(i=0;i<list.length;i++)if(list[i]!==last)fresh.push(list[i]);
if(!fresh.length)fresh=list.slice();
}
var start=Math.floor(rnd(rng)*fresh.length);
var best=null,bestLen=Infinity,bestTpl=null;
for(var k=0;k<fresh.length;k++){
var tpl=fresh[(start+k)%fresh.length];
var out=fill(tpl,names);
if(lenOf(out)<=MAX_LEN){remember(tpl,cat,size);return out;}
if(out.length<bestLen){bestLen=out.length;best=out;bestTpl=tpl;}
}

for(var j=0;j<list.length;j++){
var o2=fill(list[j],names);
if(lenOf(o2)<=MAX_LEN&&list[j]!==memory[memory.length-1]){remember(list[j],cat,size);return o2;}
}
remember(bestTpl,cat,size);
return best;
}


function categoryFor(a){
var br=a.ballResult||{},c=a.contact||null,p=a.play||null,rng=a.rng;
var events=a.events||(a.match&&a.match.lastBall&&a.match.lastBall.result===br?a.match.lastBall.events:null)||[];
var grade=c&&c.timing?c.timing.grade:br.timingGrade;
var freeHit= !!(a.freeHit||(p&&p.freeHit)||(c&&c.freeHit));


var kc=br.playerChance&&br.playerChance.keeper?br.playerChance:null,ks=br.playerStump||null,kr=br.playerRunOut||null;
if(br.dismissal&&br.dismissal.how==='run_out'&&kr&&kr.role==='receiver'&&kr.end==='striker'&& !kr.made)return'keeper_runout';

if(br.dismissal&&br.dismissal.how==='run_out')return'run_out';
if(ks&& !br.extrasType)return br.dismissal&&br.dismissal.how==='stumped'?'keeper_stump':'keeper_miss';
if(kc&& !br.extrasType&& !freeHit){
if(br.dismissal&&(br.dismissal.how==='caught_behind'||br.dismissal.how==='caught'))return'keeper_catch';
if(!br.dismissal&& !kc.caught&& !kc.rope)return'keeper_drop';
}

if(br.extrasType==='wide')return br.dismissal&&br.dismissal.how==='stumped'&& !freeHit&&events.indexOf('free_hit_survived')<0?'stumped_wide':'wide';

if(br.extrasType==='noball'&& !br.boundary)return(a.format||(c&&c.format)||(a.match&&a.match.format))==='TEST'?'noball_test':'noball';
if(br.dismissal&&(freeHit||br.extrasType==='noball'||events.indexOf('free_hit_survived')>=0))return'free_hit_saved';
if(br.dismissal){
var how=br.dismissal.how;
if(how==='bowled'||how==='lbw'||how==='played_on'||how==='caught_behind'||how==='stumped'||how==='hit_wicket')return how;
if(p&&p.catchBy&&p.catchBy.index=== -2)return'caught_and_bowled';

if(p&&p.catchBy&&(p.catchBy.id==='slip'||p.catchBy.id==='slip2'||p.catchBy.id==='gully'))return'caught_slip';
if(p&&p.catchBy&&(p.catchBy.id==='shortLeg'||p.catchBy.id==='sillyPoint'||(c&&c.edgeKind==='bat_pad')))return'caught_bat_pad';
if(p&&p.boundaryCatch)return'boundary_catch';
return'caught';
}
if(events.indexOf('hundred')>=0)return'hundred';
if(events.indexOf('fifty')>=0)return'fifty';
if(p&&p.dropped)return'dropped';

if(p&&p.save)return p.save.kind==='relay'?'save_relay':p.save.kind==='dive'?'save_dive':'save_boundary';
if(p&&p.saveMissed&&(br.boundary===6||p.result==='six'))return'save_missed';
if(br.boundary===6||(p&&p.result==='six')){
if(freeHit&&rnd(rng)<0.4)return'free_hit';
if(grade==='perfect'&&rnd(rng)<0.35)return'perfect';
return'six';
}
if(br.boundary===4||(p&&p.result==='four')){
if(c&&c.edge&&c.edge!=='none')return'edge_four';
if(freeHit&&rnd(rng)<0.3)return'free_hit';
if(grade==='perfect'&&rnd(rng)<0.3)return'perfect';
return'four';
}
var runs=br.runs|0;
if(runs>0){
if((grade==='ok'||grade==='edge'||(c&&c.edge&&c.edge!=='none'))&&rnd(rng)<0.4)return'mistimed';
return runs>=3?'runs3':runs===2?'runs2':'runs1';
}

if((br.byes|0)>0&& !br.extrasType)return(br.byesType==='bye'?'bye':'legbye')+(br.byes>1?'s':'');
if(c){
if(c.anim==='duck')return'duck';
if(c.missOutcome==='pad_not_out')return'pad_not_out';

var test=(a.format||c.format)==='TEST';
if(!c.shot||c.anim==='leave')return test&&rnd(rng)<0.5?'test_leave':'leave';
if(test&&c.defence&&c.connected&&(!c.edge||c.edge==='none')&&rnd(rng)<0.5)return'test_defence';
if(!c.connected)return'beaten';

if(c.edge&&c.edge!=='none'&&rnd(rng)<0.85)return'edge_dot';


if((grade==='ok'||grade==='edge')&&rnd(rng)<0.3)return'mistimed_dot';
}
return'dot';
}

function namesFor(a){
var m=a.match||null,br=a.ballResult||null,p=a.play||null;
var batter=nameOf(a.batter),bowler=nameOf(a.bowler),fielder=a.fielder?nameOf(a.fielder):null;

var bat0=a.batter||null,bw0=a.bowler||null,fd0=a.fielder||null,pt0=null;
if(m){
var lb=m.lastBall&&br&&m.lastBall.result===br?m.lastBall:null;
if(!batter)batter=lb&&lb.batter?nameOf(lb.batter):nameOf(m.batters&&m.batters[m.strikerIdx]);
if(!bowler)bowler=lb&&lb.bowler?nameOf(lb.bowler):nameOf(m.bowlers&&m.bowlers[m.bowlerIdx]);
if(!bat0)bat0=lb&&lb.batter?whoIn(m.batters,lb.batter):(m.batters&&m.batters[m.strikerIdx])||null;
if(!bw0)bw0=lb&&lb.bowler?whoIn(m.bowlers,lb.bowler):(m.bowlers&&m.bowlers[m.bowlerIdx])||null;
if(Array.isArray(m.batters)){
var s0=m.batters[m.strikerIdx],n0=m.batters[m.nonStrikerIdx];
pt0=s0&&s0!==bat0&& !(bat0&&s0.short===bat0)?s0:n0&&n0!==bat0&& !(bat0&&n0.short===bat0)?n0:null;
}
}
if(!fielder&&br&&br.dismissal&&br.dismissal.fielder){

var isLabel=p&&(br.dismissal.fielder===p.fielderLabel||(p.catchBy&&br.dismissal.fielder===p.catchBy.label));
fielder=isLabel?fielderText(br.dismissal.fielder):nameOf(br.dismissal.fielder);
if(!fd0)fd0=isLabel?fdG():br.dismissal.fielder;
}
if(!fielder&&p&&p.catchBy&&p.catchBy.index=== -2){fielder=bowler;if(!fd0)fd0=bw0;}
var saver=p&&(p.save||p.saveMissed);
if(!fielder&&saver&&saver.fielder)fielder=fielderText(saver.fielder.label);
if(!fielder&&p)fielder=fielderText(p.fielderLabel);
return{batter:batter,bowler:bowler,fielder:fielder,$batter:bat0,$bowler:bw0,$fielder:fd0||(fielder?fdG():null),$partner:pt0};
}








var DOT_CATS={dot:1,mistimed_dot:1,edge_dot:1,leave:1,test_leave:1,test_defence:1,beaten:1,duck:1,pad_not_out:1};
var RUN_CATS={runs1:1,runs2:1,runs3:1,mistimed:1};
var DOT_CHIP='\u2022';




function afterSix(chips,br,applied){
var d=br&&br.dismissal,how=d?d.how:null;
if(!d||d.nonStriker||how==='run_out'||how==='retired'||how==='obstructing'|| !Array.isArray(chips))return false;
var n=chips.length-(applied===false?1:2);
return n>=0&&chips[n]==='6';
}

function ballCtx(a){
var m=a.match&&typeof a.match==='object'?a.match:null,br=a.ballResult||{};
if(!m)return null;
var lb=m.lastBall&&m.lastBall.result===br?m.lastBall:null;
var ev=a.events||(lb?lb.events:null)||[];
function rec(list,x,short){
if(x&&typeof x==='object'&&typeof x.runs==='number'&&typeof x.balls==='number')return x;
if(!Array.isArray(list)|| !short)return null;
for(var i=0;i<list.length;i++)if(list[i]&&list[i].short===short)return list[i];
return null;
}
var overs=Array.isArray(m.overs)?m.overs:[];
var cur=(ev.indexOf('over_complete')>=0?overs[overs.length-1]:m.thisOver)||[];
var chips=[],o,dots=0;
for(o=Math.max(0,overs.length-3);o<overs.length;o++)chips=chips.concat(overs[o]||[]);
chips=chips.concat(m.thisOver||[]);
for(o=chips.length-1;o>=0&&chips[o]===DOT_CHIP;o--)dots++;
var fmt=a.format||(a.contact&&a.contact.format)||m.format||null,test=fmt==='TEST';
var limit= !test&&m.oversLimit>0?m.oversLimit*6:0;
var left=limit?Math.max(0,limit-(m.balls|0)):null;
var need=m.target>0?m.target-(m.runs|0):null;

var fow=Array.isArray(m.fallOfWickets)?m.fallOfWickets:[],fallen=0,first=null;
for(o=fow.length-1;o>=0&&fow[o]&&fow[o].balls>=(m.balls|0)-18;o--){fallen++;first=fow[o];}
if(first&&(m.runs|0)-(first.runs|0)>20)fallen=0;
var maiden=ev.indexOf('over_complete')>=0&&cur.length>=6&&cur.every(function(k){return k===DOT_CHIP;});
var status=m.status;
return{m:m,ev:ev,bat:rec(m.batters,a.batter,lb&&lb.batter),bw:rec(m.bowlers,a.bowler,lb&&lb.bowler),
cur:cur,dots:dots,test:test,limit:limit,left:left,need:need,target:m.target>0,fallen:fallen,maiden:maiden,
won:ev.indexOf('target_reached')>=0||ev.indexOf('won')>=0||status==='won',
tied:ev.indexOf('tied')>=0||status==='tied',
lost:m.target>0&&(ev.indexOf('lost')>=0||(ev.indexOf('innings_over')>=0&&status==='lost'))};
}


var CTX_GAP={chase:9,dots:6,nervy:8},ctxSaid={m:null,at:{}};
function ctxCool(kind,m){
if(ctxSaid.m!==m){ctxSaid.m=m;ctxSaid.at={};}
var d=m.deliveries!==undefined?m.deliveries|0:m.balls|0,last=ctxSaid.at[kind];
return last===undefined||d-last>=CTX_GAP[kind]||d<last;
}
function ctxMark(kind,m){if(ctxSaid.m!==m){ctxSaid.m=m;ctxSaid.at={};}ctxSaid.at[kind]=m.deliveries!==undefined?m.deliveries|0:m.balls|0;}
function ballsText(n){return n===1?'one ball':n+' balls';}
function nervy(r){return!!r&&((r.runs>=45&&r.runs<=49)||(r.runs>=95&&r.runs<=99));}

function refine(cat,a,x,rng){
var br=a.ballResult||{},c=a.contact||null,p=a.play||{};
var out= !!br.dismissal&&cat!=='free_hit_saved'&&cat!=='wide';
var bnd=br.boundary===6||p.result==='six'?6:br.boundary===4||p.result==='four'?4:0;
var grade=c&&c.timing?c.timing.grade:br.timingGrade;
var edged= !!(c&&c.edge&&c.edge!=='none');


var chase= !!x&&x.need>0&&x.left>0&&x.limit>=60;
if(x&& !out){
if(x.won)return{cat:bnd===6?'win_six':bnd===4?'win_four':(br.runs|0)>0?'win_runs':'win_extra'};
if(x.tied)return{cat:'ctx_tie'};
if(x.lost)return{cat:bnd?'ctx_chase_lost_hit':'ctx_chase_lost'};
}
if(out){
if(!x)return null;
var ob=br.dismissal.nonStriker?null:x.bat,sc=ob?ob.runs|0: -1;

if(afterSix(x.cur,br))return{cat:'ctx_out_after_six'};
if(ob&&sc===0&&(ob.balls|0)<=1&&rnd(rng)<0.7)return{cat:'ctx_out_golden'};
if(ob&&sc===0&&rnd(rng)<0.45)return{cat:'ctx_out_duck'};
if(sc>=90&&sc<100&&rnd(rng)<0.8)return{cat:'ctx_out_nineties',score:sc};
if(sc>=100&&rnd(rng)<0.6)return{cat:'ctx_out_hundred',score:sc};
if(sc>=50&&sc<90&&rnd(rng)<0.35)return{cat:'ctx_out_set',score:sc};
if(x.fallen>=3&&rnd(rng)<0.5)return{cat:'ctx_collapse',fallen:numWord(x.fallen)};
if(x.bw&&br.dismissal.how!=='run_out'&&(x.bw.wickets|0)>=3&&rnd(rng)<0.35)return{cat:'ctx_haul',wkts:numWord(x.bw.wickets|0)};
return null;
}
if(bnd){
if(bnd===6&&cat==='six'&&(edged||grade==='ok'||grade==='edge'))return{cat:'six_edge'};
if(x){
if(chase&&x.left<=24&&ctxCool('chase',x.m)&&rnd(rng)<0.4){ctxMark('chase',x.m);return{cat:'ctx_chase_boundary',need:x.need,left:ballsText(x.left)};}
var nb=0,cur=x.cur;
for(var i=0;i<cur.length;i++)if(cur[i]==='4'||cur[i]==='6')nb++;
if(nb>=3&&rnd(rng)<0.5)return{cat:'ctx_over_leak',nth:ordWord(nb)};
var prev=cur.length>=2?cur[cur.length-2]:null;
if(bnd===6&&prev==='6'&&(cat==='six'||cat==='perfect')&&rnd(rng)<0.7)return{cat:'ctx_six_again'};
if(bnd===4&&prev==='4'&&cat==='four'&&rnd(rng)<0.45)return{cat:'ctx_four_again'};
}
if(cat==='four')return{cat:'four',extra:br.lofted||(c&&c.lofted)?'four_air':'four_ground'};
return null;
}
if(x&&DOT_CATS[cat]&& !(br.runs|0)&& !br.extrasType&& !(br.byes|0)){
if(x.maiden&&rnd(rng)<(x.test?0.35:0.85))return{cat:'ctx_maiden'};
if(chase&&x.left<=24&&x.need*6/x.left>=9&&ctxCool('chase',x.m)&&rnd(rng)<0.35){ctxMark('chase',x.m);return{cat:'ctx_chase_dot',need:x.need,left:ballsText(x.left)};}
if(!x.target&&x.limit&&x.left<=12&&rnd(rng)<0.5)return{cat:'ctx_death_dot'};
if(x.bat&&(x.bat.balls|0)===1&& !(x.bat.runs|0)&&rnd(rng)<0.45)return{cat:'ctx_first_ball'};
if(!x.test&&x.dots>=3&&ctxCool('dots',x.m)&&rnd(rng)<0.35){ctxMark('dots',x.m);return{cat:'ctx_dots',nth:ordWord(x.dots)};}
if(nervy(x.bat)&&ctxCool('nervy',x.m)&&rnd(rng)<0.35){ctxMark('nervy',x.m);return{cat:'ctx_nervy',score:x.bat.runs};}
}
if(x&&RUN_CATS[cat]){
if(chase&&x.need<=12&&x.left<=12&&ctxCool('chase',x.m)&&rnd(rng)<0.5){ctxMark('chase',x.m);return{cat:'ctx_chase_close',need:x.need,left:ballsText(x.left)};}
if(x.bat&&x.bat.runs>0&&x.bat.runs===(br.runs|0)&&rnd(rng)<0.55)return{cat:'ctx_off_mark'};
if(nervy(x.bat)&&ctxCool('nervy',x.m)&&rnd(rng)<0.3){ctxMark('nervy',x.m);return{cat:'ctx_nervy',score:x.bat.runs};}
}

if(cat==='dot'&&c&&c.connected&& !edged){

if(c.defence)return{cat:'dot_block',extra:'dot'};
if(p.fielderLabel&& /^bowler$/i.test(p.fielderLabel))return{cat:'dot_bowler',extra:'dot'};
if(p.fielderLabel&& !/keeper/i.test(p.fielderLabel))return{cat:'dot_field',extra:'dot'};
}
return null;
}






var ADV_POOLS={
sweep:{
four:['Swept fine. Four. Fine leg was up.','{batter} gets down and sweeps it hard. Four.',
'Down on one knee, swept, gone. Four.','Swept behind square. The rope does the rest.'],
six:['Swept, and it keeps going. Six over square leg.','{batter} sweeps it into the stand. Six.'],
runs:['Swept into the gap. They run hard.','The sweep, along the ground, for a couple.','Swept fine and they scamper.'],
dot:['The sweep, straight to the man on the ring.','Swept, and fielded. No run.','{batter} goes down for the sweep. Gets nothing.'],
caught:["The sweep, off the top edge, and taken. That's the risk.",'Tried to sweep. Top edge. Caught.',
'Swept in the air, and held. {batter} has to go.'],
bowled:['Went for the sweep and missed. That is out.','Down for the sweep, beaten. Gone.']
},
reverse_sweep:{
four:['Reverse swept fine for four. Cheeky.','{batter} flips the bat and reverse sweeps it for four.','The reverse sweep, past point. Four.'],
six:['Reverse swept for six. {bowler} has seen everything now.','The reverse, over the rope at third man. Six.'],
runs:['Reverse swept into the gap for runs.','A reverse sweep, a scampered couple.'],
dot:['The reverse sweep, fielded at point.','Reverse swept, straight to a fielder. No run.'],
caught:['The reverse sweep, a top edge, caught. That was the risk.','Reverse sweep in the air. Taken. {batter} walks.'],
bowled:['Went for the reverse sweep and missed it. Out.','The reverse sweep, beaten. Gone.']
},
scoop:{
four:['A cheeky scoop over the keeper. Four.',"Scooped over the keeper's head. Away for four.",
'{batter} scoops it fine. The keeper just turns and watches.'],
six:['Scooped over the keeper for six. Outrageous.','A scoop that clears everything. Six behind the keeper.'],
runs:['Scooped fine, and they come back for more.','A scoop, a run or two. No fielder behind there.'],
dot:['Tried the scoop. Not much on it. No run.','The scoop, off the pad. Nothing doing.'],
caught:['The scoop, off the glove, and taken. Out.','Scooped in the air and caught. Bold, and gone.'],
bowled:['Went for the scoop and missed. Out.','The scoop, missed completely. Gone.']
},
ramp:{
four:['Ramped over the slips. Four.','{batter} ramps it over the cordon. Four.','Ramped off the face, over the keeper. Four.'],
six:['Ramped over the slips and over the rope. Six.','The ramp, all the way. Six over the slips.'],
runs:['Ramped down to third man. They run.','A ramp, a couple, a nervous keeper.'],
dot:['The ramp, nothing on it. Dot.','Tried to ramp it and missed. No run.'],
caught:['The ramp, off the glove, taken behind. Out.','Ramped in the air, straight to the man. Caught.'],
bowled:['Went for the ramp and missed it. Gone.','The ramp, beaten for pace. Out.']
},

charge:{
four:['{batter} comes down the track and lofts it. One bounce, four.','Down the pitch, over the ring, into the rope. Four.',
'Charges {bowler}, gets to the pitch of it. Four down the ground.'],
six:['{batter} dances down and launches it. Six, straight.',"Comes down the track and over {bowler}'s head. Six.",
'Down the pitch, head still, swing through. Into the sightscreen. Six.','{batter} charges and clears the rope. Six down the ground.'],
runs:['Comes down the track, lofts it into the gap. They run.','Down the pitch, over the ring, back for two.'],
dot:['Comes down the track, straight to the fielder. No run.','{batter} charges, gets an inside half on it. Dot.'],
caught:['Comes down the track, does not get there. Skied, and caught.','Down the pitch, off the toe, straight to a fielder. Out.',
'The charge, a top edge, a long wait. Taken.'],
bowled:['Comes down the track and misses. The ball does not. Bowled.','Down the pitch, under the bat, into the stumps. Bowled.'],
stumped:['Comes down the track, beaten in the flight. Stumped by a mile.','{batter} charges, misses, keeps walking. Stumped by a mile.',
'Down the track too early. Missed it. Stumped.','{bowler} saw {batter.him} coming. Beaten, stumped, gone.']
}
};
(function(){
for(var sh in ADV_POOLS){
if(!Object.prototype.hasOwnProperty.call(ADV_POOLS,sh))continue;
for(var k in ADV_POOLS[sh])if(Object.prototype.hasOwnProperty.call(ADV_POOLS[sh],k))LINES['adv_'+sh+'_'+k]=ADV_POOLS[sh][k];
}
})();



var ADV_SIM={p:0.3,from:110,straight:15,death:30,own:0.85};
function advKind(br,cat){
var how=br.dismissal?br.dismissal.how:null;

if(cat==='free_hit_saved'||br.extrasType==='wide'||(how&&br.extrasType==='noball'))return null;

if(how)return how==='bowled'||how==='lbw'||how==='played_on'?'bowled':how==='stumped'?'stumped':how==='run_out'?null:'caught';
if(br.boundary===6)return'six';
if(br.boundary===4)return'four';
return(br.runs|0)>0?'runs':'dot';
}

function advCat(a,cat){
var c=a.contact,br=a.ballResult||{};
if(!c||typeof c!=='object')return null;
var shot=c.cheeky||null,kind=advKind(br,cat);
if(!kind)return null;
if(shot)return LINES['adv_'+shot+'_'+kind]&&rnd(a.rng)<ADV_SIM.own?'adv_'+shot+'_'+kind:null;

var BA=TC.BatAdv;
if((a.live&& !(BA&&BA.AI_LIVE))||(kind!=='four'&&kind!=='six')|| !c.connected||(c.edge&&c.edge!=='none')|| !c.launchAngles)return null;
var th=c.launchAngles.theta,straight=kind==='six'&&Math.abs(th)<=ADV_SIM.straight;
if(!(Math.abs(th)>=ADV_SIM.from)&& !straight)return null;
var m=a.match&&typeof a.match==='object'?a.match:null;
var fmt=String(a.format||c.format||(m&&m.format)||'').toUpperCase();
var limit=m&&m.oversLimit>0&&fmt!=='TEST'?m.oversLimit*6:0;
if(!(fmt==='T20'||fmt==='T10'||(!fmt&&limit&&limit<=120)))return null;
var bw=a.bowler&&typeof a.bowler==='object'?a.bowler:null,spin= !!(bw&&(bw.type==='spin'||(bw.player&&bw.player.bowl==='spin')));
var death=limit>0&&m&&limit-(m.balls|0)<=ADV_SIM.death;
if(!spin&&(!death||straight))return null;
if(!(rnd(a.rng)<ADV_SIM.p))return null;
shot=straight?'charge':th<0?(spin||Math.abs(th)<155?'sweep':'scoop'):spin?'reverse_sweep':'ramp';
return LINES['adv_'+shot+'_'+kind]?'adv_'+shot+'_'+kind:null;
}

function forBall(a){
a=a||{};
var cat=categoryFor(a),names=namesFor(a),r=null;

var ac=null;
try{ac=advCat(a,cat);}catch(eA){ac=null;}
if(ac)return pickLine(ac,names,a.rng,null,!!a.pop,cat,null,!!a.ran);
try{r=refine(cat,a,ballCtx(a),a.rng);}catch(e){r=null;}
if(r&&LINES[r.cat]){
for(var k in r)if(k!=='cat'&&k!=='extra')names[k]=r[k];
return pickLine(r.cat,names,a.rng,null,!!a.pop,cat,r.extra,!!a.ran);
}


return pickLine(cat,names,a.rng,cat==='dropped'?sceneOf(a):streetOf(a),!!a.pop,null,cat==='beaten'?missExtra(a):null,!!a.ran);
}


function missExtra(a){
var c=a.contact||null,side=c&&c.timing?c.timing.side:null;
return side==='late'?'miss_late':side==='early'?'miss_early':null;
}



function forOverIntro(bowler,rng,ctx){
var type=bowler&&bowler.type;
var isRival= !!(bowler&&(bowler.rival||(bowler.player&&bowler.player.rival)));
var cat=isRival?'rival_intro':type==='fast'?'intro_fast':type==='spin'?'intro_spin':'intro_medium';
var names={bowler:nameOf(bowler),$bowler:bowler||null},m=ctx&&ctx.match;
if(m&&typeof m==='object'&&Array.isArray(m.batters))names.$batter=m.batters[m.strikerIdx]||null;
if(!isRival&&m&&typeof m==='object'){
var limit=m.oversLimit>0&&m.format!=='TEST'?m.oversLimit*6:0,left=limit?limit-(m.balls|0):null;
var need=m.target>0?m.target-(m.runs|0):null,w=bowler&&typeof bowler.wickets==='number'?bowler.wickets:0;
if(left===6&&rnd(rng)<0.85){cat=need>0?'intro_last_chase':'intro_last';names.need=need;}
else if(w>=2&&rnd(rng)<0.45){cat='intro_wkts';names.wkts=numWord(w);}
else if(bowler&&bowler.balls>=12&&bowler.runs*6/bowler.balls>=11&&rnd(rng)<0.45)cat='intro_costly';
}
return pickLine(cat,names,rng);
}



function forFire(evt,names,rng){
if(!FIRE_EVENTS[evt])return null;
names=names||{};
var batter=names.batter,bowler=names.bowler;
if(names.lastBall!==undefined&&names.batters){batter=names.lastBall?names.lastBall.batter:null;bowler=names.lastBall?names.lastBall.bowler:null;}
return pickLine(evt,{batter:nameOf(batter),bowler:nameOf(bowler),$batter:batter||null,$bowler:bowler||null},rng);
}


function ctxNames(ctx){
ctx=ctx||{};
var batter=ctx.batter,bowler=ctx.bowler,fielder=ctx.fielder||null;
if(ctx.batters&&ctx.lastBall!==undefined){
batter=ctx.lastBall?whoIn(ctx.batters,ctx.lastBall.batter):(ctx.batters[ctx.strikerIdx]||null);
bowler=ctx.lastBall?whoIn(ctx.bowlers,ctx.lastBall.bowler):(ctx.bowlers&&ctx.bowlers[ctx.bowlerIdx])||null;
}
return{batter:nameOf(batter),bowler:nameOf(bowler),fielder:fielder?nameOf(fielder):null,$batter:batter||null,$bowler:bowler||null,$fielder:fielder||null};
}

function forEye(level,ctx){
ctx=ctx||{};
var lv=typeof level==='number'?Math.round(level): -1;
if(lv<0||lv>3)return null;
var cat=lv===0?'eye_new':ctx.up===false?'eye_down':lv===3?'eye_zone':lv===2?'eye_set':'eye_settling';
return pickLine(cat,ctxNames(ctx),ctx.rng);
}

function forCallout(kind,ctx){
ctx=ctx||{};
var cat='callout_'+kind;
if(!Object.prototype.hasOwnProperty.call(LINES,cat))return null;
return pickLine(cat,ctxNames(ctx),ctx.rng,null,false,null,null,!!ctx.ran);
}

function forRhythm(streak,ctx){
ctx=ctx||{};
var n=typeof streak==='number'?streak:0,cat;
if(ctx.broken)cat='rhythm_break';
else if(n>=10)cat='rhythm_max';
else if(n>=6)cat='rhythm_hot';
else if(n>=2)cat='rhythm_build';
else return null;
return pickLine(cat,ctxNames(ctx),ctx.rng);
}





function forHeat(evt,ctx){
ctx=ctx||{};
var cat=evt==='save'?(ctx.kind==='relay'?'save_relay':ctx.kind==='dive'?'save_dive':'save_boundary'):
(Object.prototype.hasOwnProperty.call(HEAT_CATS,evt)?HEAT_CATS[evt]:null);
if(!cat)return null;
return pickLine(cat,heatNames(ctx),ctx.rng,cat==='test_break'||cat==='test_new_day'?sceneOf(ctx):streetOf(ctx));
}

function heatNames(ctx){
var n=ctxNames(ctx);
if(ctx.match&&(!n.batter|| !n.bowler)){
var m=ctxNames(ctx.match);
if(!n.batter){n.batter=m.batter;n.$batter=m.$batter;}
if(!n.bowler){n.bowler=m.bowler;n.$bowler=m.$bowler;}
}
return n;
}






function forSave(save,ctx){
ctx=ctx||{};
var p=ctx.play||null;
var sv=save||(p&&(p.save||p.saveMissed))||null;
if(!sv)return null;
var missed= !!(p&&p.saveMissed&&(!p.save||p.saveMissed===sv))||(!p&&sv.runs===undefined);
var cat=missed?'save_missed':sv.kind==='relay'?'save_relay':sv.kind==='dive'?'save_dive':'save_boundary';
var n=heatNames(ctx);
if(!n.fielder&&sv.fielder){n.fielder=fielderText(sv.fielder.label);n.$fielder=fdG();}
return pickLine(cat,n,ctx.rng);
}







function forMilestone(kind,ctx){
ctx=ctx||{};
var cat='ms_'+kind;
if(!Object.prototype.hasOwnProperty.call(LINES,cat))return null;
var n=ctxNames(ctx);
var team=ctx.team?(typeof ctx.team==='string'?ctx.team:nameOf(ctx.team)):null;

return pickLine(cat,{batter:n.batter,bowler:n.bowler,fielder:n.fielder,team:team?titleCase(team):null,nth:ctx.nth||null,$batter:n.$batter,$bowler:n.$bowler,$fielder:n.$fielder},ctx.rng);
}

function forResult(summary,rng){
var s=summary||{};
var cat=s.status==='won'?'result_win':s.status==='lost'?'result_lose':
s.status==='tied'?'result_tie':'result_nets';
var team=s.battingName||null;
if(!team&&s.battingTeam&&TC.Data&&TC.Data.getTeam){
var t=TC.Data.getTeam(s.battingTeam);
team=t&&(t.short||t.name);
}
return pickLine(cat,{team:team?titleCase(team):null},rng);
}








function lossFacts(st){
if(!st||st.status!=='lost'||st.goal||st.target===null||st.target===undefined|| !isFinite(+st.target))return null;
var need=Math.max(0,Math.round(+st.target-st.runs)),lim=isFinite(st.wicketsLimit)?st.wicketsLimit:10;
var allOut=st.wickets>=lim,left=Math.max(0,lim-st.wickets),fow=Array.isArray(st.fallOfWickets)?st.fallOfWickets:[],col=null;

for(var i=0;i<fow.length;i++){
for(var j=i+4;j<fow.length;j++){
var w=j-i,r=(fow[j].runs|0)-(fow[i].runs|0),b=(fow[j].balls|0)-(fow[i].balls|0);
if(r>25||b>36)break;
if(!col||w>col.wkts||(w===col.wkts&&r<col.runs))col={wkts:w,runs:r,from:fow[i].runs|0,at:fow[i].wicket|0};
}
}
var kind= !allOut&&need>=2&&need<=4?'close4': !allOut&&need>=5&&need<=6?'close6':allOut&&need<=10?'lastwkt'
:col?'collapse':need>=30&&need>=0.4*st.target?'heavy': !allOut&&left>=3?'slow':allOut?'allout':null;
return kind?{kind:kind,need:need,left:left,allOut:allOut,collapse:col}:null;
}

function forLoss(st,rng){
var f=lossFacts(st);
if(!f)return null;
var wk=f.kind==='collapse'?f.collapse.wkts:f.left;

var by=Math.max(1,f.need-1);
return{kind:f.kind,facts:f,line:pickLine('result_lose_'+f.kind,{need:numWord(f.need),short:numWord(by),runs:numWord(by)+(by===1?' run':' runs'),wkts:numWord(wk),score:f.collapse?(f.collapse.runs===0?"no runs":f.collapse.runs===1?"1 run":f.collapse.runs+" runs"):null},rng)};
}





function forDraw(fm,teamName){
if(!fm|| !fm.result|| !fm.result.drawn|| !Array.isArray(fm.innings))return null;
var cur=fm.innings[fm.current]||null;
for(var k=fm.innings.length-1;!cur&&k>=0;k--)cur=fm.innings[k]||null;
if(!cur)return null;
var T=fm.test||{},rain=0;
(T.weather||[]).forEach(function(x){rain+=x&&isFinite(x.overs)?x.overs:0;});
var side=cur.battingSide,name=typeof teamName==='function'?teamName(side):null;
if(!name){var tm=fm.teams&&fm.teams[side];name=tm?tm.name||tm.short||side:side;}
var lim=isFinite(cur.wicketsLimit)?cur.wicketsLimit:10,left=Math.max(0,lim-(cur.wickets|0)),ov=Math.floor((cur.balls|0)/6);
var rainWords=rain>=30?' Rain took '+Math.round(rain)+' overs.':'';
var nth=(cur.inningsNo|0)+1;

if(nth===4&& !(rainWords&&ov<20))return'Saved: '+name+' batted '+ov+(ov===1?' over':' overs')+' in the last innings, '+(left===1?'one wicket':numWord(left)+' wickets')+' left.'+rainWords;
if(rainWords)return'Rain took '+Math.round(rain)+' overs. There was no time to finish it.';
return'Time ran out in the '+ordWord(nth)+' innings.';
}














function forMoment(kind,ctx){
ctx=ctx||{};
var cat='m_'+kind;
if(!LINES[cat])return null;
if(kind==='handshake'&&ctx.teams&&calmFixture(ctx.teams[0],ctx.teams[1]))cat='m_handshake_calm';
var names={batter:nameOf(ctx.batter),bowler:nameOf(ctx.bowler),fielder:nameOf(ctx.fielder),team:nameOf(ctx.team),
$batter:ctx.batter||null,$bowler:ctx.bowler||null,$fielder:ctx.fielder||null},sc=sceneOf(ctx);
if(kind==='flyover')return pickFrom(flyoverPool(sc),names,ctx.rng,sc);
return pickLine(cat,names,ctx.rng,sc);
}



var CALM_PAIRS={'IND|PAK':1,'AFG|PAK':1,'BAN|IND':1};
var CALM_NAMES={india:'IND',pakistan:'PAK',afghanistan:'AFG',bangladesh:'BAN'};
function calmCode(t){
if(!t)return'';
var id=typeof t==='string'?t:String(t.id||t.code||t.nation||'');
var m= /(?:^|:)([A-Z]{3})(?:$|-)/.exec(id);
if(m)return m[1];
return CALM_NAMES[String(typeof t==='object'?t.name||'':t).toLowerCase().replace(/[^a-z]/g,'')]||'';
}

function calmFixture(a,b){
var x=calmCode(a),y=calmCode(b);
return!!(x&&y&&CALM_PAIRS[x<y?x+'|'+y:y+'|'+x]);
}











var WHY={
edge_swing:['Edged: {grade} timing, and it swung late.','It swung after {batter.he} had committed. {grade} timing, outside edge.',
'Late swing. The bat went where the ball was going to be.','{grade} timing, wrong line: it swung away and took the edge.',
'It moved in the air, late. The edge did the rest.','Swung late off a straight line. {grade} timing, edged.'],

knuckle:['A knuckleball: {off} on it. It dipped under the bat.','The knuckleball. Slower and dipping. {When} on it.',
'Off the knuckles, no spin. Through the shot too early.','Read pace, got a knuckleball. {Off}.'],
edge_wobble:['Wobble seam: it jagged off the pitch. {grade} timing, edged.','The seam wobbled, landed, and moved. Edged.',
'A wobble seam. No way to know which way. Edged this time.'],
edge_seam:['Edged: {grade} timing, and it seamed off the pitch.','Off the seam, late. The edge did the rest.',
'It nipped off the pitch. {grade} timing finds the edge.','Seamed after it pitched. {batter.He} played the line it was on.',
'It moved off the deck. The bat stayed where it was.'],
edge_spin:['It turned past the line {batter.he} played. Edged.','Misread the turn: {grade} timing, outside edge.',
'Dipped and turned late. The bat was a fraction off.','Played for one thing, the ball did another. Edged.',
'The spin beat the line of the bat. {grade} timing, edge.'],
edge_bounce:['It climbed on {batter.him}. Off the glove.','Extra bounce: the gloves got there before the bat.',
'It kept rising. Off the shoulder of the bat.','Bounce {batter.he} did not expect. The edge did.'],
edge_pace:['Hurried. The pace found the edge.','Too quick for the shot: {when} on it, and edged.',
'The pace did it. {Off}, outside edge.'],
top_edge:['Too {when} on the {shot}: top edge.','{Off} on the {shot}. Top edge, and up it went.',
'The {shot} came off the top of the bat. {Off}.','Top edge off the {shot}. The timing was {off}.',
'Through the {shot} too {when}. Off the top, into the air.'],
edge_band:['{Off}: thin edge.','{Off} on it. Edge and gone.',
'Edge of the timing, edge of the bat. {Off}.','A {when} jab. It found the edge.',
'{Off}. The bat only got a sliver of it.'],
edge_miscue:['{grade} timing, but off the outside half. Edged.','Not quite out of the middle: {grade}, {off}.',
'{Off}. Enough to find the edge.','{grade}, not PERFECT. The edge took it from there.',
'A fraction {when}. The edge, not the middle.'],
edge_shot:['Wrong shot for that length. Edged.','A {shot} at a {len} ball. The edge was always coming.',
'The {shot} was the wrong idea for that ball. Edged.','Shot and ball did not agree. The edge settled it.'],
loft_good:['GOOD, not PERFECT: the loft did not clear {fielder}.','Hit well, not well enough. Taken inside the rope.',
'{Off}: a few metres short of six.','Not quite out of the middle. {fielder} waited for it.',
'A GOOD loft is a catch with that field. PERFECT clears it.',
'Nearly. {fielder} took it a stride inside the rope.','Nearly middled. Not enough to clear {fielder}.'],
loft_mistimed:['Mistimed the loft: {off}.','Under it, {off}. Down to {fielder}.',
'Off the bottom of the bat. {fielder} had time.','{Off}. Lofts want PERFECT, or near it.',
'Went aerial with OK timing. {fielder} said thank you.',
'Mistimed. It went up more than out.'],
loft_new:['New at the crease, and the loft came off the toe.','Too soon to go aerial. {batter.His} eye was not in.',
'Lofted before {batter.he} was settled. It never had the legs.'],
uppish:['Kept it down? Not quite. {fielder} took it.','{grade} timing, but the {shot} went in the air.',
'Uppish. {fielder} did not have to move far.','The {shot} popped up off the face. {fielder} said yes.'],
gate:['Through the gate: it came back in.','It nipped back between bat and pad.','The gap between bat and pad was enough.',
'It came back. The bat went the other way.'],
missed:['Missed it: {off}.','{Off}. The stumps were not.','Swung and missed, {off}. Bowled.',
'Beaten for timing: {off}.','Swung {when}, and missed. Bowled.'],
across:['Across the line to a straight one.','A cross-bat {shot} at a full, straight ball. Never a good idea.',
'Played across it. Straight balls hit stumps.','Across the line at a {len} ball on the stumps.'],
low:['It kept low. Under the bat.','It stayed down. The bat did not.','A grubber. Nothing to be done about that.',
'It shot along the ground. Nearly unplayable.'],
moved:['{grade} timing, but it moved late and beat the bat.','It moved after {batter.he} committed. The bat missed, the ball did not.',
'Late movement, past the bat, into the stumps.','Played the line it started on. It finished on another.'],
shot_miss:['Wrong shot for that ball. Missed it.','A {shot} at a {len} ball on the stumps. They were hit.',
'The {shot} was never the shot for that one.'],
played_on:['Inside edge, onto the stumps.','Dragged on: {when} on it, and the inside edge did the rest.',
'Chopped on. {Off}.','Off the inside edge and into the stumps.'],
leave:['Left a straight one. The stumps disagreed.','Shouldered arms to a ball on the stumps.','No shot. That was on the stumps.',
'Let it go. It did not go anywhere but the stumps.'],
lbw:['Beaten, struck in front. {Off}.','Missed it, and the pad was in line.','Pad before bat: {off}.',
'Struck on the pad, in line. {Off}.'],
lbw_across:['Across the line, on the pads, in line.','Played across a straight one. The pad paid for it.'],
lbw_leave:['Padded up to a straight one.','No shot, in line, hitting. The umpire had an easy day.'],
run_out:['The run was never there. The throw was.','Too slow for that one. The throw beat {batter.him}.','A tight run, and a quicker throw.','Called late, and the throw was early.'],
stumped:['Down the track, beaten in the flight.','Came down to it and missed. The keeper did not.','Out of {batter.his} ground, and the bails were off.','Too far down the pitch, too soon.'],

stumped_wide:['Down the track at a wide one. Stumped, and the wide still counts.','Too far down for a ball that wide. Stumped off a wide.',
'Wide of {batter.him}, and out of {batter.his} ground. A wide, and a stumping.'],
perfect_dot:['PERFECT, and straight to {fielder}.','Timed it perfectly. Found the one man standing there.',
'Off the middle, but straight at {fielder}.','PERFECT timing, wrong address: {fielder}.',
'The sweetest strike of the over. Straight to a fielder.',
'Middled, at {fielder}. The gap was a yard away.',
'Perfect contact. The field was set for exactly that.'],
lucky_four:['Mistimed, and it still ran away for four.','{Off}. Four anyway.',
'Not off the middle. Not a problem. Four.','Off the edge for four. They all count.','All luck, no middle: four.',
'Off the toe and through a gap. Four. Accepted.'],
lucky_six:['Mistimed, and it still cleared the rope.','Off the bottom of the bat, and still over. That is pure strength.','Not the middle. Still six.',
'A mishit that kept going. Six, gratefully received.']
};
var whyMem=[],WHY_MEMORY=12;

var OFF_BAND={perfect:'a touch ',good:'a touch ',ok:'',edge:'',miss:'way too '};
function offWords(grade,when){var b=OFF_BAND[String(grade||'')];return(b===undefined?'':b)+when;}
var SHOT_WORD=[[/pull/i,'pull'],[/hook/i,'hook'],[/sweep/i,'sweep'],[/cut/i,'cut'],[/flick|glance|nudge|clip/i,'flick'],
[/punch/i,'punch'],[/block|defen/i,'push'],[/slog|heave/i,'slog'],[/drive/i,'drive']];
var LEN_WORD={yorker:'yorker-length',full:'full',good:'good-length',short:'short',bouncer:'head-high'};
function shotWord(c){
var n=String(c&&c.shotName||'');
for(var i=0;i<SHOT_WORD.length;i++)if(SHOT_WORD[i][0].test(n))return SHOT_WORD[i][1];
return c&&c.lofted?'loft':'shot';
}

function whyKey(a){
var c=a.contact||{},br=a.ballResult||{},p=a.play||null,d=a.delivery||{};
var t=c.timing||{},g=t.grade,out= !!(br.dismissal&&br.extrasType!=='noball'&& !(a.freeHit));
var edged= !!(c.edge&&c.edge!=='none');
if(out){
var how=br.dismissal.how;
if(how==='run_out')return'run_out';
if(how==='stumped')return br.extrasType==='wide'?'stumped_wide':'stumped';

if(d.variation==='knuckle'&&c.shot&& !edged&&(t.side==='early'||(typeof t.deltaMs==='number'&&t.deltaMs< -15)))return'knuckle';
if(how==='lbw'||c.padFirst)return!c.shot?'lbw_leave':c.acrossTheLine?'lbw_across':'lbw';
if(how==='played_on'||(edged&&c.edgeKind==='played_on'))return'played_on';
if(how==='bowled'){
if(!c.shot||g==='leave')return'leave';
if(c.acrossTheLine||c.why==='across')return'across';
if(c.beaten==='under')return'low';
if(c.beaten==='inside'||(c.late&&c.late.x< -0.02))return'gate';
if(g==='miss'||g==='edge'||c.why==='timing')return'missed';
if(c.why==='shot')return'shot_miss';
return c.why==='line'||c.late?'moved':'missed';
}

if(edged){
if(c.edgeKind==='top'||c.edge==='top')return'top_edge';
var cause=c.edgeCause||(c.late&&c.late.cause);
if(c.why==='line'&&cause==='seam'&&d.variation==='wobble')return'edge_wobble';
if(c.why==='line'&&cause)return cause==='swing'?'edge_swing':cause==='seam'?'edge_seam':cause==='spin'?'edge_spin':cause==='bounce'?'edge_bounce':cause==='pace'?'edge_pace':'edge_miscue';
if(c.why==='shot'||c.why==='across')return'edge_shot';
if(c.why==='band'||g==='edge'||g==='miss')return'edge_band';
return'edge_miscue';
}
if(c.lofted)return c.eyeMistime?'loft_new':g==='good'?'loft_good':'loft_mistimed';
return'uppish';
}

if(br.extrasType==='wide'||br.extrasType==='noball')return null;

if(g==='perfect'&&c.connected&& !edged&&(br.runs|0)===0&& !br.boundary&& !br.extras&&c.anim!=='duck'&& !/block/i.test(String(c.shotName||''))&&
c.format!=='TEST'&&p&&p.fielderLabel&& !p.save&& !p.dropped)return'perfect_dot';
if(br.boundary&&(edged||g==='ok'||g==='edge')&& !(p&&p.saveMissed))return br.boundary===6?'lucky_six':'lucky_four';
return null;
}


var WHY_DEEP_RE= /\brope\b|\bsix\b/i,WHY_DEEP_M=42;
function whyDeep(p){
if(!p)return true;
if(p.boundaryCatch)return true;
if(p.catchBy&&(p.catchBy.index=== -1||p.catchBy.index=== -2))return false;
var q=p.collectPos;
if(!q|| !isFinite(q.x)|| !isFinite(q.z))return true;
return Math.sqrt(q.x*q.x+q.z*q.z)>=WHY_DEEP_M;
}




function forWhy(a){
a=a||{};
var key=whyKey(a),pool=key?WHY[key]:null;
if(!pool|| !pool.length)return null;
var c=a.contact||{},t=c.timing||{},d=a.delivery||{},p=a.play||null;
var dl=typeof t.deltaMs==='number'&&isFinite(t.deltaMs)?t.deltaMs:null;
var when=t.side==='early'||(dl!==null&&dl<0)?'early':'late';
var vars={grade:t.grade==='good'?'GOOD':t.grade==='perfect'?'PERFECT':'OK',when:when,When:when==='early'?'Early':'Late',
off:offWords(t.grade,when),Off:'',shot:shotWord(c),len:LEN_WORD[d.length]||'straight'};
vars.Off=vars.off.charAt(0).toUpperCase()+vars.off.slice(1);

var list=dl===null?pool.filter(function(s){return s.indexOf('{off}')<0&&s.indexOf('{Off}')<0;}):pool;


if(!whyDeep(p))list=list.filter(function(s){return!WHY_DEEP_RE.test(s);});
if(!list.length)return null;
var fielder=p&&p.catchBy&&p.catchBy.index=== -2?'the bowler':p?fielderText(p.catchBy&&p.catchBy.label?p.catchBy.label:p.fielderLabel):null;

var mt=a.match&&typeof a.match==='object'?a.match:null,lbt=mt&&mt.lastBall?mt.lastBall.batter:null;
var bat=a.batter||(mt?(lbt?whoIn(mt.batters,lbt):mt.batters&&mt.batters[mt.strikerIdx]):null)||null;
var names={batter:nameOf(a.batter),bowler:nameOf(a.bowler),fielder:fielder||'the fielder',$batter:bat,$bowler:a.bowler||null,$fielder:'m'};
var fresh=list.filter(function(s){return whyMem.indexOf(s)<0;});
if(!fresh.length)fresh=list.filter(function(s){return s!==whyMem[whyMem.length-1];});
if(!fresh.length)fresh=list.slice();
var start=Math.floor(rnd(a.rng)*fresh.length);

for(var pass=0;pass<2;pass++){
var from=pass?list:fresh;
for(var k=0;k<from.length;k++){
var tpl=from[(start+k)%from.length];
var out=fill(lt(tpl).replace(/\{(grade|when|When|off|Off|shot|len)\}/g,function(m,v){return lv(v,vars[v]);}),names);
if(lenOf(out)<=MAX_LEN){
whyMem.push(tpl);
while(whyMem.length>WHY_MEMORY)whyMem.shift();
return out;
}
}
}
return null;
}






function forReview(ap){
var rv=ap&&ap.result;
if(!rv||rv.final!=='out')return null;
var lead=rv.umpiresCall?"Umpire's call":rv.overturned?'Given out on review':'Out on review';
if(ap.kind==='lbw'){
var t=ap.track;
if(!t|| !t.pitch|| !t.impact|| !t.wickets)return lead+': the ball was going on to hit the stumps.';
var pz=t.pitch.zone,iz=t.impact.zone,wz=t.wickets.zone;
var p=t.pitch.fullToss?'a full toss':pz==='outside_off'?'pitched outside off':'pitched in line';
var i=iz==='outside_off'?'hit outside off with no shot played':iz==='umpires_call'?'hit just in line':'hit in line';
var w=wz==='umpires_call'?'clipping the stumps':'hitting the stumps';
return lead+': '+p+', '+i+', '+w+'.';
}
if(ap.ghost||(ap.snicko&&ap.snicko.spike)||ap.kind==='caught')return lead+': UltraEdge showed a spike as the ball passed the bat.';
return null;
}


























































var STORY={

fifty_season:[
"Fifty for {batter}. {batter.His} {nth} this season. {batter.He}'s keeping count.",
"[many]{batter} nods. Routine by now: {batter.his} {nth} fifty this season.",
"[many]{batter}'s {nth} fifty of the season. Routine now. Still nice.",
"[many]Fifty again for {batter}. That's {n} this season. A habit.",
"[many]Another fifty for {batter}, the {nth} of the season.",
"{batter} raises the bat. Fifty, the {nth} time this season.",
"{batter.His} {nth} fifty this season. {batter} barely stops for it.",
"{batter} reaches fifty for the {nth} time this season. No fuss.",
"Fifty number {n} of the season for {batter}. A small wave. Done.",
"{batter} again. Another fifty, {batter.his} {nth} this season.",
"The season's {nth} fifty for {batter}. A quick wave of the bat.",
"That makes {n} fifties this season. {batter} wants a hundred."
],
hundred_season:[
"A hundred for {batter}. {batter.His} {nth} this season.",
"That's {n} hundreds this season. {batter}'s bat goes up again.",
"The {nth} hundred of {batter.his} season. {batter} knows the routine now.",
"[many]{batter} has a hundred, {batter.his} {nth} this season. Helmet off.",
"Hundred number {n} this season. {batter} keeps a straight face.",
"Another hundred, {batter.his} {nth} this season. Easy, {batter.he} makes it look.",
"{batter}, three figures again. That's {n} this season.",
"{batter.His} {nth} hundred of the season. A superb run of form.",
"{batter} brings up {batter.his} {nth} hundred of the season. Up they stand.",
"The season's {nth} hundred for {batter}. Remarkable consistency.",
"[many]That's {n} hundreds this season. {batter} is having a year.",
"A hundred, again. {batter} has {n} of them this season."
],
hundred_format:[
"{batter}'s first hundred in {fmt}. Box ticked.",
"A first hundred in {fmt} for {batter}. Took a while.",
"{batter} finally has a hundred in {fmt}. Worth it.",
"Never done it in {fmt} before. {batter} has now.",
"Three figures in {fmt} at last. {batter} takes it in.",
"{batter} adds {fmt} to the list. A first hundred.",
"That's {batter.his} first hundred in {fmt}.",
"A maiden {fmtAdj} hundred for {batter}.",
"{batter}'s maiden {fmtAdj} hundred. {batter.He} nods at the bat.",
"{fmtAdj} hundred number one for {batter}. About time.",
"The helmet comes off: a first hundred in {fmt}."
],
career_runs:[
"That's {N} career runs for {batter}. The scorer adds a comma.",
"{N} runs in {batter.his} career now.",
"{batter} passes {N} career runs. Every one of them earned.",
"Career run number {N}. {batter} gets a round of applause for it.",
"There's {N} for the career. {batter} has been busy.",
"{batter} brings up {N} career runs. A long way from run one.",
"The career ticks over {N} runs. {batter} adjusts {batter.his} gloves.",
"A career milestone: {N} runs. {batter} nods at the balcony.",
"{batter} has {N} career runs. A fine achievement.",
"And that's {N} for {batter.his} career. {batter} marks {batter.his} guard again.",
"{N} career runs for {batter}. Up on the big screen."
],
farewell_bat:[
"A {ms} in {batter.his} last match. {batter} keeps the bat up.",
"{batter.His} last match, and a {ms}. {batter} looks up. Slowly.",
"{batter} signs off with a {ms}. The ground stands.",
"A {ms} on {batter.his} farewell. Not crying. It's the wind.",
"Last match, and a {ms}. {batter} takes it all in.",
"The farewell gets a {ms}. {batter} salutes every stand.",
"{batter}'s last match has a {ms}. Of course it does.",
"A {ms} to go out on. {batter} allows {batter.himself} a smile.",
"The last chapter has a {ms} in it. Fitting.",
"A {ms} in the last match. {batter} kisses the badge."
],
farewell_bowl:[
"A {ms} in {bowler.his} last match. {bowler} keeps the ball, obviously.",
"{bowler} takes a {ms} on {bowler.his} farewell. A perfect send-off.",
"{bowler.His} last match, and a {ms}. {bowler} holds the ball up high.",
"A {ms} to sign off. {bowler} walks back to {bowler.his} mark slowly.",
"Farewell match, {ms}. {bowler} has picked {bowler.his} moment.",
"{bowler} bows out with a {ms}. The fielders mob {bowler.him}.",
"A {ms} on {bowler.his} farewell. The ball is {bowler.hers} to keep.",
"The last match has a {ms} in it. {bowler} hides a smile. Badly.",
"{bowler}, in {bowler.his} last match, takes a {ms}. Of course {bowler.he} does.",
"A farewell {ms} for {bowler}. The applause goes on a while."
],
stage_bat:[
"A {ms} in {stage}. {batter} picked {batter.his} day.",
"{batter} saves a {ms} for {stage}. Good timing.",
"A {ms} in {stage}. That one gets framed.",
"A {ms} in {stage}. No sign of nerves.",
"A {ms} when it matters. {stage}, no less.",
"Big stage, big innings. A {ms} for {batter}.",
"{batter} has a {ms} in {stage}. The bench is up.",
"A {ms} in {stage}. {batter} looks up.",
"{stage}, and a {ms}. The big days suit {batter}.",
"{batter} turns up when it counts. A {ms}, and counting."
],
stage_bowl:[
"A {ms} in {stage}. {bowler} chose {bowler.his} day well.",
"{bowler} takes a {ms} in {stage}. Big day.",
"{bowler}: ice in the veins. A {ms} in {stage}.",
"A {ms} when it counts. {bowler} barely blinks.",
"{bowler} picks {stage} for a {ms}. Sensible {bowler.man}.",
"A {ms} in {stage}. {bowler} holds up the ball.",
"Big match, big spell. A {ms} for {bowler}.",
"{bowler} makes {stage} {bowler.his} own. A {ms}.",
"{bowler}, a {ms}. The fielders mob {bowler.him}.",
"A {ms} on the big day. {bowler} looks at the ball. Then up."
],

duck_end:[
"Off the mark. After {n} ducks, {batter} will take anything.",
"{batter} is off the mark. {n} ducks in a row, and that's that.",
"There it is. {batter}, off the mark after {n} ducks.",
"Off the mark. {batter} checks the scoreboard. Not a duck. Lovely.",
"After {n} ducks, something on the board. {batter} nearly smiles.",
"The run of ducks is over. {batter} breathes out at last.",
"Off the mark at last, {batter}. {n} ducks behind {batter.him}.",
"{batter} is off the mark. After {n} noughts, the scorer smiles.",
"After {n} ducks, {batter} treats it like a hundred.",
"{batter} is off the mark. The dressing room claps.",
"No duck this time. {batter} is off the mark, at last.",
"{batter} gets off the mark. {n} ducks, and finally a run."
],
sight_hundred:[
"{batter} is {need} from {what}.",
"Nineties. {batter} is {need} from {what}.",
"{batter} needs {needRuns}. Then it's {what}.",
"{batter} needs {needRuns} for {what}.",
"{what} is {needRuns} away for {batter}.",
"The nineties. {batter} wants {what}.",
"{need} more for {what}. {batter} waits.",
"Nervous nineties for {batter}. {batter.He} looks calm.",
"{batter}, {need} short of {what}. Hush.",
"{batter} can see {what}. {needRuns} away.",
"Within reach for {batter}: {what}."
],
sight_fifty:[
"{batter} is {need} from {what}. Steady.",
"{batter}, {needRuns} from {what}. Carefully.",
"{what}: {needRuns} away. {batter}, eyes down.",
"{batter} needs {needRuns} for {what}.",
"Forties. {batter} is {need} from {what}.",
"{batter}, {need} short of {what}. Hush.",
"{batter} can see {what} from here.",
"Within reach for {batter}: {what}.",
"The forties. {batter} wants {what}.",
"{batter} is in the forties. {what} is close."
],
sight_career:[
"{batter} is {needRuns} short of {N} career runs.",
"{N} career runs are {needRuns} away. {batter} is aware.",
"{needRuns} from {N} for {batter.his} career. {batter} keeps it simple.",
"{batter} needs {needRuns} for {N} in {batter.his} career. Close now.",
"A career landmark in sight: {N}. {batter} needs {needRuns}.",
"{batter} is {need} from {N} career runs.",
"{batter}, {need} short of {N} career runs. The scorer waits.",
"Nearly there: {N} career runs. {batter} is {need} away.",
"Only {need} from {N} career runs for {batter}.",
"{batter} is closing in on {N} career runs. {need} to go."
],
stand_best:[
"{batter}'s best stand in {fmt}, this. Still going.",
"{batter} and {partner} pass {batter.his} best stand in {fmt}.",
"A career-best stand in {fmt} for {batter}. Lovely.",
"Never more in {fmt} for {batter}: {runs} together.",
"{partner} is the right {partner.man} for {batter}. A new best stand.",
"New ground for {batter}: {batter.his} biggest stand in {fmt}.",
"{runs} and counting. {batter}'s biggest stand in {fmt}.",
"{batter}: no stand in {fmt} has gone this far.",
"{batter} and {partner} keep going. {batter.His} best stand yet.",
"The biggest stand of {batter}'s career in {fmt}."
],

six_bowler:[
"[w]That's {n} sixes off {bowler} today. {bowler.He} has stopped watching.",
"{batter} has hit {bowler} for {n} sixes. A favourite, clearly.",
"The {nth} six off {bowler}. {bowler.He} has run out of lengths.",
"{bowler} again, over the rope again. That's {n} of them.",
"{batter} keeps picking {bowler} out. {n} sixes off {bowler.him} now.",
"{bowler} has gone for {n} sixes to {batter}.",
"Another one off {bowler}. That's {n}. This is getting personal.",
"{batter} likes {bowler}. That's {times} over the rope off {bowler.him}.",
"The {nth} six off {bowler}. {bowler.He} would like a different batter.",
"{n} sixes off {bowler} for {batter}. {bowler.He} isn't enjoying this.",
"Off {bowler} again. {batter} has {n} sixes off {bowler.him} already.",
"[w]{batter} has found {bowler}'s range today. {n} sixes off {bowler.him}.",

"{bowler} to {batter}: {n} sixes so far. Not a fair contest.",
"{batter} has {n} sixes off {bowler}, who checks {bowler.his} run-up.",
"Up it goes off {bowler} again. {batter}'s {nth} six off {bowler.him}.",
"{bowler} blames the wind. {batter} has {n} sixes off {bowler.him}.",
"{times} now {batter} has cleared the rope off {bowler}.",
"[w]{bowler} won't forget {batter} in a hurry. {n} sixes.",
"{batter} and {bowler}: {n} sixes and counting.",
"{bowler} looks at the sky. {batter} has {n} sixes off {bowler.him}.",
"{batter} is not sorry. That's {n} sixes off {bowler}.",
"{bowler} needs a rest. {n} sixes for {batter}."
],
h2h_had:[
"{bowler} has had {batter} {times} before. Neither forgets.",
"{bowler} to bowl. {bowler.He} has got {batter} out {times}.",
"{bowler} on. {bowler.He} has had {batter} {times}. Both counted.",
"Here's {bowler}. {n} dismissals of {batter} and counting.",
"{bowler} comes on. {batter} has fallen to {bowler.him} {times}.",
"{bowler}, a familiar problem. {bowler.He} has had {batter} {times}.",
"{bowler} again. {batter} has a record against {bowler.him}. Not good.",
"The ball goes to {bowler}. {bowler.He} has dismissed {batter} {times}.",
"{bowler} has had {batter} {times}. {bowler.He}'d like one more.",
"{batter} sees {bowler} take the ball. {times} out to {bowler.him}.",
"{bowler} into the attack. {batter} knows {bowler.him}. {times} out.",
"History, then. {bowler} has dismissed {batter} {times} before."
],
h2h_last:[
"{bowler} got {batter} out last time they met. Round two.",
"{bowler} to bowl. Last time, {batter} was {bowler.hers}. Remember that?",
"{bowler} on. {bowler.He} took {batter}'s wicket last time. Again?",
"Last time they met, {bowler} got {batter.him}. {batter} has been waiting.",
"{bowler} has the ball. {bowler.He} sent {batter} back last time.",
"Here's {bowler}. The last meeting with {batter} went {bowler.his} way.",
"{bowler} again. Last time: {batter} out. This time: we'll see.",
"{bowler}, who got {batter} last time out. A rematch, then.",
"The ball goes to {bowler}. {bowler.He} had {batter} last time.",
"{batter} faces {bowler}, who got {batter.him} last time. Fresh start."
],
h2h_never:[
"{bowler} has bowled {balls} balls at {batter}. No wicket yet.",
"{batter} has {runs} off {bowler} so far. {batter.He} has never fallen to {bowler.him}.",
"{bowler} has never got {batter} out. {balls} balls of trying.",
"{bowler} on. {batter} has taken {bowler.him} for {runs} and never fallen.",
"{batter} against {bowler}: {runs} runs, no wickets. So far.",
"{bowler} would love a first. {bowler.He}'s never had {batter} out.",
"Here's {bowler}. {batter} has {runs} off {bowler.him}, and no dismissals.",
"{bowler} to bowl. {batter} has never got out to {bowler.him}. Not once.",
"{bowler} again. {balls} balls at {batter}, no wicket. {bowler.He}'d like one.",
"{batter} has met {bowler} before. {runs} runs. Not a single wicket."
],
bunny:[
"{batter} on strike. {bowler} has had {batter.him} {times} before.",
"{bowler} to {batter}. That has gone {bowler.his} way {times} already.",
"{batter} again. {bowler} has dismissed {batter.him} {times}.",
"{bowler} has {batter}'s number. {times} now.",
"Here's {batter}. {bowler} has got {batter.him} out {times}. Both know.",
"{batter} faces {bowler}. History favours {bowler}: {times}.",
"{bowler} versus {batter}. {n} wickets to {bowler} so far.",
"{batter} takes guard. {bowler} has had {batter.him} {times}.",
"{bowler} to bowl at {batter}. {bowler.He} has had {batter.him} {times} before.",
"{batter} has fallen to {bowler} {times}. {bowler.He} checks the field."
],
rival_six:[
"Off the rival, too. Sweet for {batter}.",
"{batter} sends {bowler} into the crowd. Headline material.",
"That's the rival gone for six. {bowler} will hear about that.",
"{bowler}, of all people. {batter} enjoyed that one.",
"The rival, hit into the stands. {batter} doesn't look at {bowler.him}.",
"{batter} puts {bowler} in the back row. The papers will love it.",
"Into the stands, off {bowler}. One for the highlights.",
"{batter} saves the big one for {bowler}. Personal? Very.",
"{bowler} again, and over the rope again. The rivalry heats up.",
"Of all the bowlers to hit for six. {bowler} stares."
],
rival_wicket:[
"The rival is gone. {bowler} gives {batter.him} a long look.",
"{bowler} gets {batter}. The rivalry has a new chapter.",
"{batter} is out, and it's {bowler} who got {batter.him}. Of course it is.",
"That's the rival. {bowler} keeps the celebration small.",
"{bowler} has {batter}. The papers have their story.",
"Gone, and to {bowler}. {batter} walks past {bowler.him} without a word.",
"{bowler} wins this round. {batter} will be back.",
"The rival falls to {bowler}. The handshake later will be brief.",
"{bowler} has {bowler.his} {batter.man|wicket}. {batter} does not look back.",
"Round to {bowler}. {batter} takes the long way off."
],


rival_had:[
"{bowler} has had {batter} {times}. {bowler.He} remembers.",
"{bowler} to {batter}. {times}, the record says.",
"{bowler} again. {bowler.He} has had {batter} {times}.",
"{bowler} is on. {batter}: out to {bowler.him} {times}.",
"The {bowler.man} who has had {batter} {times}: {bowler}.",
"{bowler} v {batter}. {times} to {bowler.him} so far.",
"{bowler} marks {bowler.his} run. {bowler.He} has had {batter} {times}.",
"{bowler} comes on. {batter} knows the number.",
"{times}, {bowler} has got {batter}. The crowd knows."
],
rival_runs:[
"{runs} off {bowler} so far for {batter}. Every run counted.",
"{bowler} is on. {batter} has had {runs} off {bowler.him}.",
"{runs} runs, {batter} off {bowler}, all told.",
"{bowler} again. {batter} has {runs} off {bowler.him}.",
"{bowler} v {batter}. {runs} runs and counting.",
"{bowler} has bowled plenty at {batter}. {runs} runs' worth.",
"{batter} has {runs} off {bowler}. {bowler} wants them back.",
"{bowler} comes on. {batter} has enjoyed this before.",
"{runs} career runs off {bowler}. {batter} wants more."
],
rival_show:[
"The {stage}: {bowler} against {batter}. This is the one.",
"{bowler} v {batter}, with the {stage} on it.",
"Here it is. {bowler} to {batter}. The {stage}.",
"{bowler} and {batter}, in the {stage}. The crowd stands.",
"The {stage}. {bowler} has the ball. {batter} the bat.",
"Everyone waited for this: {bowler} to {batter}.",
"{bowler} against {batter}, with everything on it.",
"The showdown. {bowler} at {batter}.",
"{bowler} v {batter}. The {stage}. Deep breath."
],
rival_adapt:[
"{bowler} has stopped bowling short at {batter}.",
"No short stuff from {bowler} now. {batter} saw to that.",
"{bowler} pitches it up to {batter}. {bowler.He} has learned.",
"Fuller from {bowler}. {batter}'s pull taught {bowler.him}.",
"{bowler} has a new plan for {batter}: nothing short.",
"The bouncer stays in {bowler}'s pocket for {batter}.",
"{bowler} won't drop short to {batter}. Not any more.",
"{bowler} keeps it up. {batter} has punished the short one.",
"Nothing short from {bowler} now. {batter} has noticed."
],
rival_hot:[
"{bowler} read what {batter} said. It shows.",
"{batter} had words for {bowler}. {bowler} brought {bowler.his} own.",
"{bowler} looks fired up. Something {batter} said.",
"Words were said this week. {bowler} remembers.",
"{bowler} charges in. {batter}'s quote is on {bowler.his} mind.",
"{bowler} is running in angry. {batter} poked {bowler.him}.",
"{batter} said things in the paper. {bowler} read them.",
"There's an edge to {bowler} today. Blame {batter}.",
"{bowler} has a point to make. {batter} made it for {bowler.him}."
],
rival_cool:[
"{batter} was kind about {bowler}. {bowler.He} looks almost calm.",
"After {batter}'s kind words, {bowler} looks unsure.",
"{bowler} comes on, a little calmer. {batter} was polite.",
"{batter} praised {bowler} this week. The sting is out.",
"{bowler} nods at {batter}. Kind words do that.",
"Peace talks, of a sort. {bowler} looks less cross.",
"{batter} was nice about {bowler}. {bowler} is suspicious.",
"A calmer {bowler} today. {batter}'s words did that.",
"{bowler} looks almost friendly. {batter} is wary."
],
rival_last:[
"{bowler}'s last season. One more go at {batter}.",
"One more time: {bowler} to {batter}. {bowler.He} retires soon.",
"{bowler} retires this year. {bowler.He} wanted {batter} first.",
"A last season for {bowler}. {batter} is the one {bowler.he} wanted.",
"{bowler} is on {bowler.his} farewell tour. Next stop: {batter}.",
"The last chapter for {bowler}. {batter} is in it.",
"{bowler} retires soon. {bowler.He} wants {batter} one last time.",
"One last spell at {batter} for {bowler}, maybe.",
"{bowler}'s final year. {bowler.He} has saved {bowler.his} best for {batter}."
],
rival_cap:[
"{bowler} has set this field for {batter}. Everyone knows why.",
"{bowler}, their captain, has a plan for {batter}.",
"Two {bowler.men|fielders} where {batter} likes it. {bowler}'s field.",
"{bowler} moves a {bowler.man|fielder} for {batter}. Then another.",
"The captain, {bowler}, has drawn a field for {batter}.",
"{bowler} points. A {bowler.man|fielder} goes deep. {batter} notices.",
"{bowler} knows where {batter} hits it, and sets the field for it.",
"{bowler}'s trap is set for {batter}. Walk round it.",
"{bowler} has done {bowler.his} homework on {batter}. It shows."
],
rival_face:[
"{batter} walks out. {bowler} has been waiting.",
"{batter} to face {bowler}. {runs} off {bowler.him} so far.",
"Here comes {batter}. {bowler} remembers {runs} runs.",
"{batter} takes guard. {runs} off {bowler} so far.",
"{bowler} against {batter} again. {batter} likes this one.",
"{batter} is in, and {bowler} has the ball. Good.",
"{batter} out to bat. {bowler} rolls {bowler.his} shoulders.",
"{bowler} to {batter}. {batter} has had {runs} before.",
"The rival is in. {bowler} has something to prove."
],
rival_face_got:[
"{batter} walks out. {bowler} has had {batter.him} {times}.",
"{batter} to face {bowler}. Out to {bowler.him} {times}.",
"Here comes {batter}. Out to {bowler} {times}.",
"{batter} takes guard. {bowler}: {times} so far.",
"{bowler} has {batter}'s number. {times}, it says.",
"{batter} walks in. {bowler} smiles. {times}.",
"The rival is in. {bowler} has had {batter.him} {times}.",
"{bowler} to {batter} again. {times} it ended well.",
"{batter} again, and {bowler} again. {times} so far."
],
rival_out:[
"{bowler} again. That's {times} {bowler.he}'s had {batter}.",
"{bowler} gets {batter}. Again. {times} now.",
"{batter} falls to {bowler}. {times}. Another line in it.",
"It's {bowler} again. {times}. {bowler.He} doesn't celebrate.",
"Gone, to {bowler}. {batter} has heard this {times}.",
"{bowler} has {batter}. {times}. The stare says the rest.",
"{bowler}. Of course it's {bowler}. {times} now.",
"{batter} out to {bowler} again. The tally: {times}.",
"{bowler} wins this one too. {times} {bowler.he}'s had {batter}."
],
rival_hundred:[
"That's {n} off {bowler} now for {batter}. {batter.He}'s counting.",
"{batter} passes {n} off {bowler}, all told.",
"Run number {n} off {bowler}. {batter} has enjoyed this contest.",
"{n} runs, {batter} off {bowler}. That one hurt.",
"{batter} has {n} off {bowler} now. Over the years.",
"{bowler} has gone for {n} to {batter}, all told.",
"There's {n} off {bowler} for {batter}.",
"{n} career runs off {bowler}. {batter} won't say so.",
"That takes {batter} to {n} off {bowler}. {bowler.He} noticed."
],
rival_drop:[
"Dropped! {batter}, of all people. {bowler} winces.",
"{bowler} puts down {batter}. Of all the catches.",
"{bowler} drops {batter}. {batter} smiles. Briefly.",
"{batter} reprieved by {bowler}. {bowler.He} knows it.",
"Down it goes. {bowler} drops {batter}. It'll be news.",
"{batter} survives, and it's {bowler} who dropped {batter.him}.",
"Spilled. {bowler} has dropped {batter}. Of course.",
"{batter} lives. {bowler} will hear about that one.",
"A chance, and {bowler} drops {bowler.his} rival. Oh dear."
],

sel_race:[
"{partner} wants {batter}'s place. The selectors are in.",
"One place, two players: {batter} and {partner}.",
"{batter} knows {partner} is pushing. Runs would help.",
"The selectors are watching {batter}. And {partner}.",
"{partner} made runs this week. {batter} knows it.",
"{batter} or {partner}: the selectors have to choose.",
"A big day for {batter}. {partner} wants {batter.his} place.",
"The selectors' notebooks are out. {batter} v {partner}.",
"{batter} is playing for {batter.his} place. {partner} waits."
],
bogey_team:[
"{opp}: {n} goes, no win for {batter}.",
"{batter} v {opp}: played {n}, won none.",
"The bogey team: {opp}. {n} goes, no win.",
"{opp} again. {batter} has never beaten them.",
"{batter} has never beaten {opp}. {n} tries.",
"{opp}. The side {batter} can't beat. Yet.",
"{n} matches against {opp}. {batter} won none.",
"The bogey side, {opp}. {batter} would like that to end.",
"{opp} have {batter}'s number. {n} out of {n}."
],

hat_face:[
"Hat-trick ball, and {batter} is the {batter.man} facing it. No pressure.",
"{bowler} on a hat-trick. {batter} has to keep it out.",
"On a hat-trick, {bowler}. Facing it: {batter}. Everyone leans in.",
"{batter} on strike for the hat-trick ball. {batter.He} looks calm.",
"Two in two for {bowler}. {batter} would like to spoil the party.",
"The hat-trick ball, to {batter}. The slips edge closer.",
"{bowler} is on a hat-trick. {batter} has other plans.",
"{batter} faces the hat-trick ball. Of course {batter.he} does.",
"Hat-trick ball. {batter} on strike. The ground goes very quiet.",
"{bowler} wants three in three. {batter} is in the way."
],

collapse:[
"That's {n} wickets for {rRuns}. {team} have gone quiet.",
"{team} have lost {n} for {r}. Real trouble.",
"And that's {n} for {r}. {team} are in a hole.",
"A collapse: {n} wickets for {rRuns}.",
"{team}: {n} wickets for {r}. Panic setting in.",
"That makes it {n} for {r}. {team} are wobbling.",
"{team} are falling apart: {n} for {r}.",
"That's {n} for {r}. The next batter has a big job.",
"The wickets are coming in a bunch: {n} for {r}.",
"{team}: {n} for {r}. The coach looks worried.",
"Gone, and it's {n} for {r}. {team} are in a real mess.",
"Suddenly it's {n} for {r}. {team} need a partnership."
],
rate_up:[
"The asking rate is {rate} now. {team} have let it drift.",
"It's {rate} an over now, and climbing. {team} have work to do.",
"The rate climbs to {rate}. The dugout has stopped chatting.",
"Up to {rate} an over now. Time to attack.",
"Required: {rate} an over. A few overs ago it was gettable.",
"{team} need {rate} an over. The pressure is building.",
"The asking rate keeps climbing. {rate} now.",
"The chase is slipping. {rate} an over needed.",
"The required rate is {rate}. The batters look at each other.",
"It has crept up to {rate} an over. {team} need a big over."
],
rate_down:[
"The asking rate is down to {rate}. {team} are cruising.",
"Only {rate} an over needed now. The fielders know it.",
"It's {rate} an over now. {team} have this under control. For now.",
"Down to {rate} an over. The bowling side is running out of ideas.",
"The rate has come down to {rate}. Very calm, {team}.",
"{team} have brought it down to {rate} an over. On top now.",
"{team} need just {rate} an over now. Comfortable.",
"The chase is in hand. {rate} an over.",
"The asking rate falls to {rate}. {team} can breathe.",
"Just {rate} an over needed. {team} are doing this the easy way."
],
chase_hard:[
"Nobody has chased {target} in {comp} this season. {max} is the most.",
"They need {target}. The best chase in {comp} so far is {max}.",
"The best chase in {comp} this season is {max}. Today it's {target}.",
"{team} need the biggest chase in {comp} this season.",
"History says no: {max} is the top chase in {comp} this season.",
"{target} is more than anyone has chased in {comp} this season.",
"{target} to get. No side has chased that in {comp} this season.",
"{target} would be a record chase for {comp} this season.",
"Biggest chase in {comp} this season: {max}. Target: {target}.",
"{team} need {target}. Best chase this season: {max}."
],
chase_done:[
"It's been done: {max} chased in {comp} this season.",
"{team} need {target}. {max} was chased in {comp} this season.",
"Best chase in {comp} this season: {max}. This is under it.",
"{max} was chased in {comp} this season. {target} can be done.",
"They need {target}. {comp} has seen {max} chased this season.",
"Not impossible: {max} has been chased in {comp} this season.",
"Doable, says the record: {max} chased in {comp} this season.",
"{team} need {target}. A side chased {max} this season."
],
met_runs:[
"{opp} again. Last time, {batter} made {runs}.",
"Last time against {opp}: {runs} for {batter}.",
"{batter} likes {opp}. {runs} last time they met.",
"{batter} made {runs} last time. {batter.He}'d take that again.",
"{opp} have seen {batter} before. {runs} last time.",
"{batter} made {runs} the last time {batter.he} played {opp}.",
"Last time {batter} saw {opp}, {batter.he} made {runs}.",
"{opp} remember {batter}: {runs} last time.",
"{batter} has good memories of {opp}. {runs}, last time.",
"{opp} need a plan for {batter}. {runs} last time."
],
met_duck:[
"Nought for {batter} last time against {opp}. Unfinished.",
"{opp} again. Last time: a duck for {batter}. {batter.He} remembers.",
"A duck last time {batter} played {opp}. {batter.He}'d like a run.",
"{batter}: a duck against {opp} last time. A point to prove.",
"Last time {batter} faced {opp}: a duck. Clean slate.",
"{opp} had {batter} for nought last time. Moving on.",
"{batter} owes {opp} one. A duck last time.",
"Last time against {opp}, {batter} didn't trouble the scorer.",
"{opp}. Last time, a duck for {batter}. {batter.He} would rather not.",
"That duck against {opp}. {batter} wants to make amends."
],
met_won:[
"{opp} again. They lost last time. They'd like that one back.",
"Last time against {opp}: a win. {batter} would like another.",
"{opp} were beaten last time. They've had time to think.",
"The last meeting with {opp} went {batter.his} side's way. Again, please.",
"{opp}. Beaten last time. Back for more.",
"A win last time against {opp}. The dressing room liked that.",
"{opp} lost the last one. They have not forgotten.",
"{batter}'s side beat {opp} last time. They remember.",
"Last time, {opp} went home beaten. They look determined.",
"{opp} again. The last meeting was a win. Same again would do."
],
met_lost:[
"{opp} won the last one. {batter} remembers the scorecard.",
"Last time, {opp} won. A chance to put that right.",
"{opp} again. They won last time. They'll mention it.",
"The last meeting went {opp}'s way. Time to square it.",
"{opp} beat them last time. The dressing room has not forgotten.",
"Last time against {opp}: a defeat.",
"{opp} have the bragging rights from last time. For now.",
"{opp} beat {batter}'s side last time. Unfinished business.",
"{opp}. They won the last one. {batter} wants this one.",
"A defeat to {opp} last time. This is the chance to fix it."
],

captain_run:[
"{batter} has lost {n} in a row as captain. {batter.He}'d like a win.",
"Captain {batter} needs a win. {n} defeats in a row will do that.",
"{n} losses in a row for captain {batter}. The selectors watch.",
"The captain is under pressure. {n} defeats in a row for {batter}.",
"{batter}'s side have lost {n} straight. The captain looks calm.",
"A captain on a losing run: {n} in a row. {batter} needs this one.",
"Under {batter}, {n} defeats on the trot. The captaincy feels heavy.",
"{batter}: the captaincy, and {n} defeats in a row. Heavy.",
"Captain {batter} has heard the talk. {n} defeats in a row.",
"The captain wants a win. {batter} has lost the last {n}."
],
captain_wins:[
"{batter} has won {n} in a row as captain. Nobody touch anything.",
"Captain {batter}: {n} wins on the trot. The job suits {batter.him}.",
"Under {batter}, {n} straight wins.",
"{batter}'s side have won {n} in a row. The captain stays calm.",
"A captain on a roll: {n} wins in a row for {batter}.",
"{batter} leads them out after {n} wins in a row. Same again.",
"The winning run under {batter} is at {n}.",
"Captain {batter} has won {n} on the trot. Lucky, or good.",
"{batter}'s side have won the last {n}. Change nothing.",
"The captain's record lately: {n} wins in a row. {batter} shrugs."
],
debutant:[
"{bowler} on {fmt} debut. Here's {bowler.his} first over.",
"A first {fmt} over for {bowler}. The keeper gives {bowler.him} a nod.",
"{bowler}, on {fmt} debut, gets the ball. {bowler.His} hands look steady.",
"Debut day for {bowler}. {bowler.His} first over in {fmt} cricket.",
"First {fmt} over for {bowler}. A nervous moment.",
"{bowler} has waited a long time for this. {bowler.His} first {fmt} over.",
"{bowler}, a {fmt} debutant, marks out {bowler.his} run. Twice, to be safe.",
"New cap {bowler} into the attack. {bowler.His} first {fmt} over.",
"{bowler} bowls on {fmt} debut. The shirt still has its creases.",
"A {fmt} debut for {bowler}. {bowler.He} measures {bowler.his} run-up very carefully."
],
stage_semi:[
"A {ev} semi-final. Every ball is a big ball now.",
"The {ev} semi-final. One win from the final.",
"Semi-final day. The {ev} final is one win away.",
"{ev} semi-final. Nerves everywhere.",
"Knockout cricket. A {ev} semi. Lose and go home.",
"A {ev} semi. Two teams, one place in the final.",
"The {ev} semi-final. The final is close now.",
"A semi-final. The {ev} final is one good day away.",
"Big day. A {ev} semi-final, and everybody knows it.",
"The {ev} semi. Win, and there's a final to play."
],
stage_final:[
"The {ev} final. Nobody here wants to be second.",
"A final. The {ev} is one win away.",
"{ev} final day. The trophy is in the building.",
"The {ev} final. Months of cricket, down to this.",
"[w]Final day. Somebody lifts the {ev} trophy today.",
"Every run will be remembered. It's the {ev} final.",
"This is the {ev} final. Deep breaths, everyone.",
"One match left in the {ev}. This one.",
"One match, one trophy. The {ev} final.",
"The big one. The {ev} final."
],

birthday:[
"It's {batter}'s birthday this week. The team has a cake hidden.",
"Happy birthday to {batter}. There is a cake in the dressing room.",
"{batter}'s birthday week. {batter.He}'d love a big score.",
"A birthday for {batter} this week. Runs would be the best present.",
"{batter} has a birthday this week. The crowd may sing.",
"Birthday week for {batter}. The team have bought a cake.",
"{batter} is a year older this week. Same forward defence.",
"Many happy returns to {batter}. Mostly to the boundary, {batter.he} hopes."
],
booed:[
"{batter} walks out to boos. They remember the edge here.",
"Boos for {batter}. This crowd has not forgotten last time.",
"The crowd's favourite villain is back. {batter} hears every boo.",
"They boo {batter} all the way to the middle. {batter.He} nods back.",
"{batter} is booed in. {batter.He} did not walk here last time.",
"A frosty welcome for {batter}. The crowd remember the nick.",
"Boos ring round for {batter}. {batter.He} marks {batter.his} guard regardless.",
"{batter} gets the full villain treatment here. Boos, and a whistle."
],
walked_before:[
"The umpires remember: {batter} walked when {batter.he} didn't have to.",
"{batter} is a walker. The umpires know it.",
"A walker, {batter}. The umpires have not forgotten.",
"{batter} walked once when {batter.he} didn't have to. It's remembered.",
"The umpires speak well of {batter}. {batter.He} walks.",
"Honest {batter}, they call {batter.him}. {batter.He} walked once. It stuck.",
"{batter} walks when {batter.he} hits it. The umpires appreciate that.",
"There's respect for {batter} out here. {batter.He} walked once."
],
farewell_start:[
"{batter.His} last match. {batter} takes the field. Slowly.",
"{batter}'s farewell. {batter.He}'d like one more wicket. Or one more catch.",
"The last match of {batter}'s career. Everyone is watching {batter.him}.",
"A farewell for {batter}. The crowd has come for {batter.him}.",
"One last match for {batter}. Every ball is the last of something.",
"{batter}'s last game. {batter.He} takes a long look around the ground.",
"Farewell match. {batter} jogs to {batter.his} spot.",
"{batter} plays {batter.his} last match. The applause started early.",
"[w]The end of a career, today, for {batter}.",
"Last match for {batter}. The fielders keep looking at {batter.him}."
],



derby:[
"{ev}. Nobody here came just for the cricket.",
"{ev} today. The bragging rights are on the table.",
"{team} v {opp}. This is no ordinary game.",
"{ev}. Half the ground won't speak to the other.",
"{ev}. A different noise, and plenty of nerves.",
"{ev}. The players shook hands at the toss. Briefly.",
"Derby day. {team} and {opp} have history. Loud history.",
"{ev}. Every run will be argued about for a year."
],


derby_calm:[
"{ev}. Pride on the line, and the ground knows it.",
"{ev} today. The bragging rights are on the table.",
"{ev}. A different noise, and plenty of nerves.",
"{team} v {opp}. A full ground and a good pitch.",
"{ev}. Both sides have picked their best eleven.",
"{ev}. A big match, and both sides know it.",
"{ev}. Every run will be cheered by somebody.",
"{team} v {opp}. The best cricket of the season, we hope."
],
derby_here:[
"{opp} haven't won here in {n} visits. Everyone knows.",
"{n} visits here, no win for {opp}. They even changed the bus.",
"{opp} have come here {n} times without a win. Not once.",
"No win here for {opp} in {n} visits. The away end has noticed.",
"{opp} again, and still no win here in their last {n}.",
"Last {n} visits here: no win for {opp}. They'd like one.",
"{opp} keep coming here. No win in {n} visits.",
"{n} visits here, still no win for {opp}. The crowd counts."
],
derby_streak:[
"{team} have won the last {n} derbies. {opp} noticed.",
"{n} derbies in a row for {team}. {opp} want one back.",
"{team}: {n} derby wins in a row. {opp} are tired of it.",
"The last {n} derbies have gone {team}'s way.",
"{n} derby wins running for {team}. That's the story so far.",
"{team} have had the last {n} of these. Bragging rights: theirs.",
"The last {n} derbies have hurt {opp}.",
"{team} won the last {n}. {opp} think of little else."
]
};
var STORY_KEY='tonk.story.v1';

var STORY_BUDGET={T10:3,T20:4,ODI:5,TEST:7,QP:2};
var STORY_GAP={T10:12,T20:18,ODI:30,TEST:48,QP:8};

var STORY_EARLY={T10:18,T20:30,ODI:60,TEST:90,QP:0};
var STORY_MAX={six_bowler:2,collapse:2,h2h:2,bunny:2,rate:2,rival:2};


var STORY_COOL={met:3,h2h:2,bunny:2,chase:2,captain:4,rate:1,sel:3,bogey:2};


function storyPop(br,events){
br=br||{};
if((events||[]).indexOf('wicket')>=0)return/^(out|bowled|lbw|caught|run out|stumped|hit wicket|played on|gone)\b/i;
if(br.extrasType==='wide')return/^(wide|one|two|three|four|five|\d)\b/i;
if(br.extrasType==='noball')return/^(no ball|free hit)\b/i;
if(br.boundary===6)return/^(six|maximum|6)\b/i;
if(br.boundary===4)return/^(four|boundary|4)\b/i;
var n=(br.runs|0)||(br.byes|0);
if(n>0)return new RegExp('^('+NUM_W[Math.min(20,n)]+'|'+n+(n===1?'|single|a single':'')+'|leg bye|bye)\\b','i');
return/^(dot( ball)?|blocked|beaten|left( alone)?|leave|not out|too early)\b/i;
}
var NUM_W=['nought','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen',
'fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
var ORD_W=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth',
'thirteenth','fourteenth','fifteenth','sixteenth','seventeenth','eighteenth','nineteenth','twentieth'];
function numWord(n){n=Math.round(+n||0);return n>=0&&n<=20?NUM_W[n]:String(n);}
function ordWord(n){
n=Math.round(+n||0);
if(n>=1&&n<=20)return ORD_W[n];
var s=['th','st','nd','rd'],v=n%100;
return n+(s[(v-20)%10]||s[v]||s[0]);
}
function thousands(n){return String(Math.round(+n||0)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function timesWord(n){return n===1?'once':n===2?'twice':numWord(n)+' times';}
function runsWord(n){return n===0?'no runs':numWord(n)+(n===1?' run':' runs');}
function rateText(v){var r=Math.round(v*10)/10;return r===Math.round(r)?String(Math.round(r)):r.toFixed(1);}
function h36(s){var x=2166136261>>>0;s=String(s);for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)>>>0;}return x.toString(36);}
function sid(v){return v===null||v===undefined?null:String(v);}
function pidOf(x){var pl=x&&x.player?x.player:x;return pl&&typeof pl==='object'?sid(pl.id):null;}


var SF=null,FACTS={id:null,f:null};
function sfLoad(){
if(SF)return SF;
var o=null;
try{var ls=root.localStorage;o=ls?JSON.parse(ls.getItem(STORY_KEY)||'null'):null;}catch(e){o=null;}
SF=o&&typeof o==='object'&&o.v===1?o:{v:1,lm:{},km:{},seq:0,m:null};
if(!SF.km||typeof SF.km!=='object'||Array.isArray(SF.km))SF.km={};
if(!SF.lm||typeof SF.lm!=='object'||Array.isArray(SF.lm))SF.lm={};
if(SF.m&&(typeof SF.m!=='object'||typeof SF.m.said!=='object'))SF.m=null;
return SF;
}
function sfSave(){try{var ls=root.localStorage;if(ls)ls.setItem(STORY_KEY,JSON.stringify(SF));}catch(e){}}

function storyMatch(ctx){
var S=sfLoad(),id=String(ctx.id||''),clock= +ctx.clock||0,M=S.m;
if(!M||M.id!==id||clock<(+M.clock||0)){
S.seq=(S.seq|0)+1;
M=S.m={id:id,seq:S.seq,clock:clock,n:0,at: -1e9,said:{},kinds:{},six:{},sixFrom:{}};
if(FACTS.id!==id)FACTS={id:null,f:null};
}
M.clock=clock;
return M;
}

function fmtKey(fm,st){
var f=String((fm&&fm.format)||(st&&st.format)||'').toUpperCase();
if(f==='TEST'||f==='ODI'||f==='T20'||f==='T10')return f;
var o=st&&isFinite(st.oversLimit)?st.oversLimit:0;
return o>=40?'ODI':o>=15?'T20':o>=8?'T10':'QP';
}

function fmtWords(format,level){
if(level==='international')return format==='TEST'?['Test cricket','Test']:format==='ODI'?['ODIs','ODI']:['T20Is','T20I'];
if(level==='franchise')return['franchise cricket','franchise'];
if(level==='domestic')return format==='TEST'?['first-class cricket','first-class']:format==='ODI'?['List A cricket','List A']:['domestic T20s','domestic T20'];
if(level==='A')return format==='TEST'?['first-class cricket','first-class']:format==='ODI'?['List A cricket','List A']:['A-side T20s','A-side T20'];
return['club cricket','club'];
}
function teamText(t){var s=t?String(t.name||t.short||''):'';return/[a-z]/.test(s)?s:titleCase(s);}






function storyFacts(p,fm,o){
o=o||{};
var f={pro:false,youId:fm&&fm.playerId!==undefined?sid(fm.playerId):null,fmt:fmtKey(fm,o.st),format:fm?fm.format:null,
level:fm?fm.level||null:null,rival:fm&&fm.rival&&fm.rival.id!==undefined?fm.rival:null,farewell:false,
nick:null,all:null,season:null,fl:null,it:null,ducks:0,h2h:null,stakes:null,ev:null,cap:null,met:null,
chase:null,stand:null,sel:null,bogey:null};

try{f.derby=fm&&fm.derby&&typeof fm.derby==='object'&&fm.derby.name?fm.derby:null;}catch(e){f.derby=null;}
var Pr=TC.Pro;
if(!p|| !fm|| !Pr||typeof Pr.stats!=='function'||f.youId===null)return f;
f.pro=true;
f.intl=fm.level==='international';
try{
var all=Pr.stats(p),se=Pr.stats(p,{season:p.season}),fl=Pr.stats(p,{format:fm.format,level:fm.level});
f.all={h50:all.batting.h50|0,h100:all.batting.h100|0,runs:all.batting.runs|0};
f.season={h50:se.batting.h50|0,h100:se.batting.h100|0};
f.fl={h50:fl.batting.h50|0,h100:fl.batting.h100|0};
if(f.intl){var it=Pr.stats(p,{level:'international'});f.it={h50:it.batting.h50|0,h100:it.batting.h100|0};}
}catch(e){f.all=f.season=f.fl=f.it=null;}
var log=p.stats&&Array.isArray(p.stats.log)?p.stats.log:[];
try{

var inns=[];
log.forEach(function(e){
if(!e|| !e.bat)return;
if(Array.isArray(e.bat.inns)&&e.bat.inns.length)e.bat.inns.forEach(function(x){inns.push({r:x[0]|0,no: !!x[2]});});
else inns.push({r:e.bat.runs|0,no: !!e.bat.notOut});
});
for(var i=inns.length-1;i>=0&&inns[i].r===0&& !inns[i].no;i--)f.ducks++;
}catch(e){f.ducks=0;}
try{f.h2h=p.stories&&p.stories.h2h&&typeof p.stories.h2h==='object'?p.stories.h2h:null;}catch(e){f.h2h=null;}
var ev=null;
try{ev=typeof Pr.nextEvent==='function'?Pr.nextEvent(p):null;}catch(e){ev=null;}
if(ev&&fm.eventKey&&ev.key!==fm.eventKey)ev=null;
var stk=null;
try{stk=typeof Pr.matchStakes==='function'?Pr.matchStakes(p,fm):null;}catch(e){stk=null;}
if(stk){
f.farewell= !!stk.farewell;
var E=stk.event||null;


var evName=(E&&E.name?String(E.name):ev&&ev.competition?String(ev.competition.name||''):'').replace(/\s+final$/i,'');
f.stakes={final: !!stk.final|| !!(E&&E.final),semi: !!stk.semi|| !!(E&&E.semi),captain: !!stk.captain,
ev:E&& /world cup/i.test(evName)?'World Cup':evName,world: !!E};
}
if(ev){
f.ev={opp:ev.opponent?String(ev.opponent.name||''):'',team:ev.team||null,comp:ev.competition?String(ev.competition.name||''):''};

try{
var on=f.ev.opp.toLowerCase();
for(var j=log.length-1;on&&j>=0;j--){
var e=log[j];
if(!e||String(e.opp||'').toLowerCase()!==on)continue;
var one=e.bat&& !(Array.isArray(e.bat.inns)&&e.bat.inns.length>1);
f.met={runs:one?e.bat.runs|0:null,notOut:one? !!e.bat.notOut:false,won: !!e.won,lost: !e.won&& !e.tied&& !e.drawn&& !e.nr,before:(e.season|0)<(p.season|0)};
break;
}
}catch(e2){f.met=null;}

try{
var Cp=TC.ProCaptain,key=stk&&stk.captain&&Cp&&typeof Cp.keyFor==='function'&&p.captaincy?Cp.keyFor(p,ev.team&&ev.team.ref?ev.team.ref:ev.team,ev.format||fm.format):null;
var role=key&&p.captaincy.roles?p.captaincy.roles[key]:null,last=role&&Array.isArray(role.last)?role.last:[];
if(role){
var L=0,W=0,k2;
for(k2=last.length-1;k2>=0&&last[k2]==='L';k2--)L++;
for(k2=last.length-1;k2>=0&&last[k2]==='W';k2--)W++;
f.cap={lost:L,won:W};
}
}catch(e3){f.cap=null;}

try{
var fx=p.cur&&Array.isArray(p.cur.queue)?p.cur.queue[0]:null,comp=fx&&p.cur.comps?p.cur.comps[fx.comp]:null;
var g=comp&&comp.lg&&Array.isArray(comp.lg.g)?comp.lg.g:[],n=0,max=0;
if(fm.format!=='TEST')g.forEach(function(x){
if(!Array.isArray(x)|| !Array.isArray(x[5])||x[5].length<2||(x[4]&5))return;
var sc=x[5],a=sc[0],b=sc[1];
if(!Array.isArray(a)|| !Array.isArray(b)||x[3]<0)return;
n++;
if(x[3]===b[0]&&b[1]>max)max=b[1]|0;
});
if(n>=4&&max>0)f.chase={max:max,games:n,comp:comp.type==='event'||comp.type==='cup'||(fx&&fx.ev)?'this tournament':comp.type==='league'?'this league':'this competition'};
}catch(e4){f.chase=null;}
}

try{
var B=p.book;
if(B&&typeof B==='object'&&(+B.from||0)<=1&&Array.isArray(B.ps)){
var best=0;
B.ps.forEach(function(x){if(x&&x.f===fm.format&&x.l===fm.level&& +x.v>best)best= +x.v;});
if(best>=40)f.stand=best;
}
}catch(e5){f.stand=null;}


try{
var SX=p.stories&&p.stories.sel;
f.sel=SX&&SX.name&& !SX.ended&&fm.level==='international'?{name:String(SX.name)}:null;
var bg=f.ev&&f.ev.opp&&p.stories&&p.stories.bogey?p.stories.bogey[f.ev.opp]:null;
f.bogey=Array.isArray(bg)&&bg[0]>=4&&bg[1]===0?{n:bg[0]|0,opp:f.ev.opp}:null;
}catch(e7){f.sel=f.bogey=null;}


try{
var LG=TC.Legend||TC.ProLegend,nk=LG&&typeof LG.nickname==='function'?LG.nickname(p):null;
if(!nk&&p.legend&&typeof p.legend==='object')nk=p.legend.nick||p.legend.nickname||null;
if(!nk&&TC.Nicknames)nk=TC.Nicknames.nickname(p,fm.level);

if(!nk&&TC.ProCare&&typeof TC.ProCare.nickname==='function')nk=TC.ProCare.nickname(p);
nk=typeof nk==='string'?nk.trim():'';
f.nick=nk?(/[a-z]/.test(nk)?nk:titleCase(nk)):null;
['A','B'].forEach(function(s){((fm.teams&&fm.teams[s]&&fm.teams[s].players)||[]).forEach(function(pl){if(sid(pl.id)===f.youId)f.plain=nameOf(pl);});});
}catch(e6){f.nick=null;}

try{f.care=TC.ProCare&&typeof TC.ProCare.matchFacts==='function'?TC.ProCare.matchFacts(p,fm):null;}catch(e8){f.care=null;}
return f;
}
function factsFor(ctx){
var id=String(ctx.id||'');
if(FACTS.id!==id|| !FACTS.f)FACTS={id:id,f:storyFacts(ctx.p||null,ctx.fm||null,{st:ctx.st})};
return FACTS.f;
}
function isYou(F,x){var id=pidOf(x);return id!==null&&F.youId!==null&&id===F.youId;}

function nameIn(F,x,salt){
if(F.nick&&isYou(F,x)&&parseInt(h36('nick:'+salt),36)%3===0)return F.nick;
return nameOf(x&&x.player?(x.short?x:x.player):x);
}

function earlierInns(F,ctx){
var fm=ctx.fm,out=[];
if(!fm|| !Array.isArray(fm.innings)||F.youId===null)return out;
for(var i=0;i<fm.innings.length&&i<(fm.current|0);i++){
var inn=fm.innings[i];
if(!inn|| !Array.isArray(inn.batters))continue;
for(var j=0;j<inn.batters.length;j++){
var b=inn.batters[j];
if(isYou(F,b)&&((b.balls|0)>0||b.out))out.push({runs:b.runs|0,out: !!b.out});
}
}
return out;
}

function logPair(ctx,batId,bwId){
var fm=ctx.fm,o={balls:0,runs:0,outs:0,sixes:0,inInn:0};
if(!fm|| !Array.isArray(fm.log))return o;
var inn=ctx.st&&ctx.st.inningsNo!==undefined?ctx.st.inningsNo:null;
for(var i=0;i<fm.log.length;i++){
var e=fm.log[i];
if(!e||sid(e.s)!==batId||sid(e.b)!==bwId)continue;
if(inn!==null&&e.i===inn)o.inInn++;
if(e.t==='wide')continue;
o.balls++;
if(!e.t||e.t==='noball'){o.runs+=e.r|0;if(e.r===6)o.sixes++;}
if(e.w&&e.w!=='run_out'&&sid(e.out)===batId)o.outs++;
}
return o;
}

function storyFill(tpl,v){
var bad=false;
tpl=lt(tpl);

tpl=tpl.replace(/\{(opp|team)\}'s\b/g,function(m,k){return v&& /s$/i.test(String(v[k]||''))?'{'+k+"}'":m;});
var out=tpl.replace(/\{(\w+)\}/g,function(m,k,off){
var x=v?v[k]:undefined;
if(x===undefined||x===null||x===''){bad=true;return m;}
x=String(lv(k,String(x)));
return off===0|| /[.!?]\s+$/.test(tpl.slice(Math.max(0,off-3),off))?capFirst(x):x;
});
return bad?null:capFirst(out);
}


function storyPick(kind,vars,tags,pop,rng){
var pool=STORY[kind];
if(!pool)return null;
var S=sfLoad(),used=Array.isArray(S.lm[kind])?S.lm[kind]:(S.lm[kind]=[]),ok=[],i;
for(i=0;i<pool.length;i++){
var t=pool[i],m= /^\[([\w,]+)\]/.exec(t),body=m?t.slice(m[0].length):t,need=m?m[1].split(','):[],fine=true;
for(var g=0;g<need.length;g++)if(!tags|| !tags[need[g]])fine=false;
if(!fine)continue;
var s=storyFill(body,vars);
if(s)s=pronFill(s,vars);
if(!s||lenOf(s)>MAX_LEN||(pop&&pop.test(s)))continue;
ok.push({h:h36(t),s:s});
}
if(!ok.length)return null;
var fresh=ok.filter(function(x){return used.indexOf(x.h)<0;});
if(!fresh.length){
used=S.lm[kind]=used.slice(-Math.min(3,ok.length-1));
fresh=ok.filter(function(x){return used.indexOf(x.h)<0;});
if(!fresh.length)fresh=ok;
}
var x=fresh[Math.floor(rnd(rng)*fresh.length)%fresh.length];
used.push(x.h);
if(used.length>pool.length)used.splice(0,used.length-pool.length);
return x.s;
}


function storyChoose(ctx,M,F,cands,pop,budget){
if(!cands.length)return null;
var S=sfLoad(),at=storyAt(ctx);
if(budget!==false){
var fk=F.fmt||'QP';
if(M.n>=(STORY_BUDGET[fk]||3)||at-M.at<(STORY_GAP[fk]||12))return null;
}
for(var i=0;i<cands.length;i++){
var c=cands[i],grp=c.group||c.kind;
if(M.said[c.key]||(M.kinds[grp]||0)>=(STORY_MAX[grp]||1))continue;
if(budget!==false&&STORY_COOL[grp]&&S.km[grp]&&(M.seq|0)-S.km[grp]>0&&(M.seq|0)-S.km[grp]<=STORY_COOL[grp])continue;
var line=storyPick(c.kind,c.vars,c.tags||null,pop,ctx.rng);

if(!line&&F.nick&&F.plain){
var plain={},swapped=false;
for(var vk in c.vars)if(Object.prototype.hasOwnProperty.call(c.vars,vk)){plain[vk]=c.vars[vk]===F.nick?(swapped=true,F.plain):c.vars[vk];}
if(swapped)line=storyPick(c.kind,plain,c.tags||null,pop,ctx.rng);
}
if(!line)continue;
M.said[c.key]=1;
M.kinds[grp]=(M.kinds[grp]||0)+1;
S.km[grp]=M.seq|0;
if(budget!==false){M.n++;M.at=at;}
sfSave();
return{kind:c.kind,line:line};
}
return null;
}

function storyAt(ctx){return ctx.at!==undefined&&ctx.at!==null&&isFinite(+ctx.at)? +ctx.at: +ctx.clock||0;}

function storyMine(ctx,st){return!!(ctx.side&&st&&(ctx.side===st.battingSide||ctx.side===st.bowlingSide));}


function earlyCands(ctx,F,out){


if(F.derby&&storyAt(ctx)<=(STORY_EARLY[F.fmt]||0)){
var dv=F.derby,dn=dv.say||titleCase(String(dv.name||'').toLowerCase()),tS=dv.teamS||dv.team,oS=dv.oppS||dv.opp;

if(dv.here&&dv.here.n>=2)out.push({kind:'derby_here',group:'derby',key:'derby',vars:{ev:dn,opp:dv.here.who==='team'?tS:oS,n:numWord(dv.here.n)}});
else if(dv.streak&&dv.streak.n>=2)out.push({kind:'derby_streak',group:'derby',key:'derby',vars:{ev:dn,team:dv.streak.who==='team'?tS:oS,opp:dv.streak.who==='team'?oS:tS,n:numWord(dv.streak.n)}});
out.push({kind:dv.calm?'derby_calm':'derby',group:'derby',key:'derby',vars:{ev:dn,team:tS,opp:oS}});
}
if(!F.pro)return;
var fm=ctx.fm,st=ctx.st,clock=storyAt(ctx),early=clock<=(STORY_EARLY[F.fmt]||0);
var youRow=null;
try{['A','B'].forEach(function(s){(fm.teams[s].players||[]).forEach(function(pl){if(sid(pl.id)===F.youId)youRow=pl;});});}catch(e){youRow=null;}
var me=youRow?nameIn(F,{player:youRow,short:youRow.short,name:youRow.name},'early:'+ctx.id):null;
if(early&&F.stakes&&F.stakes.ev&&(F.stakes.final||F.stakes.semi)){
out.push({kind:F.stakes.final?'stage_final':'stage_semi',group:'stage',key:'stage',vars:{ev:F.stakes.ev},tags:{w:F.fmt!=='TEST'}});
}

if(early&&F.farewell&&me&&fm.current===0&&fm.innings[0]&&youRow&&fm.teams[fm.innings[0].bowlingSide]&&
(fm.teams[fm.innings[0].bowlingSide].players||[]).indexOf(youRow)>=0){
out.push({kind:'farewell_start',key:'farewell',vars:{batter:me},tags:{w:F.fmt!=='TEST'}});
}
if(early&&F.cap&&me&&F.stakes&&F.stakes.captain){
if(F.cap.lost>=3)out.push({kind:'captain_run',group:'captain',key:'captain',vars:{batter:me,n:numWord(F.cap.lost)}});
else if(F.cap.won>=4)out.push({kind:'captain_wins',group:'captain',key:'captain',vars:{batter:me,n:numWord(F.cap.won)}});
}

if(early&&F.sel&&me)out.push({kind:'sel_race',group:'sel',key:'selr',vars:{batter:me,partner:nameOf({name:F.sel.name})}});
if(early&&F.bogey&&me)out.push({kind:'bogey_team',group:'bogey',key:'bogey',vars:{batter:me,opp:F.bogey.opp,n:numWord(F.bogey.n),team:teamText(youSide(fm,F))}});

if(early&&me&&F.care){
if(F.care.birthday)out.push({kind:'birthday',group:'bday',key:'bday',vars:{batter:me}});
if(F.care.booed)out.push({kind:'booed',group:'care',key:'booed',vars:{batter:me}});
else if(F.care.walked)out.push({kind:'walked_before',group:'care',key:'walked',vars:{batter:me}});
}
if(early&&F.met&&me&&F.ev&&F.ev.opp){
var m=F.met,opp=F.ev.opp;
if(m.runs!==null&&m.runs>=50)out.push({kind:'met_runs',group:'met',key:'met',vars:{opp:opp,batter:me,runs:m.runs+(m.notOut?' not out':'')}});
else if(m.runs===0&& !m.notOut)out.push({kind:'met_duck',group:'met',key:'met',vars:{opp:opp,batter:me}});
else if(m.won&&m.before)out.push({kind:'met_won',group:'met',key:'met',vars:{opp:opp,batter:me}});
else if(m.lost&&m.before)out.push({kind:'met_lost',group:'met',key:'met',vars:{opp:opp,batter:me}});
}

if(F.chase&&st&&fm.current===1&&st.target&&(st.balls|0)<=18&&st.status==='in_progress'){
var cv={team:teamText(st.battingTeam),target:String(st.target),max:String(F.chase.max),comp:F.chase.comp};
if(st.target>F.chase.max)out.push({kind:'chase_hard',group:'chase',key:'chase',vars:cv,tags:{w:true}});
else if(st.target>=F.chase.max-20)out.push({kind:'chase_done',group:'chase',key:'chase',vars:cv});
}
}

function qpSix(M,ctx,br,bat,bw){
var st=ctx.st;
if(ctx.fm|| !st)return;
var ik=String(st.seed>>>0);
if(!(ik in M.sixFrom))M.sixFrom[ik]=(st.deliveries|0)-1;
if(br.boundary!==6|| !bat|| !bw)return;
var k=ik+'|'+String(bat.short||bat.name)+'|'+String(bw.short||bw.name);
M.six[k]=(M.six[k]||0)+1;
sfSave();
}
function sixCount(M,F,ctx,bat,bw){
if(ctx.fm){
var b=pidOf(bat),w=pidOf(bw);
if(b===null||w===null)return 0;
if(ctx.fm.format==='TEST'&&b!==F.youId&&w!==F.youId)return 0;
return logPair(ctx,b,w).sixes;
}
var st=ctx.st,ik=st?String(st.seed>>>0):'';
if(!st||M.sixFrom[ik]!==0)return 0;
return M.six[ik+'|'+String(bat.short||bat.name)+'|'+String(bw.short||bw.name)]||0;
}

function storyBall(ctx,a){
ctx=ctx||{};a=a||{};
var M=storyMatch(ctx),F=factsFor(ctx);
qpSix(M,ctx,a.br||{},a.bat||null,a.bw||null);
if(!a.free|| !ctx.st)return null;
var cands=ballCands(ctx,F,M,a),pop=storyPop(a.br,a.events);


var rcands=cands.filter(function(c){return c.group==='rival';});
if(rcands.length){var rr=storyChoose(ctx,M,F,rcands,pop,false);if(rr)return rr;}
return storyChoose(ctx,M,F,rcands.length?cands.filter(function(c){return c.group!=='rival';}):cands,pop);
}









function storySnap(fm,i){
var inn=fm&&Array.isArray(fm.innings)?fm.innings[i]:null;
if(!inn)return null;
return{c:fm.balls|0,i:i|0,r:inn.runs|0,w:inn.wickets|0,b:inn.balls|0,d:inn.deliveries|0,
o:Array.isArray(inn.overs)?inn.overs.length:0,f:Array.isArray(inn.fallOfWickets)?inn.fallOfWickets.length:0,
l:Array.isArray(fm.log)?fm.log.length:0,s:inn.status==='in_progress'?1:0};
}

function storyView(fm,s){
var inn=fm.innings[s.i],st=Object.create(inn),f=Object.create(fm);
st.runs=s.r;st.wickets=s.w;st.balls=s.b;st.deliveries=s.d;st.status=s.s?'in_progress':'complete';
st.overs=(inn.overs||[]).slice(0,s.o);st.fallOfWickets=(inn.fallOfWickets||[]).slice(0,s.f);
f.log=(fm.log||[]).slice(0,s.l);f.balls=s.c;f.current=s.i;
return{st:st,fm:f};
}
function storyReplay(ctx,a){
ctx=ctx||{};a=a||{};
var s=a.snap,fm=ctx.fm;
if(!s||typeof s!=='object'|| !fm|| !Array.isArray(fm.innings)|| !fm.innings[s.i])return null;
var M=storyMatch(ctx),F=factsFor(ctx),v=storyView(fm,s);
var c2={id:ctx.id,clock:ctx.clock,at:s.c,p:ctx.p||null,fm:v.fm,st:v.st,mode:ctx.mode,side:ctx.side||null,rng:ctx.rng};
return storyChoose(c2,M,F,ballCands(c2,F,M,a),storyPop(a.br,a.events));
}

function ballCands(ctx,F,M,a){
var st=ctx.st,br=a.br||{},ev=a.events||[],bat=a.bat||null,bw=a.bw||null;
var cands=[],wicket=ev.indexOf('wicket')>=0,salt=ctx.id+':'+storyAt(ctx);
var batYou=isYou(F,bat),bwYou=isYou(F,bw),runs=br.extrasType==='wide'?0:br.runs|0;
var batN=bat?nameIn(F,bat,salt):null,bwN=bw?nameIn(F,bw,salt):null;
if(F.pro&&batYou&& !wicket){
var before= +a.runsBefore||0,now=bat.runs|0,ea=earlierInns(F,ctx);

var ducks=F.ducks;
ea.forEach(function(x){ducks=x.runs===0&&x.out?ducks+1:0;});
if(ducks>=2&&before===0&&now>0)cands.push({kind:'duck_end',key:'duck',vars:{batter:batN,n:numWord(ducks)}});


var earlier100=ea.some(function(x){return x.runs>=100;}),earlier50=ea.some(function(x){return x.runs>=50;});
if(before<90&&now>=90&&now<100&&F.all){
var fw=fmtWords(F.format,F.level);
var what=F.all.h100===0&& !earlier100?'a maiden hundred':F.fl&&F.fl.h100===0&& !earlier100?'a maiden '+fw[1]+' hundred':'a hundred';
cands.push({kind:'sight_hundred',key:'sight100:'+(st.inningsNo|0),vars:{batter:batN,need:numWord(100-now),needRuns:runsWord(100-now),what:what}});
}else if(before<40&&now>=40&&now<50&&F.all){
var w50=F.all.h50+F.all.h100===0&& !earlier50?'a maiden fifty':F.intl&&F.it&&F.it.h50+F.it.h100===0&& !earlier50?'a maiden '+fmtWords(F.format,F.level)[1]+' fifty':null;
if(w50)cands.push({kind:'sight_fifty',key:'sight50:'+(st.inningsNo|0),vars:{batter:batN,need:numWord(50-now),needRuns:runsWord(50-now),what:w50}});
}
if(F.all){
var prior=F.all.runs,CR=[1000,2500,5000,7500,10000,15000,20000];
ea.forEach(function(x){prior+=x.runs;});
for(var ci=0;ci<CR.length;ci++){
var N=CR[ci],t0=prior+before,t1=prior+now;
if(t0<N-15&&t1>=N-15&&t1<N)cands.push({kind:'sight_career',key:'sightc:'+N,vars:{batter:batN,need:numWord(N-t1),needRuns:runsWord(N-t1),N:thousands(N)}});
}
}
}

if(F.pro&&F.stand&& !wicket&&st.partnership){
var a0=st.batters[st.strikerIdx],b0=st.batters[st.nonStrikerIdx],ps=st.partnership.runs|0;
var add=runs+(br.extras|0)+(br.byes|0);
if((isYou(F,a0)||isYou(F,b0))&&ps>F.stand&&ps-add<=F.stand){
var meRow=isYou(F,a0)?a0:b0,pt=meRow===a0?b0:a0;
cands.push({kind:'stand_best',key:'stand',vars:{batter:nameIn(F,meRow,salt),partner:nameOf(pt),runs:String(ps),fmt:fmtWords(F.format,F.level)[0]}});
}
}

if(F.pro&&F.rival){
var rid=sid(F.rival.id);

var rh=F.rival.h2h||{},rlp=rid!==null&&F.youId!==null?logPair(ctx,F.youId,rid):null;
if(batYou&&wicket&&pidOf(bw)===rid&&pidOf(a.out)===F.youId&& !(br.dismissal&&br.dismissal.how==='run_out')&&rlp){
cands.push({kind:'rival_out',group:'rival',key:'rivalo:'+((st.inningsNo|0)),vars:{bowler:bwN,batter:batN,times:timesWord((rh.outs|0)+rlp.outs)}});
}
if(batYou&& !wicket&&pidOf(bw)===rid&&rlp&&runs>0){
var tot=(rh.runs|0)+rlp.runs,was=tot-runs;
if(tot>=100&&Math.floor(tot/100)>Math.floor(was/100))cands.push({kind:'rival_hundred',group:'rival',key:'rival100',vars:{bowler:bwN,batter:batN,n:String(Math.floor(tot/100)*100)}});
}
var youR=br.playerChance&&br.playerChance.caught===false&&bat&&pidOf(bat)===rid?youRowOf(F,ctx.fm):null;

if(youR)cands.push({kind:'rival_drop',group:'rival',key:'rivald',vars:{batter:nameOf(bat),bowler:nameIn(F,{player:youR,short:youR.short,name:youR.name},salt)}});
if(batYou&&br.boundary===6&&pidOf(bw)===rid)cands.push({kind:'rival_six',key:'rival6',vars:{batter:batN,bowler:bwN}});
var outRow=a.out||null;
if(bwYou&&wicket&&outRow&&pidOf(outRow)===rid&& !(br.dismissal&&br.dismissal.how==='run_out')){
cands.push({kind:'rival_wicket',key:'rivalw',vars:{bowler:bwN,batter:nameOf(outRow)}});
}
}

if(wicket&&Array.isArray(st.fallOfWickets)&&st.fallOfWickets.length>=3){
var fwk=st.fallOfWickets,w=fwk.length,lim=F.fmt==='TEST'?[15,25,30,36,40]:[12,18,24,30,34],best=null;
for(var k=3;k<=Math.min(w,7);k++){
var r=(fwk[w-1].runs|0)-(w-k-1>=0?fwk[w-k-1].runs|0:0);
if(r<=lim[k-3])best={k:k,r:r};
}
if(best)cands.push({kind:'collapse',key:'collapse:'+(st.inningsNo|0)+':'+(st.seed>>>0),vars:{team:teamText(st.battingTeam),n:numWord(best.k),r:numWord(best.r),rRuns:runsWord(best.r)}});
}

if(br.boundary===6&&bat&&bw){
var six=sixCount(M,F,ctx,bat,bw);

if(six>=(batYou||bwYou|| !ctx.fm||storyMine(ctx,st)?2:3))cands.push({kind:'six_bowler',key:'six:'+(pidOf(bat)||bat.short)+':'+(pidOf(bw)||bw.short)+':'+six,
vars:{batter:batN,bowler:bwN,n:numWord(six),nth:ordWord(six),times:timesWord(six)},tags:{w:F.fmt!=='TEST'}});
}

if(ev.indexOf('over_complete')>=0&&F.fmt!=='TEST'&&st.target&&isFinite(st.oversLimit)&&st.status==='in_progress'){
var left=st.oversLimit*6-st.balls,need=st.target-st.runs,ov=st.overs||[];
if(left>=24&&need>=20&&ov.length>=3){
var last3=0;
for(var oi=ov.length-3;oi<ov.length;oi++)(ov[oi]||[]).forEach(function(ch){var s=String(ch),v=parseInt(s,10);last3+=s==='wd'||s==='nb'||s==='wdW'?1:isNaN(v)?0:v;});
var rr=need*6/left,was=(need+last3)*6/(left+18),odi=F.fmt==='ODI';
var vv={team:teamText(st.battingTeam),rate:rateText(rr)};
if(rr>=(odi?7.5:11)&&rr<=(odi?12:16)&&rr-was>=(odi?1.2:2))cands.push({kind:'rate_up',group:'rate',key:'rate_up:'+(st.inningsNo|0),vars:vv});
else if(rr<=(odi?4.5:6)&&rr>=3&&was-rr>=(odi?1:1.5)&&st.wickets<=5)cands.push({kind:'rate_down',group:'rate',key:'rate_down:'+(st.inningsNo|0),vars:vv});
}
}

if(!wicket&& !br.boundary&& !br.extrasType&&runs<=2)earlyCands(ctx,F,cands);
return cands;
}

function youSide(fm,F){
var t=null;
if(fm&&fm.teams&&F.youId!==null)['A','B'].forEach(function(s){if(!t&&fm.teams[s]&&(fm.teams[s].players||[]).some(function(pl){return pl&&sid(pl.id)===F.youId;}))t=fm.teams[s];});
return t;
}

function youRowOf(F,fm){
var row=null;
if(!fm|| !fm.teams||F.youId===null)return null;
['A','B'].forEach(function(s){((fm.teams[s]&&fm.teams[s].players)||[]).forEach(function(pl){if(!row&&pl&&sid(pl.id)===F.youId)row=pl;});});
return row;
}




function storyRival(ctx,a){
ctx=ctx||{};a=a||{};
var M=storyMatch(ctx),F=factsFor(ctx),R=F.rival,cands=[],salt=ctx.id+':'+ctx.clock;
if(!F.pro|| !R||R.scenes===false)return null;
var me=youRowOf(F,ctx.fm),myN=me?nameIn(F,{player:me,short:me.short,name:me.name},salt):null;
var bat=a.mode==='bat',other=bat?a.bat:a.bw,hisN=other?nameOf(other):nameOf({short:R.short,name:R.name});
if(!myN|| !hisN)return null;
var v=bat?{batter:hisN,bowler:myN}:{bowler:hisN,batter:myN},h=R.h2h||{},plan=R.plan||{};
var add=function(kind,extra){var o={},k;for(k in v)o[k]=v[k];for(k in extra||{})o[k]=extra[k];cands.push({kind:kind,key:'rv:'+kind,vars:o});};
if(R.stage==='showdown')add('rival_show',{stage:R.showdown==='decider'?'decider':'final'});
if(!bat){
if(R.last==='season')add('rival_last');
if(R.mood==='harder')add('rival_hot');else if(R.mood==='cooler')add('rival_cool');
if(R.captain)add('rival_cap');
if(plan.adapt&&plan.adapt.id==='noshort')add('rival_adapt');
}
if(bat)add((h.outs|0)>=2?'rival_face_got':'rival_face',{times:timesWord(h.outs|0),runs:String(h.runs|0)});
else if((h.outs|0)>=2)add('rival_had',{times:timesWord(h.outs|0)});
else if((h.runs|0)>=40)add('rival_runs',{runs:String(h.runs|0)});
var r=storyChoose(ctx,M,F,cands,null,false);
return r?r.line:null;
}

function storyIntro(ctx,a){
ctx=ctx||{};a=a||{};
var M=storyMatch(ctx),F=factsFor(ctx),st=ctx.st,bw=a.bw||null,cands=[],salt=ctx.id+':'+ctx.clock;
if(!st|| !bw)return null;
var bwId=pidOf(bw),sb=st.batters[st.strikerIdx],ns=st.batters[st.nonStrikerIdx];
var rival=F.rival&&sid(F.rival.id)===bwId;
if(F.pro&&bwId!==null&& !isYou(F,bw)&& !rival){
var me=isYou(F,sb)?sb:isYou(F,ns)?ns:null;
var row=F.h2h?F.h2h['b:'+bwId]:null;
if(me&&row&&typeof row==='object'){
var lp=logPair(ctx,F.youId,bwId),outs=(row.o|0)+lp.outs,balls=(row.b|0)+lp.balls,rs=(row.r|0)+lp.runs;
var v={bowler:nameIn(F,bw,salt),batter:nameIn(F,me,salt)};
if(outs>=2){v.n=numWord(outs);v.times=timesWord(outs);cands.push({kind:'h2h_had',group:'h2h',key:'h2h:'+bwId,vars:v});}
else if(outs===1&&((row.last&&(row.last.o|0)>=1)||lp.outs===1))cands.push({kind:'h2h_last',group:'h2h',key:'h2h:'+bwId,vars:v});
else if(outs===0&&balls>=30&&rs>=balls){v.balls=String(balls);v.runs=String(rs);cands.push({kind:'h2h_never',group:'h2h',key:'h2h:'+bwId,vars:v});}
}

var W=TC.World;
if(F.intl&&(bw.balls|0)===0&&W&&typeof W.stats==='function'){
var fk=F.format==='TEST'?'Test':F.format==='ODI'?'ODI':'T20I',ws=null,before=0;
try{ws=W.stats(bw.player?bw.player.id:null,fk);}catch(e){ws=null;}
(ctx.fm&&Array.isArray(ctx.fm.innings)?ctx.fm.innings:[]).forEach(function(inn){(inn&&inn.bowlers||[]).forEach(function(x){if(pidOf(x)===bwId)before+=x.balls|0;});});
if(ws&&(ws.m|0)===0&&before===0)cands.push({kind:'debutant',key:'debut:'+bwId,vars:{bowler:nameOf(bw),fmt:fk}});
}
}
earlyCands(ctx,F,cands);
return storyChoose(ctx,M,F,cands,null);
}


function storyPre(ctx,a){
ctx=ctx||{};a=a||{};
var M=storyMatch(ctx),F=factsFor(ctx),st=ctx.st,cands=[],salt=ctx.id+':'+ctx.clock;
if(!st|| !F.pro)return null;
var sb=st.batters[st.strikerIdx],bw=st.bowlers?st.bowlers[st.bowlerIdx]:null,sId=pidOf(sb);
if(sId!==null&&isYou(F,bw)&& !(F.rival&&sid(F.rival.id)===sId)){
var row=F.h2h?F.h2h['t:'+sId]:null,lp=logPair(ctx,sId,F.youId);
if(row&&typeof row==='object'&&lp.inInn===0){
var n=(row.o|0)+lp.outs;
if(n>=3)cands.push({kind:'bunny',key:'bunny:'+sId,vars:{batter:nameOf(sb),bowler:nameIn(F,bw,salt),n:numWord(n),times:timesWord(n)}});
}
}
earlyCands(ctx,F,cands);
return storyChoose(ctx,M,F,cands,null);
}


function storyMilestone(ctx,a){
ctx=ctx||{};a=a||{};
var M=storyMatch(ctx),F=factsFor(ctx),cands=[],kind=a.kind,salt=ctx.id+':'+ctx.clock;
if(!F.pro||a.side!=='you'|| !a.who)return null;
var me=nameIn(F,a.who,salt),ea=earlierInns(F,ctx);
var S0=F.stakes,stage= !S0|| !(S0.final||S0.semi)?null:S0.world&&S0.ev?(S0.final?'the '+S0.ev+' final':'a '+S0.ev+' semi-final')
:S0.final?'a final':'a semi-final';
var BAT={fifty:'fifty',hundred:'hundred',hundred_fifty:'150',double:'double hundred',two_fifty:'250',triple:'triple hundred',
four_hundred:'four hundred',five_hundred:'five hundred',six_hundred:'six hundred',seven_hundred:'seven hundred',
eight_hundred:'eight hundred',nine_hundred:'nine hundred',thousand:'thousand'};
if(kind==='career_runs'&&a.N)cands.push({kind:'career_runs',key:'cr:'+a.N,vars:{batter:me,N:thousands(a.N)}});
else if(BAT[kind]){
var ms=BAT[kind],sk='ms:'+kind+':'+((ctx.st&&ctx.st.inningsNo)|0);
if(F.farewell)cands.push({kind:'farewell_bat',key:sk,vars:{batter:me,ms:ms}});
if(stage)cands.push({kind:'stage_bat',key:sk,vars:{batter:me,ms:ms,stage:stage}});
if(kind==='fifty'&&F.season){
var n50=F.season.h50+1;
ea.forEach(function(x){if(x.runs>=50&&x.runs<100)n50++;});
if(n50>=2)cands.push({kind:'fifty_season',key:sk,vars:{batter:me,n:numWord(n50),nth:ordWord(n50)},tags:{many:n50>=3}});
}
if(kind==='hundred'&&F.all&&F.fl){
var e100=ea.some(function(x){return x.runs>=100;});
if(F.all.h100>0&&F.fl.h100===0&& !e100&& !(F.intl&&F.it&&F.it.h100===0)){
var fw=fmtWords(F.format,F.level);
cands.push({kind:'hundred_format',key:sk,vars:{batter:me,fmt:fw[0],fmtAdj:fw[1]}});
}
if(F.season){
var n100=F.season.h100+1;
ea.forEach(function(x){if(x.runs>=100)n100++;});
if(n100>=2)cands.push({kind:'hundred_season',key:sk,vars:{batter:me,n:numWord(n100),nth:ordWord(n100)},tags:{many:n100>=3}});
}
}
}else if(kind==='three_for'||kind==='five_for'){
var bk='ms:'+kind+':'+((ctx.st&&ctx.st.inningsNo)|0),bms=kind==='five_for'?'five-for':'three-for';
if(F.farewell)cands.push({kind:'farewell_bowl',key:bk,vars:{bowler:me,ms:bms}});
if(stage)cands.push({kind:'stage_bowl',key:bk,vars:{bowler:me,ms:bms,stage:stage}});
}
var r=storyChoose(ctx,M,F,cands,null,false);
return r?r.line:null;
}

function storyHat(ctx,a){
ctx=ctx||{};a=a||{};
var M=storyMatch(ctx),F=factsFor(ctx),st=ctx.st,bw=a.bw||null;
if(!F.pro|| !st|| !bw)return null;
var sb=st.batters[st.strikerIdx];
if(!isYou(F,sb))return null;
var salt=ctx.id+':'+ctx.clock;
var r=storyChoose(ctx,M,F,[{kind:'hat_face',key:'hat:'+(st.deliveries|0)+':'+(st.inningsNo|0),vars:{batter:nameIn(F,sb,salt),bowler:nameOf(bw)}}],false,false);
return r?r.line:null;
}


function storyReset(all){
SF=all==='reload'?null:{v:1,lm:{},km:{},seq:0,m:null};
FACTS={id:null,f:null};
if(all===true){try{var ls=root.localStorage;if(ls)ls.removeItem(STORY_KEY);}catch(e){}}
}
function storyState(){var S=sfLoad();return{m:S.m?JSON.parse(JSON.stringify(S.m)):null,decks:Object.keys(S.lm).length,facts:FACTS.f};}

function reset(){memory.length=0;whyMem.length=0;dryMem.length=0;}

TC.Commentary={

forWhy:forWhy,whyKey:function(a){return whyKey(a||{});},WHY:WHY,
forReview:forReview,
forBall:forBall,missExtra:missExtra,
forOverIntro:forOverIntro,
forResult:forResult,
forLoss:forLoss,lossFacts:lossFacts,
forDraw:forDraw,
forFire:forFire,
forEye:forEye,
forCallout:forCallout,
forRhythm:forRhythm,
forHeat:forHeat,
forSave:forSave,
forMilestone:forMilestone,
forMoment:forMoment,
calmFixture:calmFixture,

storyBall:storyBall,storyIntro:storyIntro,storyPre:storyPre,storyMilestone:storyMilestone,storyHat:storyHat,
storyRival:storyRival,
storySnap:storySnap,storyReplay:storyReplay,
storyFacts:storyFacts,storyFill:storyFill,storyReset:storyReset,storyState:storyState,STORY:STORY,
STORY_LIMITS:{budget:STORY_BUDGET,gap:STORY_GAP,early:STORY_EARLY,max:STORY_MAX},
categoryFor:categoryFor,
fill:fill,
reset:reset,
memoryReset:memoryReset,
afterSix:afterSix,

afterSixLine:function(ctx){
ctx=ctx||{};
return pickLine('ctx_out_after_six',{batter:nameOf(ctx.batter),bowler:nameOf(ctx.bowler),$batter:ctx.batter||null,$bowler:ctx.bowler||null},ctx.rng);
},
sceneOf:sceneOf,
LINES:LINES,
WHEN:WHEN,
MAX_LEN:MAX_LEN
};
})(typeof window!=='undefined'?window:globalThis);
