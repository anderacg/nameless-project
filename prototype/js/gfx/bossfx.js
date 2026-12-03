'use strict';
/* ---------- a boss's look (battle/bosses.js BossMind; data/bosses.js BOSSES): its kind's own figure, drawn bigger (render.js
   drawUnitAt: u.bossK) in its own coat (bossPic: washed with its tint) inside its glow (bossGlow: its ring, red once enraged), over a
   mark on the ground in the same colour, a bar of its health over it (its name on the boss bar, ui/bossbar.js); each move's
   telegraph on the ground, filling as it winds up: a ring where it will land (a slam's, a rock's mark), or round it (a howl's, a
   call's: its sound going out), the move's word and a bar over it; a rock in flight. Drawn only, by the battle's state and the real
   clock: never Math.random. Telegraphs, the mark and the bars always, Light too; the rest (the dust, the craters, an enraged boss's
   embers) only with full effects (skillfx.js's particles, fxp) ---------- */
const BOSS_FX={mark:9,ring:{w:2,dash:6,fill:.28,edge:'255,90,60',call:'255,214,120'},rock:{h:46,px:4,col:['#7a7268','#a8a094','#4a443c']},bar:{up:1.3,back:'rgba(10,12,18,.75)',hp:'#e0605a',hi:'#ffb0a0'},aura:{n:10,r:9,rise:16}};
// (its coat: its figure washed with its tint, kept with the figure)
const BOSS_PIC=new WeakMap();
function bossPic(u,sp){const t=u.boss&&u.boss.R.tint;if(!t)return sp;let m=BOSS_PIC.get(sp);if(!m)BOSS_PIC.set(sp,m=new Map());const k=t.join();let c=m.get(k);if(c)return c;
  c=document.createElement('canvas');c.width=sp.width;c.height=sp.height;const g=c.getContext('2d');g.drawImage(sp,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba('+t.join()+')';g.fillRect(0,0,c.width,c.height);
  for(const q of ['cw','ch','hand','fh'])if(sp[q]!=null)c[q]=sp[q];m.set(k,c);return c}
// (its glow round its figure: its own, or its aura's red once enraged)
function bossGlow(u){const b=u.boss;if(!b||b.slain||B.over)return null;return b.rage&&b.R.aura?'rgb('+b.R.aura.join()+')':b.R.glow||null}
// (a ring on the ground at (x, y), r px: its rim dashed and turning, its inside filling to q; strong at the end)
function bossRing(x,y,r,q,col,t){if(reducedMotion())t=0;const F=BOSS_FX.ring,L=fieldLift(x,y),R=Math.max(2,r),n=Math.max(12,Math.round(R*6.283/F.dash));ctx.save();ctx.translate(0,-L);
  ctx.fillStyle='rgba('+col+','+(F.fill*(.4+.6*q)).toFixed(2)+')';ctx.beginPath();ctx.arc(x,y,R*q,0,6.283);ctx.fill();
  ctx.strokeStyle='rgba('+col+','+(.55+.45*q).toFixed(2)+')';ctx.lineWidth=F.w*worldEffectScale();for(let i=0;i<n;i+=2){const a=i/n*6.283+t*.8;ctx.beginPath();ctx.arc(x,y,R,a,a+6.283/n);ctx.stroke()}
  if(q>.8){ctx.strokeStyle='rgba(255,255,255,'+((q-.8)*4).toFixed(2)+')';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,R,0,6.283);ctx.stroke()}ctx.restore()}
// on the ground: its mark under it (its ring's colour, red once enraged), each move's telegraph, and a rock's mark till it lands
function bossFxGround(){const b=B&&B.boss;if(!b)return;const t=performance.now()/1000,M=b.move,F=BOSS_FX.ring,u=b.u,col=bossGlow(u);
  if(col&&u.hp>0&&seenBy(0,u)){const r=fxUp(BOSS_FX.mark*(u.bossK||1)*(u.s.big?1.8:1)),p=reducedMotion()?.5:.5+.5*Math.sin(t*4);ctx.save();ctx.translate(0,-fieldLift(u.x,u.y));ctx.strokeStyle=col;ctx.lineWidth=worldEffectScale();
    ctx.globalAlpha=.45+.35*p;ctx.beginPath();ctx.ellipse(u.x,u.y,r,r*.42,0,0,6.283);ctx.stroke();ctx.fillStyle=col;ctx.globalAlpha=.12+.1*p;ctx.fill();ctx.restore()}
  if(M&&!M.rest){const q=Math.min(1,M.t/M.T);if(M.X.does==='call'){bossRing(M.x,M.y,fxUp(M.r)*(.5+.5*q),q,F.call,t);for(let k=0;k<3;k++){const p=(t*1.2+k/3)%1;bossWave(M.x,M.y,fxUp(M.r)*(.6+1.4*p),1-p)}}else bossRing(M.x,M.y,M.r,q,F.edge,t)}
  for(const r of b.rocks)bossRing(r.x,r.y,r.r,Math.min(1,r.t/r.T),F.edge,t)}
// (a howl's sound going out: a faint ring)
function bossWave(x,y,r,a){ctx.save();ctx.translate(0,-fieldLift(x,y));ctx.strokeStyle='rgba('+BOSS_FX.ring.call+','+(a*.85).toFixed(2)+')';ctx.lineWidth=2*worldEffectScale();ctx.beginPath();ctx.arc(x,y-fxUp(6),r,0,6.283);ctx.stroke();ctx.restore()}
// over the fighters: its rocks in flight, its aura, its bars; then the boss bar (ui/bossbar.js)
function bossFxAir(){const b=B&&B.boss;BossBar.sync(b);if(!b)return;const u=b.u,t=performance.now()/1000,k=worldEffectScale();ctx.save();
  for(const r of b.rocks){const q=Math.min(1,r.t/r.T),x=r.x0+(r.x-r.x0)*q,y=r.y0+(r.y-r.y0)*q-fieldLift(r.x0,r.y0)*(1-q)-fieldLift(r.x,r.y)*q,h=fxUp(BOSS_FX.rock.h)*4*q*(1-q),s=Math.round(BOSS_FX.rock.px*k),C=r.X.cols||BOSS_FX.rock.col;
    ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(Math.round(x-s),Math.round(y),2*s,Math.max(1,Math.round(s/2)));ctx.fillStyle=C[0];ctx.fillRect(Math.round(x-s),Math.round(y-h-s),2*s,2*s);ctx.fillStyle=C[1];ctx.fillRect(Math.round(x-s),Math.round(y-h-s),s,s);ctx.fillStyle=C[2];ctx.fillRect(Math.round(x),Math.round(y-h),s,s)}
  if(u.hp>0&&!b.slain&&seenBy(0,u)){const L=fieldLift(u.x,u.y),X=u.x;
    // (enraged: embers rising round him, by the clock)
    if(b.rage&&b.R.aura&&!fxLite()){const A=BOSS_FX.aura,c=b.R.aura.join();ctx.globalCompositeOperation='lighter';for(let i=0;i<A.n;i++){const p=(t*.9+i/A.n)%1,a=i*2.399+t*.5,x=X+Math.cos(a)*fxUp(A.r)*(1-p*.4),y=u.y-L-fxUp(A.rise)*p;ctx.fillStyle='rgba('+c+','+((1-p)*.85).toFixed(2)+')';ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(k)),Math.max(1,Math.round(k)))}ctx.globalCompositeOperation='source-over'}
    // (its bar of health, a mark at each phase's share)
    const W=Math.round(fxUp(BOSSES.bar.w)),H=Math.max(2,Math.round(fxUp(BOSSES.bar.h))),bx=Math.round(X-W/2),by=Math.round(u.y-L-fxUp(fxFig(u)*BOSS_FX.bar.up*(u.bossK||1)));
    ctx.fillStyle=BOSS_FX.bar.back;ctx.fillRect(bx-1,by-1,W+2,H+2);ctx.fillStyle=BOSS_FX.bar.hp;ctx.fillRect(bx,by,Math.round(W*b.share),H);ctx.fillStyle=BOSS_FX.bar.hi;ctx.fillRect(bx,by,Math.round(W*b.share),1);
    for(const p of b.R.phases)if(p.at<1){ctx.fillStyle=b.share<=p.at?'#2a2e38':'#fff2c0';ctx.fillRect(bx+Math.round(W*p.at),by-1,1,H+2)}
    // (a move winding up: its word and a bar filling, over its health)
    const M=b.move;if(M&&!M.rest&&M.X.say){const q=Math.min(1,M.t/M.T),wy=by-fxUp(4);floatTxt(M.X.say,X,wy,'#ffb070');ctx.fillStyle='rgba(10,12,18,.7)';ctx.fillRect(bx-1,wy+fxUp(1),W+2,H+2);ctx.fillStyle='#ffb070';ctx.fillRect(bx,wy+fxUp(1)+1,Math.round(W*q),H)}}
  ctx.restore()}
// what each moment leaves (full effects only: skillfx.js's dust and craters)
battleOn((type,d)=>{if(type!=='boss'||!d||!d.b||fxLite())return;const M=d.m;
  if(d.k==='land'&&M&&M.X&&M.X.does==='slam'){skillLand({x:M.x,y:M.y},M.r);skDust(M.x,M.y,8,'150,130,100',22)}
  else if(d.k==='hit'&&M){fxp({k:'skCrater',x:M.x,y:M.y,r:M.r*.6,seed:(M.x*7+M.y*13)|0,life:2.5,area:true});skDust(M.x,M.y,5,'140,130,120',16)}
  else if(d.k==='land'&&M&&M.X&&M.X.does==='call'){const p=d.b.callAt;if(p)skDust(p.x,p.y,8,'190,180,160',14)}
  else if(d.k==='fall')skDust(d.b.u.x,d.b.u.y,10,'170,150,120',20)});
