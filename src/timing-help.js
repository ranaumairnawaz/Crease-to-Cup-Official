























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var RUN=2,GAP=6,MAX=3;
var OFF={ok:1,edge:1,miss:1};
var LINES={
early:{normal:'LET IT BOUNCE. TAP WHEN IT REACHES YOU',swipe:'LET IT BOUNCE. SWIPE WHEN IT REACHES YOU',advanced:'LET IT BOUNCE. PLAY WHEN IT REACHES YOU'},
late:{normal:'TAP SOONER, JUST AFTER IT BOUNCES',swipe:'SWIPE SOONER, JUST AFTER IT BOUNCES',advanced:'PLAY SOONER, JUST AFTER IT BOUNCES'}
};

function fresh(){return{side:null,run:0,balls:0,last: -1e9,said:0};}
function line(side,scheme){var l=LINES[side];return l?l[scheme]||l.normal:null;}
function note(T,b,scheme){
if(!T|| !b)return null;
T.balls++;
var sd=b.early?'early':b.late?'late':OFF[b.grade]&&(b.side==='early'||b.side==='late')?b.side:null;
T.run= !sd?0:sd===T.side?T.run+1:1;
T.side=sd;
if(T.run<RUN||T.said>=MAX||T.balls-T.last<=GAP)return null;
T.said++;T.last=T.balls;T.run=0;
return line(sd,scheme);
}

TC.TimingHelp={fresh:fresh,note:note,line:line,RUN:RUN,GAP:GAP,MAX:MAX};
})(typeof window!=='undefined'?window:globalThis);
