/* The Quiet Swans - the original. He looks the way he did the night the town first went 3D. Everybody else has moved on, and hardly anybody likes to mention it. */
const PEGQ=['You feeling all right, mate? You look a bit... *stiff*.','Lovely hat. ...Is it *attached*?','Sorry. I was just looking at your *shoulders*.','Do I know you? You\u2019ve got one of those faces. ...*Sort* of.','Was that bloke always so *smooth*?','You\u2019ve got sawdust on you, love.','He hasn\u2019t *blinked*.','I had an uncle who walked like that. He was a *table*.','Have you tried yoga?','Good strong backpack, that.','I feel like I\u2019ve seen him before. Years ago. ...*Days* ago?','Don\u2019t stare. ...No, you\u2019re right, *stare*.','How does he *eat*?'],
 PEGK=['Mum, that man\u2019s made of *wood*.','Why hasn\u2019t he got a *mouth*?','Can you do the *robot*?','I drew you once.'];
let pegT=22;
function stepPeg(dt){if(mode!=='play'||!HERO.peg||G.trn||G.cine||G.car||panel||G.inB||S.gun||G.heat>.3||S.bare||(pegT-=dt)>0)return;pegT=6;
 const m=crowd.find(m=>m.ped&&!m.cop&&!m.dead&&!(m.down>0)&&!(m.fear>0)&&!(m.say>0)&&!m.fight&&hyp(m.x-S.x,m.y-S.y)<5&&hyp(m.x-S.x,m.y-S.y)>1);if(!m)return;pegT=55+Math.random()*50;
 m.a=m.to=Math.atan2(S.x-m.x,S.y-m.y);m.held=Math.max(m.held||0,3);if(Math.random()<.4)return;/* some of them only look */speak(m,fresh(isKid(m)?PEGK:PEGQ),2.8);}
{const u0=update;update=function(dt){u0(dt);stepPeg(dt);};}
/* the haircut doesn't take */
{const E=HRS.pete,e0=E.end,s0=E.start;E.end=(w,o)=>HERO.peg?o.hs==='bald'?['It came off in one *piece*.','I didn\u2019t cut that. I *unscrewed* it.']:['It\u2019s a different *helmet*. That\u2019s the best I can do.','I\u2019ve sanded round the ears.','I\u2019ll be honest. I need new *scissors*.']:e0(w,o);E.start=(w,o)=>HERO.peg?['Righto. ...Is this *hair*?','It\u2019s all one bit. How is it all one *bit*?','Hold still. ...You\u2019re very good at that.']:s0(w,o);}
