'use strict';
/* ---------- the sneak out (the owner, 2027-01-01: "Go all", of the mini games: slip past the guards on the real map, seeing where they
   look, the dark and the bushes hiding you; doc/KNACKS_DESIGN.md) ----------
   The cage's door open by your own hand (ui/knack.js: the lock, the bars, the keys), you still have to get away: on the map itself, in real
   time. A few of theirs walk their rounds about the cage and stop to look about them; each one's sight lies on the ground before him, cut
   off where a building or a wall stands in it. In it he grows sure of you (sure, 0 to 1: the brighter part of his sight, growing out to
   you), sooner the nearer you are, later in the dark, by a bush or among trees, or standing still; out of it he forgets. Sure, he shouts
   and they all run at you: outrun them past the edge (far) and you are away all the same; caught, it is the break-out failed as it always
   was. You go where you tap, at a creep, at a run once they are on you. "Run for it", in the box under the minimap, leaves the rest to a roll.
   Too long about it (late), the next guard finds the cage empty. You are still held till you are away (bide.js heroKept: nobody else hunts
   you, no meeting on the road is yours); a game loaded in the middle of it starts in the cage. ---------- */
const SNEAK={far:7.5,late:55,grace:1.6,men:[3,5],ring:[2.4,4.6],stand:[1.1,2.3],turn:1.5,sweep:.75,
  // (see: how far he sees, px, and half how wide (rad), [hard, easy]; sure: how long you may stand in it close by, at its edge (s); forget; what makes it slower: night, cover, still)
  see:{far:[100,80],half:[.7,.55],sure:[.25,.7],forget:1.2,night:.72,cover:.3,still:.6,near:9},cover:{bush:8},
  // (pace: yours creeping and running, theirs on their rounds and after you, each times the map's own step; caught within px)
  pace:{creep:.72,run:1.12,round:.42,chase:1.4},caught:7,ray:{n:14,step:5},
  col:{calm:'#f0e2b0',wary:'#f2a648',on:'#e0533c',away:'#bfe3a8'}};
class SneakGuard{
  constructor(i,type,x,y,a,spin){Object.assign(this,{id:7+i*13,type,afoot:true,walking:false,walk:0,x,y,dir:a,a,spin,sure:0,wait:0,to:null,look:a,t:i*.7,rays:new Float64Array(SNEAK.ray.n+1),tries:0})}
  // (his figure on the map, for the words over his head: ui/speech.js)
  pick(at){at.add(this,9,7)}
  inView(V){return Math.hypot(this.x-P.x,this.y-P.y)<V}
}
class Sneak{
  static now=null;
  // (p: the break-out's own chance, how easy it is; fail(text), won(text): what comes of it)
  static begin(p,o){const c=Captivity.held,q=c.cell||{x:P.x,y:P.y},S=SNEAK,e=knackEase(p),n=Math.round(S.men[1]-(S.men[1]-S.men[0])*e),men=Captive.guardOf(c),R=Math.random;
    const s=this.now={c,q:{x:q.x,y:q.y},e,p,o,t:0,men,on:false,word:0,G:[],tx:null,ty:null,moved:false,cover:false,tick:0};
    // (out of the cage on its darker side, the far one from the guard by it)
    const g0=Captive.guard,a0=Math.atan2(g0.y-q.y,g0.x-q.x);for(const d of [Math.PI,2.4,-2.4,1.6,-1.6,0]){const x=q.x+Math.cos(a0+d)*17,y=q.y+Math.sin(a0+d)*17;if(this.open(x,y)){P.x=x;P.y=y;break}}unstick(P);
    for(let i=0;i<n;i++){const a=a0+i*2*Math.PI/n+(i?(R()-.5)*.5:0),r=(S.ring[0]+R()*.8)*TILE,at=i?this.spot(s,a,r):{x:g0.x,y:g0.y};s.G.push(new SneakGuard(i,g0.type,at.x,at.y,a,i%2?1:-1))}
    P.tx=P.ty=null;G.chase=null;G.speed=1;MapCam.home();toast('Out. Keep off the ground they look at, and get past the ring.');return s}
  static by([a,b]){return a+(b-a)*this.now.e}
  static open(x,y){return walkAt(x,y)&&!FootGrid.at(x,y)&&waterBand(Math.floor(y/TILE)*MW+Math.floor(x/TILE))<1}
  // (a place to stand at angle a, about r px out: nearer or farther if that is taken; none, the cage's side)
  static spot(s,a,r){for(const k of [1,.8,1.2,.6,1.4]){const x=s.q.x+Math.cos(a)*r*k,y=s.q.y+Math.sin(a)*r*k;if(this.open(x,y))return{x,y}}return{x:s.q.x+Math.cos(a)*18,y:s.q.y+Math.sin(a)*18}}
  // (by a bush or a tree's foot, or in a wood)
  static hid(x,y){if(hiddenAt(x,y))return true;const r=SNEAK.cover.bush,A=WorldArt,cx=Math.floor(x/CHUNK),cy=Math.floor(y/CHUNK),c=A.chunks.get(cy*A.cols+cx);
    return !!c?.props?.some(p=>(p.kind==='bush'||p.tree)&&Math.abs(p.x-x)<r&&Math.abs(p.y-y)<r)}
  // (how far one at (x, y) sees along a, px, up to far: to the first building, wall or rock)
  static ray(x,y,a,far){const st=SNEAK.ray.step,u=Math.cos(a)*st,v=Math.sin(a)*st;let d=0;for(;d<far;d+=st){x+=u;y+=v;const i=Math.floor(x/TILE),j=Math.floor(y/TILE);if(occAt(i,j)!==0||terrAt(x,y)===T_MOUNT||TownWall.at(i,j))break}return Math.min(d,far)}
  // ---- a moment of it, d world seconds (captive.js step); true: it is over, a talk open
  static step(d){const s=this.now,S=SNEAK,dt=Math.min(.1,d/WORLD_PACE);if(Captivity.held!==s.c){this.end();return false}
    s.t+=dt;G.chase=null;G.pitch=null;G.encCool=Math.max(G.encCool,.5);followStop();
    this.go(s,d,dt);s.cover=(s.tick++%6)?s.cover:this.hid(P.x,P.y);
    for(const g of s.G){s.on?this.after(s,g,d):this.round(s,g,d,dt);this.look(s,g,dt);if(!s.on&&g.sure>=1){this.seen(s,g,'Stop! The prisoner is out!');break}
      if(s.on&&Math.hypot(g.x-P.x,g.y-P.y)<S.caught){this.end();s.o.fail('They run you down and beat you for it.');return true}}
    if(!s.on&&s.t>S.late)this.seen(s,s.G[0],'The cage is empty! Find them!');
    if(Math.hypot(P.x-s.q.x,P.y-s.q.y)>S.far*TILE){const ran=s.on;this.end();s.o.won(ran?'You outrun them and lose them in the '+(Clock.isNight?'dark':'country')+'.':'You slip past their guards, and nobody knows you are gone.');return true}
    return false}
  // (you: toward where you tapped)
  static go(s,d,dt){s.moved=false;if(s.tx==null){P.tx=P.ty=null;return}const X=SNEAK.pace,x=P.x,y=P.y,l=Math.hypot(s.tx-x,s.ty-y),st=Math.min(l,moveStep(MAP_BASE*(s.on?X.run:X.creep),d));
    if(l>1.5)heroWay(P,s.tx,s.ty,st);const m=Math.hypot(P.x-x,P.y-y);s.moved=m>st*.1;if(P.x!==x)P.dir=P.x>x?1:-1;s.face=m>.01?Math.atan2(P.y-y,P.x-x):s.face;
    s.stuck=s.moved?0:(s.stuck||0)+dt;if(l<=1.5||s.stuck>.5){s.tx=s.ty=null;s.stuck=0}P.tx=s.tx;P.ty=s.ty}
  // (one of them on his round: to the next place on it, there he stands a while and looks about)
  static round(s,g,d,dt){const S=SNEAK;g.t+=dt;
    if(g.wait>0){g.wait-=dt;g.walking=false;this.turn(g,g.look+Math.sin(g.t*2)*S.sweep,dt);return}
    if(!g.to){g.a+=g.spin*(.7+Math.random()*.6);g.to=this.spot(s,g.a,(S.ring[0]+Math.random()*(S.ring[1]-S.ring[0]))*TILE);g.tries=0}
    const x=g.x,y=g.y,l=Math.hypot(g.to.x-x,g.to.y-y),st=moveStep(MAP_BASE*S.pace.round,d);if(l>st)heroWay(g,g.to.x,g.to.y,st);const m=Math.hypot(g.x-x,g.y-y);g.walking=m>st*.2;g.walk+=m;
    if(g.walking)this.turn(g,Math.atan2(g.y-y,g.x-x),dt*2);else g.tries+=dt;
    if(l<=st+1||g.tries>.4){g.to=null;g.wait=S.stand[0]+Math.random()*(S.stand[1]-S.stand[0]);g.look=g.dir+(Math.random()-.5)*2;if(Math.random()<.15)g.spin*=-1}}
  static after(s,g,d){const x=g.x,y=g.y,st=moveStep(MAP_BASE*SNEAK.pace.chase,d);heroWay(g,P.x,P.y,Math.min(st,Math.hypot(P.x-x,P.y-y)));const m=Math.hypot(g.x-x,g.y-y);g.walking=m>st*.2;g.walk+=m;if(m>.01)g.dir=Math.atan2(g.y-y,g.x-x)}
  static turn(g,a,dt){const q=Math.atan2(Math.sin(a-g.dir),Math.cos(a-g.dir)),m=SNEAK.turn*dt*1.6;g.dir+=Math.max(-m,Math.min(m,q))}
  static farOf(s){const X=SNEAK.see;return this.by(X.far)*(Clock.isNight?X.night:1)}
  // (what he sees: his rays for the eye, and you in them)
  static look(s,g,dt){const S=SNEAK,X=S.see,far=this.farOf(s),h=this.by(X.half),n=S.ray.n;for(let i=0;i<=n;i++)g.rays[i]=this.ray(g.x,g.y,g.dir-h+2*h*i/n,far);
    if(s.on){g.sure=1;return}const dx=P.x-g.x,dy=P.y-g.y,l=Math.hypot(dx,dy),a=Math.atan2(dy,dx),off=Math.abs(Math.atan2(Math.sin(a-g.dir),Math.cos(a-g.dir))),was=g.sure,reach=far*(s.cover?.6:1);
    const sees=s.t>S.grace&&(l<X.near||off<h&&l<reach&&this.ray(g.x,g.y,a,l)>=l-S.ray.step);
    if(sees){const t=X.sure[0]+(X.sure[1]-X.sure[0])*Math.min(1,l/far),k=(Clock.isNight?X.night:1)*(s.cover?X.cover:1)*(s.moved?1:X.still);g.sure=Math.min(1,g.sure+dt/(t*(.7+.6*s.e)*(1+tm('kHush')))*k);if(was<.3&&g.sure>=.3){Speech.say(g,'Who goes there?');sfx('refused')}if(g.sure>.3){g.wait=Math.max(g.wait,.5);g.look=a}}
    else g.sure=Math.max(0,g.sure-dt/X.forget)}
  static seen(s,g,say){if(s.on)return;s.on=true;s.G.forEach(o=>o.sure=1);Speech.list.delete(g);Speech.say(g,say);sfx('horn');toast('They have seen you. Run!')}
  // a tap while you are at it: there
  static tap(wx,wy){const s=this.now,x=clamp(wx,8,MW*TILE-8),y=clamp(wy,8,MH*TILE-8),q=Router.open(x,y,P);s.tx=q.x;s.ty=q.y;s.stuck=0;wuiClick(wx,wy);return true}
  // (the rest of it left to a roll: what the sneak is of the whole; worse with them already on you)
  static odds(){const s=this.now;return clamp(Math.sqrt(s.p)*(s.on?.6:1),.05,.95)}
  static run(){const s=this.now;if(!s)return;const won=Dice.check(this.odds(),'Run for it',undefined,skill('athl')*CAPTIVITY.prison.break.athl);return Dice.after(()=>{if(this.now!==s)return;this.end();won?s.o.won('You run for it, and lose them in the '+(Clock.isNight?'dark':'country')+'.'):s.o.fail('They run you down and beat you for it.')})}
  static end(){this.now=null;P.tx=P.ty=null;Captive.guard.walking=Captive.hero.walking=false}
  static state(){const s=this.now,m=Math.max(...s.G.map(g=>g.sure));return s.on?'seen':m>.3?'wary':s.cover?'hidden':''}
  // ---- drawn: them among everyone; their sight on the ground (worldui.js wuiFeet: in the 3D view on the ground's own marks, under everyone's feet)
  static ents(ents,cam){const s=this.now;for(const g of s.G)ents.push(GateFile.figure(g,s.men,cam,1))}
  static box(){const s=this.now,r=this.farOf(s),R=SNEAK.far*TILE+2,Q=s.q,L=wuiL(Q.x,Q.y);let x0=Q.x-R,y0=Q.y-R-L-12,x1=Q.x+R,y1=Q.y+R-L+12;for(const g of s.G){const l=wuiL(g.x,g.y);x0=Math.min(x0,g.x-r);x1=Math.max(x1,g.x+r);y0=Math.min(y0,g.y-r-l);y1=Math.max(y1,g.y+r-l)}return[x0,y0,x1,y1]}
  static sights(cam){const s=this.now,C=SNEAK.col,n=SNEAK.ray.n,h=this.by(SNEAK.see.half),pt=(g,i,k)=>{const a=g.dir-h+2*h*i/n,r=g.rays[i]*k,x=g.x+Math.cos(a)*r,y=g.y+Math.sin(a)*r;return[x-cam.x,liftY(x,y)-cam.y]};
    // (how far is away: a few pale dashes round the cage)
    ctx.save();ctx.strokeStyle=C.away;ctx.globalAlpha=.55;ctx.lineWidth=1.5;ctx.beginPath();for(let i=0;i<48;i++){const q=[i,i+.45].map(k=>{const a=k/48*2*Math.PI,x=s.q.x+Math.cos(a)*SNEAK.far*TILE,y=s.q.y+Math.sin(a)*SNEAK.far*TILE;return[x-cam.x,liftY(x,y)-cam.y]});ctx.moveTo(...q[0]);ctx.lineTo(...q[1])}ctx.stroke();ctx.restore();
    for(const g of s.G){const col=s.on?C.on:g.sure>.3?C.wary:C.calm,path=k=>{ctx.beginPath();ctx.moveTo(g.x-cam.x,liftY(g.x,g.y)-cam.y);for(let i=0;i<=n;i++)ctx.lineTo(...pt(g,i,k));ctx.closePath()};
      ctx.save();ctx.fillStyle=ctx.strokeStyle=col;ctx.globalAlpha=.16;path(1);ctx.fill();ctx.globalAlpha=.1;path(.66);ctx.fill();
      if(g.sure>0&&!s.on){ctx.fillStyle=C.on;ctx.globalAlpha=.34;path(g.sure);ctx.fill()}
      ctx.globalAlpha=.6;ctx.lineWidth=1;path(1);ctx.stroke();ctx.restore()}}
}
