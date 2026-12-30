/* The Quiet Swans - a police officer who goes down drops his pistol, however he went down. It lands where you can see it, and you pick it up by walking over it. And officers can be run over, like anybody else. */
function takeGun(d){const i=G.dropG.indexOf(d);if(i<0)return;G.dropG.splice(i,1);gesture('pick',[d.x,.12,d.y]);noise(.1,.07,.2,1700,3);noise(.16,.04,.16,2600,5);if(d.m)d.m.ngun=1;
 if(!has('pistol')){giveGun('pistol',d.n);toast(`An ordinary police pistol, and ${d.n} rounds. X draws it.`);}else{S.ammo.pistol=(S.ammo.pistol||0)+d.n;gunHud();toast(`${d.n} pistol rounds.`);}save();}
/* beside him, on your side, and not under a car */
function gunSpot(m){const a0=Math.atan2(S.x-m.x,S.y-m.y);for(const r of[.95,.7,1.3,1.8])for(const q of[0,.6,-.6,1.2,-1.2,2,-2,3.1]){const x=m.x+Math.sin(a0+q)*r,y=m.y+Math.cos(a0+q)*r;if(!inMap(x,y)||!(roomAt(m.x,m.y)?free(x,y,.2):grid1(x,y,.2))||wet(groundAt(x,y))||carAtPt(x,y,.35))continue;if([G.car,...traffic,...PC,...loose].some(c=>c&&CARK[c.k]&&onCar(c,x,y)))continue;return[x,y];}return[m.x,m.y];}
function dropArm(m){m.dg9=1;const p=gunSpot(m);if(G.dropG.length>9)G.dropG.shift();G.dropG.push({x:m.x,y:m.y,h:.9,x0:m.x,y0:m.y,x1:p[0],y1:p[1],a:Math.random()*6.28,s:(Math.random()<.5?-1:1)*(6+Math.random()*5),t:now,ag:0,n:6+Math.random()*7|0,m});if(!S.dgH){S.dgH=1;later(.9,()=>toast('He\u2019s dropped his pistol. Walk over it to pick it up.'));}}
function stepArms9(dt){if(G.trn||!G.dropG)return;
 for(const L of[crowd,crew])for(const m of L){if(!m.cop)continue;const dn=m.dead||m.down>0;
  if(dn&&!m.dg9&&!m.ngun&&!m.kid){m.dgT=(m.dgT||0)+dt;if(m.dgT>.22)dropArm(m);}
  else if(!dn&&m.dg9){/* he's up again, and if it's still there he picks it up */m.dg9=0;m.dgT=0;const i=G.dropG.findIndex(d=>d.m===m);if(i>=0&&hyp(G.dropG[i].x-m.x,G.dropG[i].y-m.y)<5)G.dropG.splice(i,1);}}
 // one that got up out of the crowd and went back to his car's officer
 for(const c of PC){const o=c.off;if(!o)continue;if(o.ped)o.pd9=o.ped;else if(o.pd9){const m=o.pd9;o.pd9=null;if(m.ngun){o.nog=1;speak({x:o.x,y:o.y,sp:o.sp||OFFSP},pick(['He\u2019s got my *gun*!','Where\u2019s my...? He\u2019s got my *pistol*!','Control, he has my sidearm. Yes. *My* one.']),2.6);}else{const i=G.dropG.findIndex(d=>d.m===m);if(i>=0)G.dropG.splice(i,1);}}}
 for(let i=G.dropG.length;i--;){const d=G.dropG[i];if(d.x1===undefined)continue;d.ag+=dt;const u=Math.min(1,d.ag/.5);
  if(u<1){d.x=L2(d.x0,d.x1,u);d.y=L2(d.y0,d.y1,u);d.h=.9*(1-u)+Math.sin(u*Math.PI)*.35;d.a+=d.s*dt;}else if(!d.dn){d.dn=1;d.x=d.x1;d.y=d.y1;d.h=0;const g=clamp(1-hyp(d.x-S.x,d.y-S.y)/30,0,1);noise(0,.05,.3*g,2400,4);noise(.07,.04,.18*g,3100,5);}
  const e=hyp(d.x-S.x,d.y-S.y);if(e>170){G.dropG.splice(i,1);continue;}
  if(d.dn&&e<28&&now-(d.gl||0)>.9){d.gl=now;chip('spark',d.x,d.y,.10,0,0,.9,.34,'#fff3da',.8);}
  if(d.ag>.9&&e<.95&&!G.car&&!G.cine&&!panel&&!G.swim&&!(G.jz>0)&&mode==='play')takeGun(d);}}
/* ---------- a car against an officer on foot ---------- */
function bowlOff(c,g){const o=c.off,v=Math.abs(g.v),s=Math.sin(g.a)*Math.sign(g.v),k=Math.cos(g.a)*Math.sign(g.v);noise(0,.16,.34,130,1);noise(.02,.09,.18,900,1);G.shake=Math.max(G.shake,.2+v*.014);g.v*=v>10?.8:.55;blame('run');
 if(v>11){const q=G.ohT;G.ohT=now+1;hitOff(c,400,s,k,1);G.ohT=q;const m=crowd[crowd.length-1];if(m&&m.cop&&m.dead){m.kx=s*v*.6;m.ky=k*v*.6;m.kh=Math.min(5.5,v*.26);m.hz=.05;}}
 else{const m=mkPed(o.sp||OFFSP,o.x,o.y);Object.assign(m,{a:Math.atan2(-s,-k),kx:s*v*.6,ky:k*v*.6,kh:Math.min(3.4,.6+v*.24),hz:.05,down:9,dn0:9,hp:70,held:0,cop:1,ko:0,fx:{shut:1}});crowd.push(m);o.ped=m;o.raid=null;o.st=0;S.decked=(S.decked||0)+1;}
 heat(1.4,'You\u2019ve run someone down. A police officer.');}
{const s0=stepDrive;stepDrive=function(dt){s0(dt);const g=G.car;if(g&&Math.abs(g.v)>3.6&&!CARK[g.k].leg&&!CARK[g.k].board&&!G.cine)for(const c of PC.slice()){const o=c.off;if(!o||o.ped||o.j||o.raid&&roomAt(o.x,o.y))continue;const[u,z]=inCarXZ(g,o.x,o.y),K=CARK[g.k];if(Math.abs(u)<(K.w||.8)+.3&&z<K.F+.3&&z>K.R-.1)bowlOff(c,g);}stepArms9(dt);};
 const l0=loot;loot=function(m){const d=m.cop&&(G.dropG||[]).find(d=>d.m===m);l0(m);if(d)later(2.5,()=>{if(G.dropG.includes(d))takeGun(d);});};}
