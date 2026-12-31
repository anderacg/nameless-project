'use strict';
/* ---------- the garrison on the walls (doc/FORTIFICATIONS_DESIGN.md §10; the owner, 2026-12-09: "the holding's garrison is seen
   on its walls in peace. Sentries walk the wall walk through the tower doors, archers in the towers, guards at the gates. Their
   number follows the real garrison; fewer at night, with torches") ----------
   A walled holding near you shows a share of its garrison on its ring on the map (world/townwalls.js TownWall: its plan, MapPlan;
   its picture, gfx/defenceart.js DefenceArt): sentries pacing beats along the walk, in and out by the towers' walk doors
   (DefenceArt.fit doors, the rules D1-D9), archers on the open tower tops, guards inside the gates and on a gatehouse; fewer at
   night, the sentries and the guards with torches; all at their posts under siege, more on the besiegers' side; a roofed tower's
   men inside, its slit lit at night and a face at it by day, a ward at its walk door; an inner ward's wall its own watch. Its rules W1-W15
   (data/wallwatch.js WALL_WATCH its numbers). Art only: made for the rings near you and on the screen, never saved, nothing the
   world reads; their own seeded stream (the world's Math.random and the generator's streams untouched) ---------- */
class WallWatch{
  static of=new Map();static n=0;static q=null;static lit=0;static cam=null;
  /* (each frame: the rings near you and on the screen watched, each stepped; those past WALL_WATCH.forget forgotten. On through a
     fight on the map (watchcall.js), none in any other nor with the map's walls off) */
  static step(d){const X=WALL_WATCH;if(!X.on||!TOWN_WALL.on||!WatchCall.on()){if(this.of.size)this.of.clear();return}
    for(const t of this.of.keys()){const r=TownWall.of(t);if(!r||WallWatch.far(r)>X.forget)this.of.delete(t)}
    for(const t of TOWNS){if(t.gone||!t.lots||wallOf(t)<=0||Math.hypot(t.x-P.x,t.y-P.y)>X.near+640)continue;const r=TownWall.of(t);if(!r||WallWatch.far(r)>X.near||!WallWatch.seen(r))continue;
      let w=this.of.get(t);if(!w)this.of.set(t,w=new WallWatch(t));w.step(d,r)}}
  // (how far you are from ring r's rim, px; is its rim's box on the screen)
  static far(r){return Math.hypot(Math.max(r.x0*TILE-P.x,0,P.x-(r.x1+1)*TILE),Math.max(r.y0*TILE-P.y,0,P.y-(r.y1+1)*TILE))}
  static seen(r){const c=G.cam&&G.cam.x!=null?G.cam:{x:P.x-VW/2,y:P.y-VH/2},m=64;return (r.x1+1)*TILE>c.x-m&&r.x0*TILE<c.x+VW+m&&(r.y1+1)*TILE>c.y-m&&r.y0*TILE<c.y+VH+m+TOWN_WALL.rise.tower}
  // (the men of holding t's watch shown now: in sight or not, out of its towers)
  static count(t){const w=this.of.get(t);return w?w.men.filter(m=>!m.hid).length:0}
  constructor(t){Object.assign(this,{t,geo:null,wards:[],men:[],R:seeded(((t.seed|0)*2654435761^0x5eed51)>>>0),o:null,torches:0,sg:undefined,camp:null,kn:null,kg:-1,ko:null,set:false,short:false})}
  // (who besieges it now, read with no list made (W14): the first lord laying siege to it, else your siege of it; null none)
  sieger(){const t=this.t;for(const l of W.lords)if(!l.dead&&l.state==='siege'&&l.tgt===t.name)return l;return mySiege(t)||ArmySiege.at(t)[0]||null}
  /* (how many of its garrison show (W1, W9, W13, W15): {c: on its curtain, w: on each of its wards'}; a ward's share of them, to
     its caps, the curtain the rest to its own; more where its gates would take them all (WALL_WATCH.gates; the owner, 2026-12-27:
     "Make sure there's a guard defends gates"): its men for each gate (guards) and that share of the others still about, as its garrison allows, a man
     for every gate of its wards' kept back first) */
  counts(r,night,siege){const X=WALL_WATCH,t=this.t,g=(t.gar|0)+GuardTalk.empty(t),k=(siege?X.siegeMost:1)*X.busy,cap=(n,m)=>Math.min(Math.ceil(n/X.perTile*k),Math.round(m*k));
    if((t.gar|0)<=0)return{c:0,w:this.wards.map(()=>0)};const n=Math.max(1,Math.round(g*X.share[siege?'siege':night?'night':'day']*X.busy)),
      w=this.wards.map(G=>G?Math.min(cap(G.p.shut.length,X.most.ward),Math.round(n*X.ward.share)):0),left=n-w.reduce((a,b)=>a+b,0);
    let all=g,later=this.wards.reduce((a,G)=>a+(G?G.gates.length:0),0);
    const man=(G,n)=>{const k=G?G.manned(siege):0,m=Math.min(Math.max(all-later,Math.min(all,G?G.gates.length:0)),k?Math.max(n,k+Math.ceil(n*X.gates)):n);all-=m;return m},ward=(G,n)=>{later-=G?G.gates.length:0;return man(G,n)};
    return{c:man(this.geo,Math.min(left,cap(r.parts.length,X.most[t.kind]||X.most.other))),w:w.map((n,i)=>ward(this.wards[i],n))}}
  // (its grounds, the curtain's and its wards', as its pictures stand now: changed since they were read)
  stale(p){if(!this.geo||this.geo.art!==p.art)return true;const I=p.lines||[];if(I.length!==this.wards.length)return true;
    for(let i=0;i<I.length;i++)if((this.wards[i]&&this.wards[i].art)!==(I[i].art||null))return true;return false}
  /* (a moment: laid out again only when what it shows changed (W14): its pictures, day or night, its garrison, its holder, its
     siege (its camp found then); then each man's step) */
  step(d,r){const p=r.plan,t=this.t;if(!p.art)TownWall.shown(t,r);if(!p.art)return;
    const night=Clock.isNight,gar=(t.gar|0)+GuardTalk.empty(t,true)/64+WatchCall.count(t)/4096,own=t.owner||null,sg=this.sieger();let re=false;
    if(sg!==this.sg){this.sg=sg;this.camp=sg?TownWall.camp(t,sg===P.siege?P:sg)||{x:t.x,y:t.y}:null;re=true}
    if(this.stale(p)){this.geo=new WatchGround(t,r,p,p.art,Scars.of(t));this.wards=(p.lines||[]).map(L=>L.art?new WatchGround(t,r,L,L.art,null):null);re=true}
    if(re||!this.set||night!==this.kn||gar!==this.kg||own!==this.ko){this.set=true;this.kn=night;this.kg=gar;this.ko=own;this.roster(r,night,this.camp)}
    const F=GuardTalk.chase(this,d);for(const m of this.men)if(!m.after(d,F))m.step(d,this)}
  /* (who stands where (W2, W12, W13): on each ground, a man at every gate first, its main gate's before any (under siege the one
     nearest the camp), then the second at each (guards), then its posts filled in turn by WALL_WATCH.mix, each kind's own list in its order
     (the door wards among them), then the gatehouses and, under siege only (WALL_WATCH.alone), the second
     sentries: one man to a post up on the walls in peace, one whose man was slain empty a while (GuardTalk.fell); the men kept by their post, the rest made afresh) */
  roster(r,night,camp){const X=WALL_WATCH,t=this.t,N=this.counts(r,night,!!camp),near=q=>camp?Math.hypot(q.x-camp.x,q.y-camp.y):0,out=[];let short=false;// (short: a ground with fewer posts than men for it)
    this.o=watchArmy(t);
    const by=a=>camp?a.slice().sort((u,v)=>near(u.mid)-near(v.mid)):a,mix=X.mix[camp?'siege':night?'night':'day'];
    [this.geo,...this.wards].forEach((G0,gi)=>{const n=gi?N.w[gi-1]:N.c;if(!G0||!n)return;const pre=gi?'w'+gi:'',beats=by(G0.beats),tops=by(G0.tops),gates=by(G0.gates),first={gate:[],beat:[],top:[],door:[]},then={gate:[],beat:[],top:[],door:[]},o=[];
      for(let i=0;i<X.guards;i++)for(const g of gates)if(i<g[camp?'spots':'out'].length)first.gate.push({k:'gate',g,i,key:pre+'g'+g.n+'.'+i});for(const b of beats)first.beat.push({k:'beat',b,i:0,key:pre+'b'+b.n+'.0'});for(const q of tops)first.top.push({k:'top',q,key:pre+'t'+q.n});
      if(!night||camp)for(const h of by(G0.houses))then.gate.push({k:'house',q:h,key:pre+'h'+h.n});
      for(const q of by(G0.doors))first.door.push({k:'door',q,key:pre+'d'+q.n});for(const b of beats)if(b.tiles>=X.beat&&(camp||!X.alone))then.beat.push({k:'beat',b,i:1,key:pre+'b'+b.n+'.1'});
      for(const s of first.gate.splice(0,n)){s.G=G0;o.push(s)}
      for(const L of [first,then]){let left=true;while(o.length<n&&left){left=false;for(const k of mix){if(o.length>=n)break;const s=L[k].shift();if(s){s.G=G0;o.push(s);left=true}}}}
      if(o.length<n)short=true;out.push(...o)});this.short=short;
    // (the men: each post's kept, its new ones of the garrison's own kinds, archers its shooters (W3, W6))
    const list=garList(t),rc=(t.races||[]).map(k=>RACES[k]||{}),rng=new Set(rc.map(c=>c.ranged)),mg=new Set(rc.map(c=>c.mage)),sh=list.filter(k=>rng.has(k)),ft=list.filter(k=>!rng.has(k)&&!mg.has(k)),c0=RACES[(t.races||[])[0]]||{},old=new Map(this.men.map(m=>[m.key,m]));
    let a=0,b=0;this.men=out.map((s,i)=>{const kind=s.k==='top'?'archer':s.k==='beat'?'sentry':s.k==='door'?'warden':'guard',m=old.get(s.key),ty=kind==='archer'?sh[a++%Math.max(1,sh.length)]||c0.ranged||'militia':ft[b++%Math.max(1,ft.length)]||c0.melee||'militia';if(!camp&&GuardTalk.vacant(t,s.key))return null;
      if(m&&m.kind===kind)return m.post(s,this,camp,night);const w=new WallMan(s.key,kind,ty,((t.seed|0)*131+i*7919+1)>>>0);return (s.k==='gate'?GuardTalk.homeward(t,w):w).post(s,this,camp,night)}).filter(Boolean);
    this.torches=this.men.filter(m=>m.torch).length}
  /* (its men among the map's figures (structures.js holdingEnts, with those who move, PEN_ENTS): each out of its towers, in your
     sight, through his coming into it and going (SeenFade); up by the height he stands at, by his ground line (W10)) */
  static ents(t,ents,cam){const w=this.of.get(t);if(!w||!WatchCall.on())return;WallWatch.cam=cam;const S=yourSight();
    for(const m of w.men){const sx=m.x-cam.x,sy=m.y-cam.y-m.z;if(sx<-24||sx>VW+24||sy<-8||sy>VH+48)continue;if(m.inside&&!(Clock.isNight||m.peek))continue;const a=SeenFade.of(m,(!m.hid||m.inside)&&S.sees(m.x,m.y,1.3));if(a<=0)continue;
      const e=m.ent,g=m.afoot;e.x=m.x;e.lx=m.x;e.y=g?m.y:m.dep;e.ly=g?m.y:m.ly;e.py=m.y;e.dz=m.dz;e.a=a;ents.push(e)}}
  /* (a man drawn (march.js drawMarcherAt's figure): his battle sprite at the map's scale, his weapon in hand; on a top cut at its
     merlons; at night a torch in his free hand, else in place of his weapon, its light into the frame's (W7)) */
  static draw(m){if(m.inside)return WallWatch.slit(m);const w=m.w,o=m.army,cam=WallWatch.cam,k=WORLD_BATTLE.sprite/WORLD_BATTLE.scale,x=Math.round(m.x-cam.x),y=Math.round(m.y-cam.y-m.z),now=performance.now()/1000,
      I=m.walking?null:idleLife(m.id,now,'foot'),s=marchSprite(m,o,I&&I.pose,true),L=marchLook(m,o),tl=m.torch&&Clock.isNight?Math.min(1,darkness()/WALL_WATCH.torch.fade):0,hand=tl>0?s.free||s.hand:null,
      H=hand===s.hand&&hand?null:mapHeld(L,s,m.walking,marcherStep(m)),sx=Math.cos(m.dir)<0?-k:k,bx=-Math.floor(s.width/2)+(I&&I.dx||0),by=-s.height+2;
    ctx.save();if(m.clip!=null){const cy=Math.round(m.clip-cam.y);ctx.beginPath();ctx.rect(x-32,cy-96,64,96);ctx.clip()}
    ctx.translate(x,y);ctx.scale(sx,k);if(H&&H.back)ctx.drawImage(H.w,bx+H.x,by+H.y);ctx.drawImage(s,bx,by);if(H&&!H.back){ctx.drawImage(H.w,bx+H.x,by+H.y);drawGrip(s,bx,by,L)}
    let c=null,hx=0,hy=0;if(hand){c=FLAMES.on?torchSprite(pal(L.skin||'skin')[1],fireFrameAt(fireTime(),m.id),m.walking?-FLAMES.lean:0):torchSprite(pal(L.skin||'skin')[1],Math.floor(now*8+m.id)%2);hx=bx+hand[0];hy=by+hand[1];
      const g0=ctx.globalAlpha;ctx.globalAlpha=g0*tl;ctx.drawImage(c,hx-c.R,hy-c.R);ctx.globalAlpha=g0}
    ctx.restore();
    if(c){const T=WALL_WATCH.torch;if(WallWatch.q!==LIGHTQ){WallWatch.q=LIGHTQ;WallWatch.lit=0}
      if(WallWatch.lit<T.most&&LIGHTQ.length<FLAMES.lights-NIGHT_LIGHTS.keep){const Q=m.light;Q.x=Math.round(x+sx*(hx+c.fx));Q.y=Math.round(y+k*(hy+c.fy));Q.r=T.light;Q.s=tl*Math.min(T.glow,T.band/Math.max(1,w.torches));Q.id=m.id;Q.g=Math.max(0,y-Q.y);LIGHTQ.push(Q);WallWatch.lit++}}}
  /* (a roofed tower's slit, its man inside (W12): at night lit, its light into the frame's (as a torch's, in their count); by day
     dark, his face at it while he looks out) */
  static slit(m){const X=WALL_WATCH.slit,cam=WallWatch.cam,x=Math.round(m.x-cam.x-X.w/2),y=Math.round(m.y-cam.y-m.z-X.h/2),tl=Clock.isNight?Math.min(1,darkness()/WALL_WATCH.torch.fade):0;
    rect(ctx,'#2a2630',x-1,y-1,X.w+2,X.h+2);if(tl<=0){rect(ctx,'#14121a',x,y,X.w,X.h);if(m.peek)rect(ctx,pal(marchLook(m,m.army).skin||'skin')[1],x,y+1,X.w,X.h-1);return}
    rect(ctx,'#f4c84e',x,y,X.w,X.h);if(WallWatch.q!==LIGHTQ){WallWatch.q=LIGHTQ;WallWatch.lit=0}
    if(WallWatch.lit<WALL_WATCH.torch.most&&LIGHTQ.length<FLAMES.lights-NIGHT_LIGHTS.keep){const Q=m.light;Q.x=x+X.w/2;Q.y=y+X.h/2;Q.r=X.light;Q.s=tl*X.glow;Q.id=m.id;Q.g=Math.round(m.z);LIGHTQ.push(Q);WallWatch.lit++}}
}
/* ---------- where a ring's watch may stand, read off its plan (the curtain's, MapPlan, or a ward's, WallLine: W13) and its picture
   once (kept while its picture is): its beats (W4), its tower tops, open (W3) or roofed with a slit (W12), its door wards (W12),
   its gates' insides and its gatehouses' tops (W5). sc: its scars (none on a ward). Plan px (16 a half tile), the map's half ---------- */
class WatchGround{
  constructor(t,r,L,art,sc){const p=L,S=p.S,T=TILE,[ox,oy]=p.px(0,0);Object.assign(this,{t,r,art,p,S,ox,oy,beats:[],tops:[],gates:[],houses:[],doors:[]});
    const skip=new Set(art.skip||[]),hurt=Scars.hurt(p,sc);if(p.fore)for(let i=0;i<S*S;i++)if(p.fore[i]&&(skip.has(p.host[i])||hurt.has(p.host[i])))(skip.has(p.host[i])?skip:hurt).add(i);
    this.rc=(p.rim.x0+p.rim.x1+1)*T/2;this.towerOf=new Map(art.towers.map(c=>[c.q,c]));this.lay(skip,hurt);this.posts(sc)}
  // (a plan point's ground line on the map (W10): a tower's whole tile's front, a cut corner's band's south edge and a strip, else its half tile's south edge; a px past it)
  dep(X,Y){const p=this.p,S=this.S,hx=Math.floor(X/16),hy=Math.floor(Y/16),i=hy*S+hx,f=WALL_WATCH.foot;if(hx<0||hy<0||hx>=S||hy>=S)return this.oy+Y/2+f;
    const b=p.block[i],c=b&&this.towerOf.get(p.towers[b-1]);if(c)return this.oy+(c.y*16+c.T+c.out)/2+f;
    const z=p.zone[i];if(z)return this.oy+(MapPlan.southAt(p.diags[z-1],X)+SETTLE_ART.strip)/2+f;return this.oy+(hy+1)*8+f}
  /* (its beats: the walk's stretches (its line's half tiles between towers, gates, open ways and towers of eight sides; none
     battered or by a breach, W8), each a lane (W4) with its ends' doors (DefenceArt.fit, octas), joined through the towers
     with a walk door on each into one beat; [{pts: [X, Y, z], hid: its segments within a tower, L: lengths along it, len, ends:
     ['door' | 'wall'], doors: those it goes by, closed, tiles, mid, n}]) */
  lay(skip,hurt){const p=this.p,S=this.S,art=this.art,E=WALL_WATCH.edge,N=S*S,gate=new Uint8Array(N),open=new Set(this.r.gates),octs=art.octs||[];
    for(const g of p.gates)for(let y=g.y;y<g.y+g.h;y++)for(let x=g.x;x<g.x+g.w;x++)if(x>=0&&y>=0&&x<S&&y<S)gate[y*S+x]=1;
    const inO=i=>{const x=(i%S)*16+8,y=((i/S)|0)*16+8;return octs.some(o=>DefenceArt.inOcta(o,x,y))},on=new Uint8Array(N);
    for(let i=0;i<N;i++)if(p.ring[i]&&!p.block[i]&&!gate[i]&&!skip.has(i)&&!open.has(p.tile(i%S,(i/S)|0))&&!inO(i))on[i]=1;
    const nb=i=>{const x=i%S,y=(i-x)/S,o=[];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=x+a,v=y+b,j=v*S+u;if(u<0||v<0||u>=S||v>=S||!on[j])continue;if(a&&b&&!(p.zone[i]&&p.zone[j]))continue;o.push(j)}return o};
    // (each stretch: its half tiles, its longest run end to end; none by a breach or battered)
    const seen=new Uint8Array(N),runs=[];for(let i=0;i<N;i++){if(!on[i]||seen[i])continue;const part=[i];seen[i]=1;for(let k=0;k<part.length;k++)for(const j of nb(part[k]))if(!seen[j]){seen[j]=1;part.push(j)}
      const bad=part.some(j=>{const x=j%S,y=(j-x)/S;if(hurt.has(j))return true;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(skip.has((y+b)*S+x+a))return true;return false});
      if(bad||part.length<2)continue;const far=s=>{const D=new Map([[s,null]]),q=[s];let k=0;for(;k<q.length;k++)for(const j of nb(q[k]))if(!D.has(j)){D.set(j,q[k]);q.push(j)}const e=q[q.length-1],w=[];for(let c=e;c!=null;c=D.get(c))w.push(c);return w};
      runs.push(far(far(i)[0]))}
    // (its lane, plan px: an east-west wall E inside its deck's south edge, a north-south one its middle, a cut corner its band E in from its south edge;
    //  a fourth: how far on from the lane its walk's middle lies (north: less than none), where the 3D view stands him: world3d.js figures;
    //  a cut corner's too (the owner, 2026-12-16, "Ensure that the sprite is not look like floating": its band two half tiles deep, he
    //  stood in a southern corner's parapet and on a northern one's rail))
    /* (a curve's: its band's middle, a point each half tile along it from where the stretch comes on to it to where it leaves; laid
       once, at its first half tile there) */
    const turn=(d,w,k,z,pts)=>{const T=TILE,c=d.c*T,on=j=>j>=0&&j<w.length&&p.zone[w[j]]>0&&p.diags[p.zone[w[j]]-1]===d;if(on(k-1))return;let e=k;while(on(e+1))e++;
      const at=i=>{const x=(i%S)*T+8,y=((i/S)|0)*T+8;return clamp(Math.atan2(c-d.sy*(y-d.y*T),c-d.sx*(x-d.x*T)),0,Math.PI/2)},a=at(w[k]),b=at(w[e]),n=Math.max(1,Math.round(Math.abs(b-a)*(c+T)/T));
      for(let j=0;j<=n;j++)pts.push([...MapPlan.turnAt(d,a+(b-a)*j/n,c+T),z,0])};
    const lane=w=>{const pts=[];w.forEach((i,k)=>{const x=i%S,y=(i-x)/S,z=p.def.wallRow(p.def.at(x,y)).z;let X,Y,M=0;
      if(p.zone[i]){const d=p.diags[p.zone[i]-1];if(d.arc){turn(d,w,k,z,pts);return}X=x*16+8;Y=MapPlan.southAt(d,X)-E;M=E-TILE}
      else{let x0=x*16,x1=x0+16,y0=y*16,y1=y0+16;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const j=(y+b)*S+x+a;if(x+a<0||y+b<0||x+a>=S||y+b>=S||!p.fore[j]||p.host[j]!==i)continue;x0=Math.min(x0,(x+a)*16);x1=Math.max(x1,(x+a+1)*16);y0=Math.min(y0,(y+b)*16);y1=Math.max(y1,(y+b+1)*16)}
        const row=j=>j>=0&&j<w.length&&((w[j]/S)|0)===y,hz=row(k-1)||row(k+1)||w.length===1&&x1-x0>y1-y0;if(hz){X=x*16+8;Y=y1-E;M=(y0+y1)/2-Y}else{X=(x0+x1)/2;Y=y*16+8}}
      const q=pts[pts.length-1];if(!q||Math.hypot(q[0]-X,q[1]-Y)>=2)pts.push([X,Y,z,M])});return pts};
    // (the doors a walk ends at (D1-D9): each walk door of a tower that stands, its point a little before its sill, the way one comes to it; each way through a tower of eight sides)
    const DR=SETTLE_ART.door,dw=DR.size[0],D=WALL_WATCH.door,doors=[];
    for(const c of art.towers){if(!c.drawn)continue;for(const d of c.doors){if(d.to!=='walk')continue;const xm=d.x0+(dw>>1),f=d.foot(xm);if(f==null)continue;const X=c.x*16+c.dx+xm,Y=c.y*16+c.dy+f,s=d.side==='E'?1:-1;
      doors.push(d.diag!=null?{at:c,d,X:X+s*D*.7,Y:Y+D*.7,ax:-s*.7,ay:-.7}:d.side==='S'?{at:c,d,X,Y:Y+D,ax:0,ay:-1}:{at:c,d,X,Y:Y+D,ax:-s,ay:0})}}
    for(const o of octs)for(const w of o.ways){const n=Math.hypot(w[0],w[1]),u=w[0]/n,v=w[1]/n;doors.push({at:o,way:w,X:o.x+u*(o.a+D),Y:o.y+v*(o.a+D),ax:-u,ay:-v})}
    // (does the step from a stretch's end a to door q cross a gate's or a postern's way: a postern by a tower (the moat's, 2026-12-10), the beat turns there)
    const thru=(a,q)=>{const n=Math.max(1,Math.ceil(Math.hypot(q.X-a[0],q.Y-a[1])/4));for(let k=0;k<=n;k++){const X=a[0]+(q.X-a[0])*k/n,Y=a[1]+(q.Y-a[1])*k/n,x=Math.floor(X/16),y=Math.floor(Y/16);if(x>=0&&y>=0&&x<S&&y<S&&gate[y*S+x])return true}return false};
    const used=new Set(),ends=[],st=runs.map(w=>lane(w)).filter(L=>L.length>=1).map((pts,n)=>{const s={pts,n,ends:[null,null]};
      for(const e of [0,1]){const a=e?pts[pts.length-1]:pts[0],b=pts.length>1?(e?pts[pts.length-2]:pts[1]):null,dx=b?a[0]-b[0]:0,dy=b?a[1]-b[1]:0,l=Math.hypot(dx,dy)||1;let best=null,bd=40;
        for(const q of doors){if(used.has(q))continue;const dd=Math.hypot(q.X-a[0],q.Y-a[1]);if(dd>=bd||b&&(dx*q.ax+dy*q.ay)/l<.7||thru(a,q))continue;best=q;bd=dd}
        if(best){used.add(best);const P=[best.X,best.Y,a[2],a[3]];if(e)pts.push(P);else pts.unshift(P);s.ends[e]={door:best,at:best.at,s,e};ends.push(s.ends[e])}}return s});
    // (through a tower: two walks' doors on it, the two most opposite, joined (W4))
    const by=new Map();for(const q of ends){if(!by.has(q.at))by.set(q.at,[]);by.get(q.at).push(q)}
    for(const L of by.values()){let best=null,bv=2;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){if(L[i].s===L[j].s)continue;const v=L[i].door.ax*L[j].door.ax+L[i].door.ay*L[j].door.ay;if(v<bv){bv=v;best=[L[i],L[j]]}}if(best){best[0].to=best[1];best[1].to=best[0]}}
    // (the beats: each chain of stretches so joined, from a free end (or round, closed))
    const done=new Set();let n=0;const chain=(s0,e0)=>{const out=[],hid=[],drs=[];let s=s0,e=e0,closed=false;
      for(;;){done.add(s);for(const q of s.ends)if(q)drs.push(q.door);const pts=e?s.pts.slice().reverse():s.pts;if(out.length)hid.push(true);for(let k=0;k<pts.length;k++){if(k)hid.push(false);out.push(pts[k])}
        const far=s.ends[1-e];if(!far||!far.to)break;const nx=far.to;if(done.has(nx.s)){closed=nx.s===s0;break}s=nx.s;e=nx.e}
      const x=WALL_WATCH,first=s0.ends[e0],last=s.ends[1-e];if(closed)hid.push(true);
      const L=[0];for(let k=1;k<out.length;k++)L.push(L[k-1]+Math.hypot(out[k][0]-out[k-1][0],out[k][1]-out[k-1][1]));if(closed)L.push(L[L.length-1]+Math.hypot(out[0][0]-out[out.length-1][0],out[0][1]-out[out.length-1][1]));
      let vis=0;for(let k=0;k<hid.length;k++)if(!hid[k])vis+=L[k+1]-L[k];const m=out.reduce((a,q)=>[a[0]+q[0]/out.length,a[1]+q[1]/out.length],[0,0]);
      if(vis<8)return;this.beats.push({n:n++,pts:out,hid,L,len:L[L.length-1],closed,ends:[first&&!closed?'door':'wall',last&&!closed?'door':'wall'],doors:drs,tiles:vis/32,mid:this.world(m[0],m[1])})};
    for(const s of st)for(const e of [0,1])if(!done.has(s)&&!(s.ends[e]&&s.ends[e].to))chain(s,e);
    for(const s of st)if(!done.has(s))chain(s,0);
    // (a door ward at each roofed tower a beat goes through (W12): on the walk doorWard px out from its walk door, facing out)
    const had=new Set(),DW=WALL_WATCH.doorWard;for(const q of ends){const c=q.at;if(!c.row||!c.row.roof||had.has(c)||!q.to)continue;had.add(c);
      const P=q.e?q.s.pts.slice().reverse():q.s.pts;let k=1,left=DW;while(k<P.length-1&&Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1])<left){left-=Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]);k++}
      if(P.length<2)continue;const A=P[k-1],C=P[k],l=Math.hypot(C[0]-A[0],C[1]-A[1])||1,u=Math.min(1,left/l),X=A[0]+(C[0]-A[0])*u,Y=A[1]+(C[1]-A[1])*u,m=this.world(X,Y),dep=this.dep(X,Y);
      this.doors.push({n:this.doors.length,x:m.x,y:m.y,z:C[2]/2,dep,ly:dep-WALL_WATCH.foot-1,face:X<this.rc?Math.PI:0,mid:m})}}
  // (a plan point on the map, px)
  world(X,Y){return{x:this.ox+X/2,y:this.oy+Y/2}}
  // (how many its gates' guards are, in peace or under siege: WALL_WATCH.guards each, as they have room)
  manned(siege){return this.gates.reduce((n,g)=>n+Math.min(WALL_WATCH.guards,g[siege?'spots':'out'].length),0)}
  // (where gate g's guards stand before it, WALL_WATCH.before, looking out: one either side of its way, level where both sides are
  // open; ok: open ground at a plan point; none: only water there)
  before(g,ok){const B=WALL_WATCH.before,T=16,[nx,ny]={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]}[g.side],cx=(g.x+g.w/2)*T,cy=(g.y+g.h/2)*T,half=(ny?g.w:g.h)*T/2,deep=(ny?g.h:g.w)*T/2,face=Math.atan2(ny,nx),first=[null,null];
    for(const o of B.out)for(const e of B.side){const L=[-1,1].map(k=>[cx+nx*(deep+o*2)+(ny?k*(half+e*2):0),cy+ny*(deep+o*2)+(nx?k*(half+e*2):0)]).map(q=>ok(...q)?q:null);if(L[0]&&L[1])return this.guards(L,ok,face,face);L.forEach((q,k)=>{if(q&&!first[k])first[k]=q})}
    return this.guards(first,ok,face,face)}
  // (a gate's guards' places from the plan points L found either side of its way (null: none there), facing a and b; one side alone, the
  // second beside the first, WALL_WATCH.before.by from him)
  guards(L,ok,a,b){const Q=L.map((q,k)=>q&&{X:q[0],Y:q[1],face:k?b:a}).filter(Boolean),d=WALL_WATCH.before.by*2;
    if(Q.length===1){const q=Q[0],n=[[d,0],[-d,0],[0,d],[0,-d]].map(([x,y])=>({X:q.X+x,Y:q.Y+y,face:q.face})).find(q=>ok(q.X,q.Y));if(n)Q.push(n)}
    return Q.map(({X,Y,face})=>{const m=this.world(X,Y);return{x:m.x,y:m.y,z:0,dep:m.y,ly:m.y,face}})}
  /* (its open tower tops (W3): each that stands with no roof, its archer behind its front parapet, facing out; cut at its merlons.
     Its gates' guards (W5): two to each with doors, either side of its way, on open ground: before it in peace (before), inside it
     under siege; its gatehouses' tops (north, south)) */
  posts(sc){const p=this.p,art=this.art,T=16,IN=WALL_WATCH.inset,E=WALL_WATCH.edge,f=WALL_WATCH.foot,ox=this.ox,oy=this.oy,hs0=this.t.seed|0;let n=0;
    const tw=art.towers.filter(c=>c.drawn).sort((a,b)=>(b.q.gate?2:b.q.great?1:0)-(a.q.gate?2:a.q.great?1:0)||hash(a.q.x,a.q.y,hs0)-hash(b.q.x,b.q.y,hs0));
    const SL=WALL_WATCH.slit,dw=SETTLE_ART.door.size[0];
    for(const c of tw){const w=c.wall,cx=c.x*T+c.dx,cy=c.y*T+c.dy,fr=cy+c.T+c.out;
      // (a roofed one: its man inside, its slit in its front face beside any door there (W12))
      if(c.row.roof){const ds=c.doors.filter(d=>d.side==='S'&&d.diag==null),lx=[c.T/2,c.T/4,3*c.T/4].find(x=>ds.every(d=>Math.abs(x-d.x0-dw/2)>dw/2+SL.w+2));if(lx==null)continue;
        const m=this.world(cx+lx,fr);this.tops.push({n:n++,c,roof:true,x:m.x,y:m.y,z:c.z*SL.at/2,dep:m.y+f,ly:m.y-1,clip:null,face:0,mid:m});continue}
      const X=cx+c.T/2,Y=fr-(w.thick||2)-E,m=this.world(X,Y);
      this.tops.push({n:n++,c,X,Y,x:m.x,y:m.y,dz:Math.min(0,(cy+c.T-IN-Y)/2),z:c.z/2,dep:oy+fr/2+f,ly:oy+fr/2-1,clip:oy+fr/2-(c.z+(w.para||2)+(w.crown?w.crown[1]:0)/2)/2,face:X<this.rc?Math.PI:0,mid:m})}
    const ok=(X,Y)=>{const x=Math.floor((ox+X/2)/TILE),y=Math.floor((oy+Y/2)/TILE),i=y*MW+x;return x>=0&&y>=0&&x<MW&&y<MH&&WM.kind[i]!==T_WATER&&!isWater(x,y)&&walkTile(i)&&!MapPlan.built(i)&&!TownWall.at(x,y)&&!this.r.gates.includes(i)};
    const gs=p.gates.map((g,i)=>({g,i,row:p.def.row(p.def.at(g.x,g.y))})).filter(q=>q.row&&q.row.look).sort((a,b)=>(b.g.side==='N'||b.g.side==='S'?b.g.w:b.g.h)-(a.g.side==='N'||a.g.side==='S'?a.g.w:a.g.h)||a.i-b.i);n=0;
    for(const {g,row} of gs){const ns=g.side==='N'||g.side==='S',in2=[null,null];
      for(const k of [0,1])for(const dd of g.side==='S'?WALL_WATCH.back:[T,2*T]){const X=ns?(k?(g.x+g.w)*T-6:g.x*T+6):g.side==='W'?(g.x+g.w)*T+dd:g.x*T-dd,Y=ns?(g.side==='N'?(g.y+g.h)*T+dd:g.y*T-dd):(k?(g.y+g.h)*T-5:g.y*T+5);
        if(!ok(X,Y))continue;in2[k]=[X,Y];break}
      const spots=this.guards(in2,ok,g.side==='W'?Math.PI:0,ns||g.side==='W'?Math.PI:0);
      const out=this.before(g,ok),at=out.length?out:spots;if(!at.length)continue;const m=at.reduce((a,q)=>({x:a.x+q.x/at.length,y:a.y+q.y/at.length}),{x:0,y:0});this.gates.push({n:n++,g,spots:spots.length?spots:out,out:at,mid:m,door:this.world((g.x+g.w/2)*T,(g.y+g.h/2)*T)});
      // (its gatehouse's top, a north or south one standing: behind its south crown, at its height)
      if(!ns||Scars.down(p,sc,g))continue;const w=p.def.wallRow(p.def.at(g.x,g.y)),dp=2*T,gy=g.y,z=w.z+(row.rise||0),X=g.x*T+g.w*T/2,Y=gy*T+dp-(w.thick||2)-E,q=this.world(X,Y),fr=gy*T+dp+2;
      this.houses.push({n:this.houses.length,x:q.x,y:q.y,dz:Math.min(0,(gy*T+dp-IN-Y)/2),z:z/2,dep:oy+fr/2+f,ly:oy+fr/2-1,clip:oy+fr/2-(z+(w.para||2)+(w.crown?w.crown[1]:0)/2)/2,face:g.side==='N'?Math.PI:0,mid:q})}}
}
/* ---------- a man of a watch, on the walls (WallMan) or in the open (townwatch.js TownMan): what one on the ground does about a foe.
   px, py: his post; face: the way he looks there; off: away from it, after you or on his way back ---------- */
class WatchMan extends Person{
  // (on the ground, not up on a wall or a tower)
  get afoot(){return !(this.z>0)}
  // (the army he is of: his watch's own, or a lord's at rest there: guestwatch.js)
  get army(){return this.src||this.w.o}
  // (his realm: his holding's, or his lord's who rests there)
  get fac(){return this.src?this.src.faction:super.fac} get ofHolding(){return this.src?null:this.w?.t||null}
  /* (off his post: F (GuardTalk.chase) after you while he sees you, he dares and his post is within reach, and on you where he meets
     you (GuardTalk.fallOn); then back to it, on his feet all the way; a foe he does not dare, he stands and faces, but falls on one
     come close to him, or to the gate he guards (door); a band or a beast near him he faces too (GuardTalk.menace). true: his
     moment gone) */
  after(d,F){if(!this.afoot)return false;if(WatchCall.hears(this)){const c=B.world;this.walking=false;this.dir=Math.atan2(c.y-this.y,c.x-this.x);return true}
    const X=GUARD_TALK.chase,dx=P.x-this.x,dy=P.y-this.y,l=Math.hypot(dx,dy),on=!!F&&F.L.includes(this),D=this.door;
    if(on&&(F.dare||!F.yield&&(l<X.close||!!D&&Math.hypot(P.x-D.x,P.y-D.y)<X.close))){this.off=true;if(l<=WORLD_BATTLE.interaction+marchInteractRadius(P)){GuardTalk.fallOn(this);return true}this.go(P,footStep(X.gait,d));return true}
    if(this.off){const st=footStep(TOWN_WATCH.gait,d)*1.6,g={x:this.px,y:this.py};if(Math.hypot(g.x-this.x,g.y-this.y)>Math.max(2,st)&&this.go(g,st))return true;this.x=g.x;this.y=g.y;this.off=false;if(!this.b)this.dir=this.face;return false}
    if(this.b)return false;const o=on?P:GuardTalk.menace(this.w,this);if(o){this.walking=false;this.dir=Math.atan2(o.y-this.y,o.x-this.x);this.eye=true;return true}
    if(this.eye){this.eye=false;this.dir=this.face}return false}
  // (st px of his way to g, facing as he goes; false: no way)
  go(g,st){const x=this.x,y=this.y,ok=Router.travel(this,{x:g.x,y:g.y},st)||this.stride(g.x-x,g.y-y,Math.min(st,Math.hypot(g.x-x,g.y-y))),l=Math.hypot(this.x-x,this.y-y);
    this.walk+=l;this.walking=l>1e-3;if(this.walking)this.dir=Math.atan2(this.y-y,this.x-x);return ok}
}
/* ---------- one man of the watch: his post (a beat, a top, a gate's side, a gatehouse), where he is and what he does ---------- */
class WallMan extends WatchMan{
  constructor(key,kind,type,id){super();Object.assign(this,{key,kind,type,id,x:0,y:0,z:0,dep:0,ly:0,dir:0,dz:0,walking:false,walk:0,hid:false,inside:false,peek:false,torch:false,clip:null,w:null,g:null,b:null,s:0,v:1,k:0,wait:0,still:false,px:0,py:0,face:0,off:false,eye:false,door:null});
    this.light={x:0,y:0,r:0,s:0,id,g:0};this.ent={x:0,y:0,lx:0,ly:0,a:1,wall:true,f:()=>{if(this.ent.a<1)SeenFade.draw(this.ent.a,()=>WallWatch.draw(this));else WallWatch.draw(this)}}}
  // (to post s of watch w: a sentry onto his beat (where he was, else by its stream; still and facing out under siege), the rest where it stands)
  // (off his gate, after you or on his way back: he keeps where he is; under siege he is at it)
  post(s,w,camp,night){const x=this.x,y=this.y;this.stand(s,w,camp,night);this.px=this.x;this.py=this.y;if(this.off&&!camp&&s.k==='gate'){this.x=x;this.y=y}else this.off=false;this.door=s.k==='gate'?s.g.door:null;return this}
  stand(s,w,camp,night){this.w=w;this.g=s.G;this.torch=night&&this.kind!=='archer';this.clip=null;this.still=!!camp;this.inside=false;
    if(s.k==='beat'){const b=s.b,R=w.R;if(this.b!==b){this.b=b;this.s=R()*b.len;this.v=R()<.5?1:-1;this.k=0;this.wait=0}
      if(camp){const vis=[];for(let k=0;k<b.hid.length;k++)if(!b.hid[k])vis.push(k);const k=vis[Math.min(vis.length-1,Math.floor((s.i+.5)/2*vis.length))];this.s=(b.L[k]+b.L[k+1])/2;this.k=k;this.v=0;this.wait=0}
      this.at();if(camp)this.dir=camp.x<this.x?Math.PI:0;return this}
    const L=s.k==='gate'?s.g[camp?'spots':'out']:null,q=L?L[Math.min(s.i,L.length-1)]:s.q;this.b=null;Object.assign(this,{x:q.x,y:q.y,z:q.z,dz:q.dz||0,dep:q.dep,ly:q.ly,clip:q.clip??null,dir:camp&&s.k!=='gate'?(camp.x<q.x?Math.PI:0):q.face,face:q.face,walking:false,hid:!!q.roof,inside:!!q.roof});
    if(this.kind==='archer'){this.peek=false;this.wait=w.R()*(this.inside?WALL_WATCH.face.gap[1]:WALL_WATCH.look[1])}return this}
  // (where he is on his beat at s: its segment k, his plan point there, the map's; inside a tower unseen)
  at(){const b=this.b,L=b.L,n=b.hid.length;let k=Math.min(Math.max(0,this.k),n-1);while(k<n-1&&this.s>L[k+1])k++;while(k>0&&this.s<L[k])k--;this.k=k;
    const A=b.pts[k],C=b.pts[(k+1)%b.pts.length],u=L[k+1]>L[k]?Math.max(0,Math.min(1,(this.s-L[k])/(L[k+1]-L[k]))):0,X=A[0]+(C[0]-A[0])*u,Y=A[1]+(C[1]-A[1])*u,G0=this.g;
    this.x=G0.ox+X/2;this.y=G0.oy+Y/2;this.z=(A[2]+(C[2]-A[2])*u)/2;this.dz=((A[3]||0)+((C[3]||0)-(A[3]||0))*u)/2;this.dep=G0.dep(X,Y);this.ly=this.dep-WALL_WATCH.foot-1;this.hid=b.hid[k]||this.wait>0&&(u===0&&k===0&&b.ends[0]==='door'||u===1&&k===n-1&&b.ends[1]==='door');
    if(this.v&&Math.hypot(C[0]-A[0],C[1]-A[1])>.5)this.dir=Math.atan2((C[1]-A[1])*this.v,(C[0]-A[0])*this.v)}
  // (a moment of d world seconds: a sentry on along his beat at the stroll, at its end resting in its tower or turning; an archer turning now and then; a roofed tower's man at its slit now and then)
  step(d,w){const X=WALL_WATCH;if(this.inside){this.wait-=d;if(this.wait<=0){const F=X.face[this.peek?'gap':'show'];this.peek=!this.peek;this.wait=F[0]+w.R()*(F[1]-F[0])}return}
    if(this.kind==='archer'){if(this.still)return;this.wait-=d;if(this.wait<=0){const out=this.dir===this.face;this.dir=out?this.face+Math.PI:this.face;this.wait=out?X.look[0]*.4:X.look[0]+w.R()*(X.look[1]-X.look[0])}return}
    if(!this.b||this.still){this.walking=false;return}const b=this.b;
    if(this.wait>0){this.wait-=d;this.walking=false;if(this.wait<=0)this.wait=0;this.at();return}
    const st=footStep(X.gait,d);this.s+=this.v*st;this.walk+=st;this.walking=true;
    if(b.closed)this.s=(this.s%b.len+b.len)%b.len;
    else if(this.s>=b.len||this.s<=0){const e=this.s>=b.len?1:0;this.s=e?b.len:0;this.v=e?-1:1;this.walking=false;const r=b.ends[e]==='door'?X.rest:X.stand;this.wait=r[0]+w.R()*(r[1]-r[0])}
    this.at()}
}
Systems.add({name:'wall watch',order:{frame:143.5},frame:d=>WallWatch.step(d)});
onWorld(()=>{WallWatch.of.clear()});
