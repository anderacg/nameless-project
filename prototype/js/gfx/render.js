'use strict';
/* ---------- rendering ---------- */
// x, y: the leader's feet on screen; dir: which way the host faces; seed keeps each follower's place steady; wd: how far the
// leader has walked while it walks (each follower's step by it, a little out of time with the next: WALK), null standing
// (race: the host's people; band: a bandit band, hooded and ragged. Every follower stands as tall as the leader: people.js; at
// most 9 of them, three abreast, the ranks 4 px apart; its label over it all: drawBanners)
function drawHost(n,col,x,y,dir,wd,seed,race,band){
  const k=hostSize(n);if(!k)return;const pts=[];
  for(let i=0;i<k;i++){const row=Math.floor(i/3),c=i%3,j=hash(i,seed|0,7);pts.push([x-dir*(6+row*4+(c===1?2:0))+Math.round(j*2-1),y-2+(c-1)*3+(row%2),i])}
  pts.sort((a,b)=>a[1]-b[1]);
  for(const [px,py,i] of pts){const f=wd==null?0:Math.floor(wd/WALK.foot+i*WALK.n*.325)%WALK.n,s=figFollower(col,(i+(seed|0))%6,race,band,figPose(f,wd!=null));drawFig(s,Math.round(px),Math.round(py),dir)}
}
// a mover's step on the map (doc §10.2, R13): its frame by how far it has walked (parties.js frameOf: a frame each stride px, n a
// cycle), so the feet keep to the ground at every speed; 0 standing, once it has not moved for a moment (STILL_MS: a frame or two
// it misses mid-walk, not a stop) or at once when it is there (done: your band at its goal). Drawn only.
// WALK: the map's walk cycles, n frames each (people.js, engine/beasts.js PX.beastMap, critters.js, caravans.js; 0 the standing
// one), a frame each foot px walked on foot, each ride px riding: the strides of the old four-frame cycles cut by n/4, so the
// same slow pace steps as far, in finer steps
const STILL=new WeakMap(),STILL_MS=100,WALK={n:8,foot:1.25,ride:2,field:2,step:1.6,cap:10};// (field: a battle's own field drawn 1:1, a step each WALK.foot × field px, × step (a long stride: a little longer than the foot's own travel, so a quick man's legs do not flicker; the owner, 2026-11-07: "it seems too fast"), at most cap frames a second; as on the map's battles (× its scale): no floating, the owner, 2026-11-07: "the sprite seems like they are floating due to speed and animation is not aligned")
function mapStepping(o,done){const w=WALKED.get(o)||0,s=STILL.get(o),now=performance.now();if(!s||s.w!==w){STILL.set(o,{w,t:now});return !!s&&!done}return !done&&now-s.t<STILL_MS}
const stepOf=(o,stride,n=WALK.n)=>mapStepping(o)?frameOf(o,stride,n):0;
// (your band at its goal, or with none and nothing to chase: its head where world.js stops it, march.js marchAim)
function atGoal(){if(G.chase)return false;if(P.tx==null)return true;const a=marchAim(P.tx,P.ty);return Math.hypot(a.x-P.x,a.y-P.y)<2}
/* the world map at the screen's scale (core.js VS): the camera follows you to 1/VS of a game pixel (G.cam, what a click adds to),
   so the whole map glides a device pixel at a time and your band stays still in the middle. What stands is drawn in game pixels
   on the camera's whole pixels (drawWorld: memCv), so it keeps to the map's grid; whoever moves is drawn at his own place to
   1/VS px (subT), his parts (followers, banner, shadow) in whole game pixels round it; no picture is ever resampled */
const snapV=v=>Math.round(v*VS)/VS;
// (what a mover's drawing, in whole game pixels from his place rounded, is moved by: his place to 1/VS px; called first in his
// drawing (worldOverdraw holds the context round it: drawMover), his queued labels and lights follow)
let SUBD=null;
const subOf=o=>[snapV(o.x)-Math.round(o.x),snapV(o.y)-Math.round(o.y)];
function subT(o){if(VS<=1)return;const d=subOf(o);if(!d[0]&&!d[1])return;ctx.translate(d[0],d[1]);SUBD=d}
function drawMover(e){const bs=e.x!=null?WorldGround.bridge(e.x,e.ly??e.y):null;// (on a bridge: drawn on its deck, worldways.js)
  ON_DECK=!!(bs&&bs[2]);if(VS<=1){ctx.save();if(bs)ctx.translate(bs[0],bs[1]);try{liftDraw(e,true)}finally{ctx.restore();ON_DECK=false}return}const nt=TXTQ?TXTQ.length:0,nl=LIGHTQ.length;SUBD=null;ctx.save();if(bs)ctx.translate(bs[0],bs[1]);try{liftDraw(e,true)}finally{ctx.restore();ON_DECK=false}
  const d=SUBD;SUBD=null;if(!d)return;if(TXTQ)for(let i=nt;i<TXTQ.length;i++){TXTQ[i][1]+=d[0];TXTQ[i][2]+=d[1]}for(let i=nl;i<LIGHTQ.length;i++){LIGHTQ[i].x+=d[0];LIGHTQ[i].y+=d[1]}}
/* the parties' tags over their armies (the owner, 2026-11-01: "remove a floating banner, show the banner detail only when you
   inspect them along with the detail window": no banner flies over an army, its banner is on its card: ui.js tipFlag). Each over
   its army's middle (armyHome), BANNER_GAP px over its leader's head's height (headY): its label (a party's size and its stance
   against you, as before), the eye watching you just right of it; your badges over you (heroTagAt). Queued (BANNERQ) as each
   party in sight is drawn, so a party out of sight or sheltering shows none, and drawn after everyone and every tree
   (drawBanners), with a beast pack's marker and the one banner still standing: yours, planted on a pole in your camp
   (supply.js campPole) */
const BANNER_GAP=2;let BANNERQ=[];
const BAND_MARKERS=new Map();
function bandMarkerSprite(col){let s=BAND_MARKERS.get(col);if(!s){const ready=uiIconReady(UI_UNIT_ART.beast);s=mkc(36,44,g=>{g.save();g.scale(4,4);bandPlate(g,col);rect(g,col,4,9,1,2);g.restore()});if(ready)BAND_MARKERS.set(col,s)}return s}
// (its plate alone, 9 by 9: its pack's colour round a dark field, a beast's icon on it; false while the icon is not loaded)
function bandPlate(g,col){rect(g,col,0,0,9,9);rect(g,'#211b16',1,1,7,7);return uiCanvasIcon(g,UI_UNIT_ART.beast,1,1,7,7)}
// (in the 3D view a pack's marker is a model, its plate on a pin, stood where its picture would be laid (gfx/flags3d.js
//  Standards3D), its corner at (x, y); false in 2D)
const BAND_LOOKS=new Map();
function bandMarker3D(col,x,y){if(typeof World3D==='undefined'||!ctx.__tape)return false;let L=BAND_LOOKS.get(col);if(!L)BAND_LOOKS.set(col,L={kind:'pin',w:9,h:9,key:'pin'+col,strip:col,paint:g=>bandPlate(g,col)});return World3D.standard(x,y,1,L,1,0)}
// Shared marker bounds include its native-resolution count, so nearby indicators leave both visible.
function bandMarkerAt(o,m,cam){
  const s=bandMarkerSprite(m.col),x=snapV(o.x)-cam.x-4,y=snapV(o.y)-cam.y-m.h-BANNER_GAP-s.height/4,// (to the screen's own pixel, as the band under it: snapV)
    n=o.fighters??o.n;
  const count=n>1?mapTxtPic(String(n),m.col,'center',VS,dprOf()):null,right=Math.max(x+s.width/4,count?x+4+(count.width-count.ox+1)/VS:x+s.width/4);
  return{s,x,y,top:y,right};
}
// (where a party's army stands, its tag over it (the owner, 2026-10-31: "locked to the army's ring"): the point its rings are
// drawn on (world/march.js marchCircle: the middle its men make, MarchArmy mid, while it is within the ring), so tag and rings go
// together; else the party. The ring's radius worked out once a step of its men (when its middle moves): ARMY_HOME)
const ARMY_HOME=new WeakMap();
// (menCentre: the army is where its men are, its point written by its last step; put elsewhere since (a battle's end, the game
// paused) its men's middle as they stand: march.js MarchArmy#centre)
// (an army's label and banner over its men themselves (the owner, 2026-11-08: "recheck whether all sprites is in the center"): the
// middle of them across (a middle man: a column's middle, one part of a split army, never the empty ground between), over the
// topmost of those within near px of it (his feet: the label stands a head over them, armyTagAt); as smooth as they walk, no
// easing; its point otherwise (marching, the front of its column: the label stood over its first man)
const ARMY_TAG={on:true,near:40};
function armyMen(o,a){const L=a.units.filter(u=>!u.dead),X=L.map(u=>u.x).sort((p,q)=>p-q),n=X.length,x=X[(n-1)>>1];let y=Infinity;
  for(const u of L)if(Math.abs(u.x-x)<=ARMY_TAG.near&&u.y<y)y=u.y;if(y===Infinity)for(const u of L)if(u.y<y)y=u.y;return{x,y}}
function armyHome(o){const a=WORLD_BATTLE.on&&MARCH_ARMIES.get(o);if(ARMY_TAG.on&&a&&a.units.some(u=>!u.dead)&&Math.hypot(o.x-a.x,o.y-a.y)<=MARCH_MOVE.teleport)return armyMen(o,a);
  if(a&&MARCH_MOVE.menCentre&&a.units.some(u=>!u.dead)&&Math.hypot(o.x-a.x,o.y-a.y)<=MARCH_MOVE.teleport)return o.x===a.wx&&o.y===a.wy?o:a.centre();
  const m=a&&a.mid;if(!m)return o;let h=ARMY_HOME.get(a);if(!h||h.m!==m)ARMY_HOME.set(a,h={m,r:marchOuter(o)});return Math.hypot(m.x-o.x,m.y-o.y)<h.r?m:o}
// (a party's tag on the screen (cam): x, y its label's middle and foot, top and right its label's, where the eye watching you
// stands; label: [text, colour] or none)
function armyTagAt(o,label,cam){const c=armyHome(o),d=VS>1?subOf(c):[0,0],x=Math.round(c.x)-cam.x+d[0],y=o.headY()+Math.round(c.y)-Math.round(o.y)-BANNER_GAP-cam.y+d[1];
  const pic=label&&mapTxtPic(label[0],label[1],'center',VS,dprOf());return{c,x,y,top:pic?y-pic.oy/VS:y,right:pic?x+(pic.width-pic.ox+1)/VS:x+4}}
// (over your hero (the owner, 2026-11-01: the badges that stood by your banner): the eye watching you centred over his figure's
// head (marched, your army's carrier, march.js; else your tag), x, y its top left; your badges (cover, then pace) in a row just
// right of it, their feet level with its foot (bottom); screen px, a fixed size on the screen whatever the zoom: k)
function heroTagAt(cam){const a=marchPicked(P),u=a&&a.carrier&&!a.carrier.dead?a.carrier:null,t=u?{x:snapV(u.x)-cam.x,y:snapV(u.y)+a.figure(u)[1]-cam.y}:armyTagAt(P,null,cam);
  t.y-=u?liftAt(u.x,u.y):liftAt(t.c.x,t.c.y);// (drawn after the scene: up by the lift his ground is drawn at, as he is, worldterrain.js liftY)
  // (fx, fy: his foot as drawn, what his badges stand over: sprites3d.js layAt)
  const k=dprOf()/VS,w=STEALTH_EYE.player*k,h=w*2/3,f=u||t.c;return{x:t.x-w/2,y:t.y-h-2*k,right:t.x+w/2,bottom:t.y-2*k,k,fx:snapV(f.x)-cam.x,fy:snapV(f.y)-cam.y-liftAt(f.x,f.y)}}
// (a banner planted on a pole, your camp's (supply.js campPole), standing over o; null for what flies none (a site's banner()
// is its camp flag's colour, structures.js); c: the point it stands over)
function bannerAt(o,f){const b=o.banner&&o.banner();if(!b||typeof b!=='object')return null;const s=bannerSprite(b,f),c=armyHome(o);return{s,c,x:Math.round(c.x)-s.px,y:o.headY()+Math.round(c.y)-Math.round(o.y)-BANNER_GAP-s.py}}
/* an illustrated badge at the screen's own density (the owner, 2026-11-21: "Recheck ... ui icons whether they are scale correctly"):
   painted at its drawn size in device px (paint(g, w, h), cached by key and size), and laid at a whole device px, one of its px to
   one of the screen's (putDev), never a bigger picture shrunk at every draw (tests/pixels.js) */
const DEV_PIC=new Map();
function devPic(key,w,h,paint){const W=Math.max(1,Math.round(w)),H=Math.max(1,Math.round(h)),k=key+'|'+W+'x'+H;let c=DEV_PIC.get(k);
  if(!c){c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=true;paint(g,W,H);DEV_PIC.set(k,c)}return c}
// (c laid with its corner at (x, y) in game px, put to the screen's own px (snapV), one of its px to one device px (VS a game px))
function putDev(c,x,y){ctx.drawImage(c,snapV(x),snapV(y),c.width/VS,c.height/VS)}
// Travel cover reduces detection distance; this is the same closed-eye badge used by battle concealment.
const TRAVEL_HIDE={size:14,gap:4,s:null};
function drawTravelConcealment(cam){
  if(B||P.stay||heroKept()||!hiddenAt(P.x,P.y))return null;
  const e=heroTagAt(cam),k=e.k,size=TRAVEL_HIDE.size*k,x=e.right+TRAVEL_HIDE.gap*k,y=e.bottom-size;
  const D=TRAVEL_HIDE.size*dprOf();layAt(e.fx,e.fy,()=>putDev(TRAVEL_HIDE.s=devPic('hide',D,D,(g,w,h)=>uiIndicator(g,'eye',0,0,w,h,'#b8c7a1',0)),x,y));return{x,y,w:size,h:size};
}
// (both badges put to the screen's own pixel (snapV), as the figure under them and the eye beside them are (the owner, 2026-11-08:
// "the moving icon seems to not smooth attach to the army"): rounded to whole game px, they stepped a game px at a time, several
// screen px on a phone, while the army glided under them)
// Pace shares the battle unit cards' walk/run badges, in a row after travel concealment; in dev mode only (the owner, 2026-11-15:
// "remove moving icon and make it to dev console": the console's devmode, ui/ui.js DEV)
const TRAVEL_PACE={size:14,gap:4,cache:new Map()};
function drawTravelPace(cam){
  if(!DEV.on||B||P.stay||P.camp||!(P.tx!=null||G.chase||G.follow))return null;
  const e=heroTagAt(cam),kind='walk',k=e.k,size=TRAVEL_PACE.size*k,x=e.right+(TRAVEL_PACE.gap+(hiddenAt(P.x,P.y)?TRAVEL_HIDE.size+3:0))*k,y=e.bottom-size;
  const D=TRAVEL_PACE.size*dprOf(),ready=uiIconReady('speed'),paint=(g,w,h)=>ready?uiCanvasIcon(g,'speed',0,0,w,h):uiIndicator(g,'arrow',0,0,w,h,'#d6b052');
  const s=ready?devPic('pace:'+kind,D,D,paint):devPic('pace0',D,D,paint);if(ready)TRAVEL_PACE.cache.set(kind,s);layAt(e.fx,e.fy,()=>putDev(s,x,y));return{x,y,w:size,h:size,kind};
}
const STEALTH_EYE={size:18,player:18,gap:4,cache:new Map()};
// (an awareness eye width device px across, two thirds as tall: painted at that size, devPic)
function stealthEyeSprite(exposure,col,width=18){const level=Math.round(clamp(exposure,0,1)*4);
 return devPic('eye:'+level+':'+col,width,width*2/3,(g,w,h)=>uiIndicator(g,'eye',0,0,w,h,col,level/4,'stand'))}
function drawStealthEye(exposure,col,x,y,size){putDev(stealthEyeSprite(exposure,col,size*dprOf()),x,y)}
// (drawn only: worked out again at most every DETECT_DRAW ms of real time, not each frame; afresh after TravelAwareness.reset)
const DETECT_DRAW=100;let DETECT_LAST=null;
function travelDetectionState(){const now=performance.now();const gen=TravelAwareness.gen;if(DETECT_LAST&&DETECT_LAST.gen===gen&&now-DETECT_LAST.at<DETECT_DRAW)return DETECT_LAST.v;const v=travelDetectionNow();DETECT_LAST={at:now,gen,v};return v}
function travelDetectionNow(){
  const rows=[];for(const o of travelObservers()){const d=travelDetection(o);if(d)rows.push(d)}
  const seen=rows.filter(d=>d.sees),exposure=Math.max(0,...rows.map(d=>d.exposure));return{rows,seen,exposure,danger:seen.some(d=>d.danger)};
}
// (what of it you can read (worldobject.js detectSkill): none; those who have seen you alone (the rest left out, your exposure theirs);
//  or all of it)
function travelDetectionShown(s){const S=detectSkill();if(S.near)return s;if(!S.seen)return{rows:[],seen:[],exposure:0,danger:false,none:true};
  const rows=s.rows.filter(d=>d.sees);return{rows,seen:s.seen,exposure:Math.max(0,...rows.map(d=>d.exposure)),danger:s.danger}}
const travelDetectionColor=state=>state.seen.length?state.danger?'#ef8c73':'#dbca91':state.exposure?'#d9ad57':'#82c6b3';
function drawTravelDetection(cam){
  if(B||P.stay||heroKept())return null;const state=travelDetectionShown(travelDetectionState());if(state.none)return state;const k=dprOf()/VS,V=vis(),markers=new Map(BANNERQ.filter(q=>q.marker).map(q=>[q.o,bandMarkerAt(q.o,q.marker,cam)])),labels=new Map(BANNERQ.map(q=>[q.o,q.label]));ctx.save();ctx.imageSmoothingEnabled=false;
  // (each eye up by the lift o's ground is drawn at: its marker and label are reckoned on the flat, as drawBanners lifts them)
  for(const d of state.rows){const o=d.o;if(!inSight(o.x,o.y)||!o.inView(V))continue;const m=markers.get(o)||o instanceof Party&&armyTagAt(o,labels.get(o),cam),w=STEALTH_EYE.size*k,h=w*2/3,Lo=liftAt(o.x,o.y),x=m?m.right+STEALTH_EYE.gap*k:o.x-cam.x-w/2,y=(m?m.top:o.y-cam.y-18-h)-Lo;
    {const f=m&&m.c||o;layAt(f.x-cam.x,f.y-cam.y-Lo,()=>drawStealthEye(d.exposure,d.sees?d.danger?'#ef8c73':'#dbca91':d.exposure?'#d9ad57':'#8f9e94',x,y,STEALTH_EYE.size))}// (one mark with its tag over its feet: sprites3d.js layAt)
    const q=!d.sees&&detectSkill().near&&TravelSearch.of(o);if(q&&inSight(q.x,q.y))drawStealthEye(0,'#d9ad57',q.x-cam.x-w/2,liftY(q.x,q.y)-cam.y-h/2,STEALTH_EYE.size);// (searching: an eye shut on where it last saw you)
  }
  // (your own eye only while someone is about who could see you (the owner, 2026-11-21: alone in a wood the shut eye read as "that
  //  weird grey line"): shut while none of them has, open as they do)
  if(state.rows.length){const e=heroTagAt(cam);layAt(e.fx,e.fy,()=>drawStealthEye(state.exposure,travelDetectionColor(state),e.x,e.y,STEALTH_EYE.player))}ctx.restore();
  return state;
}
/* a mark over whoever has just noticed you (the owner, 2026-11-30: "Can you make a spot mark when enemy spot you or spook icon when
   wildlife spot or alert"): spot, a red burst with a "!" over a foe the moment it sees you (a band, a hostile lord, patrol or caravan,
   a beast on the hunt, frightened workers: travelDetection's danger); spook, a smaller yellow burst with a dark "!" over wild game as it sees you
   or bolts from anyone. Each pops up over pop s (from .4 of its size to 1.15, settling over as long again), holds hold s, fades over fade s; not again for the same one within again s. size:
   its width in device px over the screen's (as the eye's), up px over the head. Shown whatever your Detection: the mark is what they
   do on seeing you, the eye (above) how near they are to it. Real time; nothing saved */
const ALERT_MARK={spot:{hold:1.6,again:8},spook:{hold:1.1,again:5},pop:.18,fade:.35,size:{spot:16,spook:13},up:2,stars:10};
class AlertMarks{
  static list=[];static was=new WeakMap();static last=new WeakMap();
  static note(o,kind,now){const l=this.last.get(o);if(l!=null&&now-l<ALERT_MARK[kind].again)return;this.last.set(o,now);this.list.push({o,kind,t:now})}
  // (who began to see you, or to flee, since last asked: the detection's rows (every watcher about, not only those Detection shows),
  //  the herds in your sight)
  static watch(now){const W0=this.was,st=travelDetectionState();
    for(const d of st.rows){const o=d.o,wild=o.mapKind==='critter',on=d.sees&&(d.danger||wild);if(on&&!W0.get(o))this.note(o,wild?'spook':'spot',now);W0.set(o,on)}
    for(const c of W.critters){const D=CRITTERS[c.id];if(!D||D.live)continue;const f=c.st==='flee'&&inSight(c.x,c.y),k=W0.get(c)||false;if(f&&k!=='flee')this.note(c,'spook',now);if(f)W0.set(c,'flee');else if(k==='flee')W0.set(c,false)}}
  // (its picture, device px: a burst's points ringed dark, a "!" with its dot in it: a foe's red with a white "!", game's yellow,
  //  smaller and rounder, with a dark one)
  static pic(kind){const A=ALERT_MARK,w=A.size[kind]*dprOf(),h=w*1.1;return devPic('alert:'+kind,w,h,(g,W2,H)=>{g.lineJoin=g.lineCap='round';
    const bang=(cx,y0,y1,lw,col)=>{g.strokeStyle='#2a1a14';g.lineWidth=lw+W2*.1;g.beginPath();g.moveTo(cx,y0);g.lineTo(cx,y1);g.stroke();g.beginPath();g.arc(cx,y1+lw*1.5,lw*.75,0,7);g.fillStyle='#2a1a14';g.fill();
      g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(cx,y0);g.lineTo(cx,y1);g.stroke();g.beginPath();g.arc(cx,y1+lw*1.5,lw*.5,0,7);g.fillStyle=col;g.fill()};
    const spot=kind==='spot',cx=W2/2,cy=H*.46,R=W2*.47,r=W2*(spot?.3:.34),n=spot?16:12;g.beginPath();for(let i=0;i<n;i++){const a=i*2*Math.PI/n-Math.PI/2,q=i&1?r:R;g.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q*1.05)}g.closePath();
    g.fillStyle=spot?'#d8382c':'#f0cf4e';g.fill();g.strokeStyle='#2a1a14';g.lineWidth=W2*.07;g.stroke();bang(cx,cy-H*.24,cy+H*.06,W2*.12,spot?'#fff4d6':'#3a2414')})}
  // (each over its head and over the strength stars a foe shows (worldui.js EnemyDifficulty: its anchor, the stars stars px over it
  //  at the screen's own scale), up by the lift its ground is drawn at)
  static draw(cam){if(B||P.stay||heroKept()){this.list.length=0;return}const now=performance.now()/1000,A=ALERT_MARK;this.watch(now);if(!this.list.length)return;const V=vis();
    this.list=this.list.filter(m=>now-m.t<A[m.kind].hold+A.fade&&!m.o.dead&&!m.o.gone&&!m.o.inside);
    ctx.save();ctx.imageSmoothingEnabled=false;for(const m of this.list){const o=m.o;if(!inSight(o.x,o.y)||o.inView&&!o.inView(V))continue;const e=now-m.t,H0=A[m.kind].hold,
      q=e/A.pop,s=q<1?.4+.75*q:q<2?1.15-.15*(q-1):1,a=e<H0?1:1-(e-H0)/A.fade,c=this.pic(m.kind),w=c.width/VS*s,h=c.height/VS*s,
      p=EnemyDifficulty.worldAnchor(o,cam),x=p.x,y=p.top-A.up-(m.kind==='spot'?A.stars*VW/(FRAME_CSS.w||VW):0);
      ctx.globalAlpha=clamp(a,0,1);EnemyDifficulty.over(p,p.top-y,()=>ctx.drawImage(c,snapV(x-w/2),snapV(y-h),w,h))}
    ctx.restore()}
}
onWorld(()=>{AlertMarks.list.length=0;AlertMarks.was=new WeakMap();AlertMarks.last=new WeakMap()});
// (what is queued over all: a pack's marker and its count; a party's label (armyTagAt); a banner planted on a pole, fluttering in
// real time, still under reducedMotion (vfx.js), the only one drawn on the map: not a party's (a WorldObject), whose is on its card)
function drawBanners(cam){const now=performance.now(),still=reducedMotion(),mine=q=>q.o===P||q.o.faction==='player'?1:0;
  BANNERQ.sort((a,b)=>mine(a)-mine(b)||a.o.y-b.o.y);
  // (in the 3D view each one mark over its feet, its army's where its tag stands over that: sprites3d.js layAt)
  const one=q=>{if(!ctx.__tape)return drawBanner1(q,cam,now,still);const c=q.marker?q.o:armyHome(q.o);layAt(Math.round(c.x)-cam.x,Math.round(c.y)-cam.y,()=>drawBanner1(q,cam,now,still))};
  for(const q of BANNERQ){const LQ=q.lift??liftAt(q.o.x,q.o.y);if(LQ){ctx.save();ctx.translate(0,-LQ);try{one(q)}finally{ctx.restore()}}else one(q)}
  BANNERQ=[]}
// (one banner, a marker or a label: drawBanners)
function drawBanner1(q,cam,now,still){{if(q.marker){if(!inSight(q.o.x,q.o.y))return;const m=q.marker,r=bandMarkerAt(q.o,m,cam);EnemyDifficulty.anchor(q.o,r.x+cam.x+r.s.width/8,r.top+cam.y-(q.lift??liftAt(q.o.x,q.o.y)));if(!bandMarker3D(m.col,r.x,r.y))ctx.drawImage(r.s,r.x,r.y,r.s.width/4,r.s.height/4);const n=q.o.fighters??q.o.n;if(n>1&&DEV.on)txt(String(n),r.x+4,r.y-3,m.col,'center');return}// (its count: dev mode only, ui/ui.js PREFS.dev)
    // (a party's or caravan's label, its count (a band's chief and level with it): dev mode only, ui/ui.js PREFS.dev)
    if(q.o instanceof WorldObject){if(q.label&&DEV.on){const t=armyTagAt(q.o,null,cam);txt(q.label[0],t.x,t.y,q.label[1],'center')}return}
    // (a camp's banner on its pole (world/campsite.js), camp-sized (structures.js CAMP_FLAG), its pole's foot where bannerAt stands it)
    const f=still?0:Math.floor(now/420+q.o.x*.13)%2,B=bannerAt(q.o,f);if(!B)return;const d=VS>1?subOf(B.c):[0,0],s=flagFine(q.o.banner(),f,CAMP_FLAG);
    ctx.drawImage(s,B.x+B.s.px-s.ax-cam.x+d[0],B.y+B.s.py-s.ay-cam.y+d[1],s.width/s.z,s.height/s.z)}}
/* a banner planted on a pole at the world lab's scale (engine/worldlab.js: a sprite's px a fine px): sprites.js bannerSprite's
   (BANNER: its pole, finial, cloth of its shape, its device) r times finer at its own size: the pole lit on its left, a gilt knob
   lit from the upper left, the cloth's folds shaded in three tones dithered where they meet and waving a game px (smoothly out
   from the pole), its hem lit and its foot shaded, a banner's gilt fringe, its device r times its pattern, flat;
   outlined inside as every figure is. Kept (spr); px, py: its pole's left and its foot's bottom edge */
function bannerFine(b,f,r){f=f?1:0;const key='bnf'+b.k+b.col+b.dev+f+r;if(spr[key])return spr[key];
  const N=BANNER,g=pgrid(N.w*r,N.h*r),s=(x,y,c)=>pset(g,x,y,c),Wd=PPAL.wood,G=PPAL.gold,R=PX.ramp(b.col),trade=b.k==='trade',pen=b.k==='pennant'||trade,
    top=(trade?N.trade:N.top)*r,foot=(N.foot+1)*r-1,p0=2*r,x0=p0+r,[c0,h0]=N.cloth[b.k]||N.cloth.banner,cw=c0*r,ch=h0*r,fly=N.fly*r,cut=cw-(N.notch||3)*r,m=ch>>1;
  // (the pole, lit on its left, its foot darker; the finial: a collar, a knob lit from the upper left, a point)
  for(let y=top-r;y<=foot;y++)for(let i=0;i<r;i++)s(p0+i,y,Wd[(y>foot-4*r?2:1)+(i>=r/2?1:0)]);
  for(let i=-1;i<=r;i++)s(p0+i,top-r-1,G[2]);
  const kx=p0+(r-1)/2,ky=top-r-1-1.5*r;for(let y=Math.floor(ky-r);y<=Math.ceil(ky+r);y++)for(let x=Math.floor(kx-r);x<=Math.ceil(kx+r);x++){const dx=x-kx,dy=y-ky;if(dx*dx+dy*dy<=r*r*1.1)s(x,y,G[dx+dy<-r*.6?0:dx+dy>r*.6?2:1])}
  for(let y=Math.floor(ky-r)-r;y<Math.floor(ky-r);y++)s(Math.round(kx),y,G[0]);
  // (the cloth: each column's rows by its shape, waving and shaded by its folds)
  const rows=i=>{if(pen){const t=Math.round(i*(ch-1)/(cw-1));return[[0,ch-1-t]]}
      if(b.k==='rag'){const d=[0,1,0,2,1,0,3,1,2,0,2][(Math.floor(i/r)+f*3)%11];return[[0,ch-1-Math.min(d*r,m)-(PX.hash(i,f,61)<.35?1:0)]]}
      const n=i-cut;return n<0?[[0,ch-1]]:[[0,m-2-n],[m+1+n,ch-1]]},
    ph=i=>(i/cw*N.fold+f*.5)*Math.PI,wave=i=>Math.round(r*Math.sin(ph(i))*clamp((i-fly+r)/(2*r),0,1)),at=new Map();
  for(let i=0;i<cw;i++){const sl=Math.cos(ph(i)),tone=j=>{const v=i<r?.2:sl,a=v>.5?0:v>-.2?1:2,e=Math.abs(v-.5)<.1?1:Math.abs(v+.2)<.1?2:0;return e&&(i+j)&1?e-(a===e?1:0):a};
    for(const [r0,r1] of rows(i)){if(r1<r0)continue;for(let j=r0;j<=r1;j++){const y=top+j+wave(i),k=tone(j);at.set(i+','+j,y);s(x0+i,y,R[j===r0?Math.max(0,k-1):j===r1?Math.min(3,k+1):k])}
      if(b.k==='banner'&&i<cut&&r1===ch-1&&!(i&1))s(x0+i,top+ch+wave(i),G[(i>>1)%2?1:2])}}
  // (the device in the middle of the field, r px a dot of its pattern, flat; a pennant's small)
  let T=BANNER_DEV[b.dev];if(T&&pen&&!trade)T=pennantDev(b.dev);
  if(T){const {D}=devInk(b.col),C={w:trade?G[0]:D[0],x:trade?G[2]:D[1],g:G[1],f:'#fff2a0'},F=pen?[0,0]:devFit(T,N.dev!=null?T[0].length:c0,h0),
      i0=(trade?1:pen?1:(N.dev!=null?N.dev:0)+F[0])*r,j0=(trade?0:pen?Math.min(2,h0-T.length):F[1])*r,dev=new Map();
    T.forEach((row,y)=>[...row].forEach((c,x)=>{if(c!=='.')for(let v=0;v<r;v++)for(let u=0;u<r;u++)dev.set((i0+x*r+u)+','+(j0+y*r+v),C[c])}));
    for(const [p,c] of dev){const [i,j]=p.split(',').map(Number);if(at.has(p))s(x0+i,at.get(p),c)}}
  poutline(g);const c=pcanvas(g);c.px=p0;c.py=foot+1;return spr[key]=c}
// (a band's flag planted on a pole at a camp (a lair, a siege camp), its foot at (x, y) in game px, waving on the clock: the map's
// flag camp-sized (structures.js drawFlag, CAMP_FLAG); in the 3D view a model stood there (world3d.js World3D.flag))
function drawPoleBanner(b,x,y,seed){drawFlag(b,x,y,seed,CAMP_FLAG)}
// (an animal's step on the map, ms a frame)
const D_STEP=150;
// the tile grid over the view: a line along every tile edge from (x0, y0) for w by h world pixels, drawn offset by (ox, oy),
// px thick (one screen pixel whatever the zoom)
function drawGrid(x0,y0,w,h,ox,oy,px){
  ctx.fillStyle='rgba(12,10,8,.3)';
  for(let x=Math.ceil(x0/TILE)*TILE;x<x0+w;x+=TILE)ctx.fillRect(x-ox,y0-oy,px,h);
  for(let y=Math.ceil(y0/TILE)*TILE;y<y0+h;y+=TILE)ctx.fillRect(x0-ox,y-oy,w,px);
}
// how dark it is (0 day … 1 night): dusk over the first tenth of the night, full dark, then dawn over its last tenth
// a picture redrawn once at the size it is shown, so the screen never scales it (true pixels); kept until the source changes
function atSize(c,w,h){if(c._at&&c._at.width===w&&c._at.height===h)return c._at;return c._at=mkc(w,h,g=>g.drawImage(c,0,0,w,h))}
function darkness(){return Clock.darkness()}// (clock.js)
const timeOfDay=()=>Clock.part();// (clock.js)
// which way a lord, band or beast faces: the way it is going; standing still, the way it last went (at first, toward you); in a
// fight, toward its foe (fights.js sets dir). Kept per mover between frames, not saved
const FACE=new WeakMap();
// lights in the dark (torches): {x, y, r} in screen pixels, queued while drawing and lit over the night
let LIGHTQ=[];
// the scene of buildings, camps and sites, before anyone is drawn over it, in game pixels on the camera's whole pixels (a pixel
// more each way, for the camera's fraction): drawn onto the screen, and what you remember of the land outside your sight
// (the scene's resolution: fine px a game px where the screen has them (WORLD_VIEW), and only as many as divide the screen's own
// (VS), so a fine px is always whole screen px and nothing is resampled; the scene canvas keeps its own, r)
const resAt=s=>{const v=Math.floor(s);for(let r=Math.min(WORLD_VIEW.fine,RENDER.fine,v);r>1;r--)if(v%r===0)return r;return 1},sceneRes=()=>resAt(VS);
// (how fine the map's chunks are painted: the scene's, or, before the map's zoom is on (the game loading), the scale the map will
// open at (core.js MAPZOOM.auto), so a chunk painted while it loads is not painted again once it opens)
const paintRes=()=>{const Z=typeof MAPZOOM!=='undefined'?MAPZOOM:null;return !Z||Z.map||!Z.auto?sceneRes():resAt(Z.auto)};
let MEM=null;const memCv=()=>{const r=sceneRes();return MEM&&MEM.r===r&&MEM.width===(VW+1)*r&&MEM.height===(VH+1)*r?MEM:(MEM=mkg((VW+1)*r,(VH+1)*r),MEM.r=r,MEM)};
/* a fight on the map fought over a still copy of its ground (the owner, 2026-11-26: "make it into a small battle map ... create a copy
   version of the area and battle in a separate map", tried first in place): while a fight is fought on the map (B.world), what stands
   (the painted ground, the land's tint and borders, the tracks, the estates, the buildings, camps and sites, their shadows: memCv) is
   drawn once and kept, with what it queued (the places' labels, the lights, the banners, the plaques, the depth's pictures), and drawn
   again only when the camera or the screen moves, more land becomes known (fog.js seenTick), or every every s (a fire's flame, a
   flag's wave, the tracks); kept only once the painted land in view is all in (WorldArt.ready); no leaping fish (drawEnv's layer 0)
   while it lasts. Its men, the fallen, everyone who moves, the fog, the night and the weather drawn every frame over it. on false:
   all of it every frame, as ever: off since a fight on the map keeps every feature (the owner, 2026-11-26: "Can you
   also include all feature in separated battle?": its fires, flags, water and fish live), and it saved little (its drawing 3.7 ms
   either way, measured) */
const FIGHT_SNAP={on:false,every:2};
const FightSnap={key:'',at:0,q:null,
  live(){return FIGHT_SNAP.on&&!!B?.world},
  keyOf(cam,low){return cam.x+'|'+cam.y+'|'+low.width+'|'+low.height+'|'+low.r+'|'+VS+'|'+VW+'|'+VH+'|'+seenTick},
  fresh(key,now){return this.live()&&!!this.q&&this.key===key&&now-this.at<FIGHT_SNAP.every*1000},
  keep(key,now,q){if(!this.live()||!WorldArt.ready())return this.clear();this.key=key;this.at=now;this.q=q},
  clear(){this.key='';this.q=null}};
let OVR=null;const overCv=()=>OVR&&OVR.width===VW+1&&OVR.height===VH+1?OVR:(OVR=mkg(VW+1,VH+1));
// the minimap's layers, bottom first, by what each thing is (mapKind): the holdings, then the sites, the beasts, the parties and
// the caravans and the encounters on the road over them; a kind not here is not dotted
const MAP_LAYER={town:0,site:1,monster:2,lord:3,band:3,patrol:3,cparty:3,caravan:4,road:4};
/* the minimap's dots, layer by layer (MAP_LAYER), each layer in worldObjects' order: fn(o, its mapDot) for each with one. The
   holdings, sites and the encounters on the road from their lists; the beasts, parties and caravans dot only in your sight, so
   they come from the chunk grid round you (worldobject.js lodGrid, with its lag), never from every mover on the map, sorted */
const MAP_NEAR=[];
function mapDots(V,fn){const T=LOD_TAG,G=lodGrid(),L=MAP_NEAR,r=V+WORLD_LOD.lag,each=o=>{if(!(o.mapKind in MAP_LAYER))return;const d=o.mapDot(V);if(d)fn(o,d)};
  for(const t of TOWNS)each(t);for(const s of W.sites)each(s);
  L.length=0;G.box(P.x-r,P.y-r,P.x+r,P.y+r,L);
  for(const o of L)if(G.tag.get(o)===T.monster)each(o);
  for(const o of L)if(G.tag.get(o)<=T.cparty&&!o.dead)each(o);
  for(const o of L)if(G.tag.get(o)===T.caravan)each(o);
  for(const o of roadList())each(o)}
// the field minimap's marks (battle/camera.js drawMiniField): the view's box, the zoom's figure (the square minimaps' forged frame is gone,
// the owner 2026-12-13: "Please remove square mini map completely")
const MAP_FRAME={view:'#e7d7b3',muted:'#b5a88e'};
// The round minimap's box at the top right, in game pixels; its picture (ui/campaignhud.js lays the round button over it) and its
// full-map tap share this rectangle. s: pixels a tile, the same screen size at every map zoom (zk, core.js MAPZOOM).
// (on a real screen: kept clear of the screen's edge and a phone's notch as the HUD is (--edge and the safe insets, CSS px), and no
// narrower than the panel under it (underway.js UW_MIN), so on a phone their edges meet (the owner, 2026-11-08: "the top right on
// mobile is not well aligned"); the fallback fixed view as before)
function worldMiniRect(){const zk=MAPZOOM.k();let s=112*zk/MW,mx=Math.round(6*zk),my=mx;
  if(!FIXED_VIEW&&typeof safeInsets==='function'){const g=dprOf()/VS,I=frameInsets(),e=hudEdge();mx=Math.max(mx,Math.ceil((e+I.r)*g)+UW_FRAME);my=Math.max(my,Math.ceil((e+I.t)*g)+UW_FRAME);s=Math.max(s,(uwMin()*g-2*UW_FRAME)/MW)}// (its frame, UW_FRAME, outside its map)
  const w=Math.round(MW*s),h=Math.round(MH*s);return{x:VW-w-mx,y:my,w,h,s}}
/* the minimap a piece of the full map, zoomed in (the owner, 2026-11-08: "the map show on the worldmap should be a zoomed in version
   of new map"): the parchment of ui/map.js (fullMapPic: the ink wash, realms, coasts, the bare paper where you never were, its
   grain) cut round you, wherever the camera looks and to the map's very edge, bare paper past it (the owner, 2026-12-30: "Minimap should always
   center at player"; was round the screen's middle and held inside the map), tiles across (at least, else over x what the screen shows, never more than the map), the
   holdings and places as shared glyphs (icon times the full map's sizes, with a minimum landmark size, the
   owner 2026-11-17 "The mini map icon seems too big", was .42; the marks by the minimap's width, 112 px one), the screen's own view inked on it (view), you as on
   the full map. Its picture: a box x as wide round the view, made again when the view leaves it, the realms change (landVer) or,
   at most each refresh ms, what you have seen in it does. Its face drawn afresh at most each world ms on the map (battle ms in a fight),
   the last one put up between (the owner, 2026-11-16: "The game performance lags on mobile"). One minimap, the round one, on every screen (the owner, 2026-12-13: "Please remove square mini map completely"): the square
   one (the whole map in a forged frame, drawn on the map) is gone; with no round one up (a window open) none is drawn */
const MINIMAP={opacity:.4,inkOpacity:.82,tiles:96,over:3,box:2,refresh:1000,battle:100,world:100,icon:.26,iconMin:3,landmarkIcon:5.5,eventIcon:6,bossIcon:8,view:'rgba(59,38,18,.55)',you:'#a3241a',ring:'#f3e2b8',ink:'#3b1a0e',edge:'rgba(70,44,18,.5)'};
function miniMapGlyph(g,kind,col,x,y,w){
  const c=wuiArrow(kind,col),h=w*c.height/c.width;
  g.save();g.imageSmoothingEnabled=true;g.drawImage(c,x-w/2,y-h/2,w,h);g.restore();
}
// (where you are: in a fight on the map your hero, fallen or not; else your army's middle)
const miniMiddle=()=>{const h=B?.world&&B.hero;return h?B.world.world(h):P};
// what the minimap shows (its rectangle, worldMiniRect, and s its px a tile; ox, oy its top left tile, tw x th tiles of it: past the
// map's edge too), round you (at: a world point)
function worldMiniView(at=miniMiddle()){const r=worldMiniRect();
  const M=MINIMAP,tw=Math.min(MW,Math.max(M.tiles,VW/TILE*M.over)),s=r.w/tw,th=Math.min(MH,r.h/s),R=v=>Math.round(v*s)/s;
  return{...r,s,tw,th,ox:R(at.x/TILE-tw/2),oy:R(at.y/TILE-th/2)}}
// (its picture: v's box, kept while v stays in it)
let MINI_PIC=null;
function miniPic(v){const M=MINIMAP,c=MINI_PIC,S=seenArr(),now=performance.now(),bw=Math.min(MW,Math.ceil(v.tw*M.box)),bh=Math.min(MH,Math.ceil(v.th*M.box));landFresh();
  const seenIn=b=>{let n=0;for(let y=b.y;y<b.y+b.h;y++){const o=y*MW;for(let x=b.x;x<b.x+b.w;x++)n+=S[o+x]}return n};
  // (kept while what the view shows of the map stays in its box, or while the box made now would be its own)
  const b={x:clamp(Math.floor(v.ox+v.tw/2-bw/2),0,MW-bw),y:clamp(Math.floor(v.oy+v.th/2-bh/2),0,MH-bh),w:bw,h:bh};
  if(c&&c.m===WM&&c.S===S&&c.ver===landVer&&c.w===bw&&c.h===bh&&(Math.max(0,v.ox)>=c.x&&Math.max(0,v.oy)>=c.y&&Math.min(MW,v.ox+v.tw)<=c.x+bw&&Math.min(MH,v.oy+v.th)<=c.y+bh||c.x===b.x&&c.y===b.y)){if(now-c.t<M.refresh)return c;c.t=now;const n=seenIn(c);if(n===c.n)return c}
  return MINI_PIC={...b,m:WM,S,ver:landVer,t:now,n:seenIn(b),cv:fullMapPic(WM,1,S,LAND,TOWNS,b)}}
// (its paper's darkened edge at w x h, kept by its size)
let MINI_EDGE=null;
function miniEdge(w,h){if(MINI_EDGE&&MINI_EDGE.width===w&&MINI_EDGE.height===h)return MINI_EDGE;
  return MINI_EDGE=mkc(w,h,g=>{const e=Math.max(3,Math.round(Math.min(w,h)*.12));for(const [x0,y0,x1,y1,x,y,W,H] of [[0,0,0,e,0,0,w,e],[0,h,0,h-e,0,h-e,w,e],[0,0,e,0,0,0,e,h],[w,0,w-e,0,w-e,0,e,h]]){const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,MINIMAP.edge);gr.addColorStop(1,'rgba(70,44,18,0)');g.fillStyle=gr;g.fillRect(x,y,W,H)}})}
// (the HUD's edge, CSS px: style.css --edge, read once a size)
let HUD_EDGE=null;const hudEdge=()=>HUD_EDGE??(HUD_EDGE=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--edge'))||8);
addEventListener('resize',()=>{HUD_EDGE=null});
const faceDir=o=>{let f=FACE.get(o);if(!f)FACE.set(o,f={x:o.x,d:o.x>P.x?-1:1});if(Math.abs(o.x-f.x)>.05){f.d=o.x>f.x?1:-1;f.x=o.x}return o.fight&&o.dir?o.dir:f.d};
/* the map's camera following your army (the owner, 2026-11-02: on a short walk "the camera will snap"): not locked on its point,
   which starts and stops with your men, but eased after it: within dead px of the screen's middle it stands still (a few steps
   move no map), past that it glides on over ease s (real time) to keep it so near; a leap of more than snap px (a gate, a load, a
   battle's end) is gone to at once. on false, or the tests' fixed view (FIXED_VIEW) unless a test asks (force): locked, as before.
   Drawn only: the camera is the frame's, never the world's */
const CAM_FOLLOW={on:true,force:false,dead:6,ease:.25,snap:120,x:NaN,y:NaN,t:0,out:{x:0,y:0}};
function camFollow(px,py){const F=CAM_FOLLOW,o=F.out,now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-F.t));F.t=now;
  if(!F.on||FIXED_VIEW&&!F.force||!(Math.abs(F.x-px)<F.snap&&Math.abs(F.y-py)<F.snap)){F.x=px;F.y=py}
  else{const dx=px-F.x,dy=py-F.y,d=Math.hypot(dx,dy);if(d>F.dead){const k=1-Math.exp(-dt/F.ease),m=(d-F.dead)*k;F.x+=dx/d*m;F.y+=dy/d*m}}
  o.x=F.x;o.y=F.y;return o}
// (a stage of the frame that fails is left out and the rest drawn, the canvas's state put back: its error told once, main.js loopError;
//  the owner, 2026-11-15: one throw had cut a phone's frames short after the map, its fog, people, rain and night gone)
function drawSafe(f,...a){const c=ctx;c.save();try{f(...a)}catch(e){loopError(e)}finally{c.restore()}}
// (your siege camp: a camp's model (structures.js campSprite: seed, then one of looks by the holding), dx left and dy down of you)
const SIEGE_CAMP={seed:77,looks:6,dx:24,dy:2};
// (the order the movers are drawn in: what lies on the ground first (lay: 0 blood, 1 the fallen: carcasses.js BodyRot.ents, a fight's
//  fallen below), then everyone standing, each by its feet (the owner, 2026-11-26: "Carcass or dead body is draw over unit"))
const byLay=(a,b)=>(a.lay??2)-(b.lay??2)||a.y-b.y;
/* ---------- the map's frame, layer by layer (the owner, 2026-11-28: "Can you make the drawing layer more streamlined and more
   structured?", "Define each layer carefully so it easier to maintain and develop further"; doc/DRAW_LAYERS.md: each layer's
   definition in full, and where a new thing goes) ----------
   WORLD_LAYERS is the order, bottom to top: a layer a row {name: its WorldFrame method, below, with its definition; pass; when: drawn
   only while it holds, of the frame F}. drawWorld is one WorldFrame drawn: every layer in this order, each on its own (a layer that
   throws is left out, its error told once, the canvas's state put back and the rest drawn: drawSafe). The passes:
     scene   into the kept scene (memCv: the land and all that stands, in game px on the camera's whole pixels, at the scene's fine
             px). The fog puts this picture back wherever you no longer see, so what is drawn here is remembered: nothing that moves.
             In a fight on the map it is kept from a frame before while it holds (FightSnap: F.snap), only its list made afresh.
     movers  onto the screen, over the scene, shifted by the camera's fraction (as every pass after): everyone who moves, in your
             sight only (the veil covers the rest).
     sky     what drifts over the land and what hides it. After it, nothing of the world shows outside your sight.
     light   the dark and what lights it; what you are placing.
     over    the interface on the map, in the screen's own px: never dimmed, never fogged.
     mini    the minimap, on the screen itself. */
const WORLD_LAYERS=[
  {name:'ground',pass:'scene',when:F=>!F.snap},{name:'flat',pass:'scene',when:F=>!F.snap},{name:'nature',pass:'scene'},{name:'everyone',pass:'scene'},{name:'standing',pass:'scene'},
  {name:'splashes',pass:'movers'},{name:'figures',pass:'movers'},{name:'flyers',pass:'movers'},{name:'squares',pass:'movers',when:()=>!B?.world},
  {name:'weather',pass:'sky'},{name:'veil',pass:'sky'},
  {name:'grid',pass:'light',when:()=>GRID.on||!!G.place},{name:'night',pass:'light'},
  {name:'ways',pass:'over'},{name:'labels',pass:'over'},{name:'marks',pass:'over'},
  {name:'minimap',pass:'mini',when:()=>!B?.world}];
/* an entry of the frame's list (F.ents; what each thing on the map pushes from its draw(ents, cam, V): layer everyone), its fields:
   one place for them all, so a new kind of thing says the same things the same way (tests/worldlayers.js: no entry carries another) */
const WORLD_ENT={
  y:'its feet on the map, px: where it stands, the order it is drawn in (lower on the screen, later) and what covers it',
  x:'its place across, px (none: drawn with no lift and no bridge, and left out of a fight drawn as its ring alone)',
  f:'its drawing, at the camera it was made with (ctx: the layer\'s canvas; labels by txt, lights, banners and plaques into their queues)',
  st:'it stands (a building, a tree, a tent, a site): drawn into the kept scene by layer standing, remembered under the fog; else it moves: layer figures',
  sh:'[picture, x, y]: its shadow, all laid in one pass under everything that stands',
  fl:'fl(lift): its drawing at its ground\'s lift with no context saved round it (a prop: thousands a frame)',
  r:'the scene\'s fine px its kept entry was made at (a prop\'s: made again when that changes)',
  lx:'the point whose ground lifts it, across, where that is not its feet',
  ly:'the point whose ground lifts it, down (a flyer\'s shadow point, a site\'s base)',
  lay:'it lies on the ground, under everyone standing: 0 blood, 1 the fallen',
  top:'it flies: drawn after every figure, covered by nothing',
  own:'yours: what covers it fades and it shows through as a ghost',
  nf:'it fades nothing that covers it (ambient life, the fallen)',
  loot:'something to take: its outline shown where it is hidden',
  lot:'a holding\'s building (with town, its holding): the 3D view lays its model in its place (gfx/world3d.js)',
  wp:'a piece of a holding\'s walls (world/townwalls.js art): the 3D view lays its model in its place (gfx/world3d.js Walls3D)',
  id:'who it is (the thing itself): for a test or a pick to find its entry'};
class WorldFrame{
  // (at: a window of the map whose scene alone is made, its corner in game px (gfx/farview.js FarChunk): nothing of the frame's own done)
  constructor(at){
    // (the camera to 1/VS px: G.cam, set by the map's camera (world/worldcamera.js); cam its whole pixels, the rest (fx, fy) the shift of everything drawn on the screen)
    if(!at){reveal();FIGURES.frame()}const V=vis();if(!at&&!B?.world)MapCam.place();const C=at||G.cam;
    const cam={x:Math.floor(C.x),y:Math.floor(C.y)},fx=C.x-cam.x,fy=C.y-cam.y,scr=ctx,low=memCv(),hi=VS>1,ents=[];let nPlace=0;
    // (in a fight on the map: what stands kept from a frame before while it still holds, FightSnap)
    const now=performance.now(),sk=FightSnap.keyOf(cam,low),snap=FightSnap.fresh(sk,now),fight=FightSnap.live();
    Object.assign(this,{V,cam,fx,fy,scr,low,hi,ents,nPlace,now,sk,snap,fight})
  }
  // (a pass's layers in the table's order, each while it holds and on its own: drawSafe)
  pass(k){for(const l of WORLD_LAYERS)if(l.pass===k&&(!l.when||l.when(this)))drawSafe(()=>this[l.name]())}
  draw(){const {low,fx,fy}=this;this.scene();
    // onto the screen, shifted by the camera's fraction, as is everything over it up to the minimap
    ctx.drawImage(low,-fx,-fy,low.width/low.r,low.height/low.r);ctx.save();ctx.translate(-fx,-fy);
    this.pass('movers');this.pass('sky');this.pass('light');this.pass('over');
    ctx.restore();this.pass('mini')
  }
  // (the scene: all that the pass scene draws, into the frame's kept canvas (memCv) in game px)
  scene(){const {cam,low,scr,hi,snap}=this;
    // what stands, into the scene in game pixels (memCv: its extra pixel each way counted in VW, VH while it is drawn)
    ctx=low.getContext('2d', { willReadFrequently: true });ctx.setTransform(1,0,0,1,0,0);if(!snap)ctx.clearRect(0,0,low.width,low.height);if(low.r>1){ctx.setTransform(low.r,0,0,low.r,0,0);ctx.imageSmoothingEnabled=false}if(hi){VW++;VH++}// (its transform reset each frame: nothing drawn into it can leave a shift that piles up)
    WorldFlags.begin(cam);EnemyDifficulty.anchors.clear();IndividualHealth.anchors.clear();
    try{
    viewSeen(cam);// (what of the view you see, remember or never saw: fog.js VIEW_SEEN)
    this.pass('scene');
    this.nPlace=TXTQ.length}finally{WorldFlags.collect=false;ctx=scr;if(hi){VW--;VH--}}
  }
  // ---- scene
  /* ground. The painted land: the chunks in view (worldart.js WorldArt.draw: the land, its water, roads and all that is painted once and
     kept), then the ground's own life under everything (drawEnv 0: the water's glints, fish; none in a fight). A thing that never
     changes belongs in the chunk's painting (worldart.js, worldterrain.js), not here a frame at a time. */
  ground(){const {cam,V,fight}=this;WorldArt.draw(ctx,cam);if(!fight&&MapCam.shows('life'))drawEnv(cam,V,0)}
  /* flat. What lies on the ground with no height, so nothing can stand behind it: the holdings' land (territory.js drawLand tint), the
     tracks of who passed (gfx/tracks.js), the estates' fields, yards and paths (structures.js drawEstates). Drawn in this order, never
     sorted. Anything with a height goes on the list instead (everyone, st). */
  flat(){const {cam,V}=this;drawLand(cam,'tint');if(MapCam.shows('tracks'))drawTracks(cam);drawEstates(cam,V)}
  /* nature. The finer land's living part (worldterrain.js terrainEnts): the grass, flat and in the wind, laid at once from one buffer
     (it stands behind nothing); the trees, rocks, bushes and logs of the chunks in view put on the list as standing entries (propEnt),
     to be drawn by their feet among the buildings. */
  nature(){terrainEnts(this.ents,this.cam)}
  /* everyone. Nothing drawn: each thing on the map says how it is drawn, onto the frame's list (F.ents; an entry's fields: WORLD_ENT),
     from its own draw(ents, cam, V) (WorldObject draw), in the order below (two as deep keep it). A new kind of thing is one more
     line here and its own draw: it never draws at once, or it would lie under the buildings and over the fog. */
  everyone(harbor,outposts){const {ents,cam,V}=this;
    // each thing on the map draws itself onto the frame's list (WorldObject draw), in the order they always went (two as deep stay
    // in it): the sites, the parties, the beasts, the herds, you, then the workers, caravans, ships, refugees, the encounters on
    // the road (road.js) and fights
    for(const s of W.sites)s.draw(ents,cam,V,outposts);SiteLife.draw(ents,cam,V);
    Remains.drawAll(ents,cam,V);// (the remains of a hero who fell, the graves, your family's plot, the lords' crypts: world/death.js, world/lineage.js)
    Carcass.drawAll(ents,cam,V);// (the fallen of a fight on the map: world/carcasses.js)
    // the holdings (and their estates) are drawn as their placed buildings (lotEnts, called with the estates below)
    drawParties(ents,cam,V);// lords, bands, patrols and your companions' parties (each party draws itself: parties.js)
    for(const m of W.monsters)asMonster(m).draw(ents,cam,V);
    drawHerds(ents,cam,V);// (a pasture's herd: one animal on each worked field tile; the rest as herds: critters.js)
    // (your siege camp, raid and camp: not while a battle is fought on the map round you (B.world): its men stand there instead)
    if(P.raid&&!B?.world)ents.push({x:P.x,y:P.y-1,f:()=>{subT(P);txt('Raiding '+Math.round(P.raid.t/RAID_TIME*100)+'%',Math.round(P.x-cam.x),Math.round(P.y-20-cam.y),'#ff9a90','center')}});
    // (the siege camp: one of SIEGE_CAMP.looks by the holding besieged, of the ground's climate, at the lab's scale (gfx/campart.js
    // CampArt.put: its model a fine px a px, at its own size) on its trampled yard, its fire lit and your banner planted)
    // (in the 3D view its fire and your banner entries of their own, each on its own foot: on the camp's card they stood as high over
    // the hero's ground as their feet are north of him, and left their places as the view turned)
    if(P.siege&&!B?.world){const W3=typeof World3D!=='undefined'&&World3D.live(),S=SIEGE_CAMP,t=townBy(P.siege.town),pic=()=>campSprite(S.seed+((t&&t.seed)|0)%S.looks,'camp',climAt(P.x,P.y));
     if(W3){const s=pic(),x0=P.x-S.dx-s.ax,y0=P.y+S.dy-s.ay;
      World3D.siege.camp(P.siege,t,x0+s.width/2,y0+s.height-10);
      for(const [m,draw] of [[s.fire,(X,Y)=>drawFire(X,Y,(t&&t.seed)|0)],[s.flag,(X,Y)=>drawPoleBanner(P.banner(),X,Y,0)]])if(m){
        const q=m===s.fire&&World3D.stood.spot(s,...m),fx=x0+(q?q[0]:m[0]),fy=y0+(q?q[2]:m[1]);
        ents.push({x:fx,y:fy,lx:P.x,ly:P.y-1,f:()=>{
          if(m===s.fire&&World3D.now)World3D.fires.camp(fx,World3D.now.up+(q?q[1]+.2:1.2),fy,(t&&t.seed)|0);
          else draw(Math.round(fx-cam.x),Math.round(fy-cam.y))}})}}
     ents.push({x:P.x,y:P.y-1,st:true,f:()=>{subT(P);const s=pic(),X=Math.round(P.x-S.dx-s.ax-cam.x),Y=Math.round(P.y+S.dy-s.ay-cam.y),f=CampArt.fine(s);
      if(!(typeof World3D!=='undefined'&&World3D.yard(f.gr||s.gr,X,Y,s.width,s.height)))ctx.drawImage(f.gr||s.gr,X,Y,s.width,s.height);CampArt.put(s,X,Y);if(!W3){drawFire(X+s.fire[0],Y+s.fire[1],(t&&t.seed)|0);drawPoleBanner(P.banner(),X+s.flag[0],Y+s.flag[1],0)}txt('Siege day '+P.siege.days,Math.round(P.x-cam.x),Math.round(P.y-18-cam.y),'#e8b94a','center')}})}
    if(P.camp&&!B?.world){if(WORLD_BATTLE.on)marchCircle(ents,P,cam);bandCampEnts(ents,cam);}
    if(P.stay&&P.stay.camp&&!B?.world)stayCampEnts(ents,cam);
    CampWake.draw(ents,cam);// (the camp a battle caught you in, on the field while it lasts: world/campsite.js)// (your army camped by the gate while you stay: world/stay.js STAY_CAMP)// (your camp's tents, fire and banner in your place, by their feet among the trees as everyone is: world/supply.js)
    // (you, not while you camp: on foot, a step each WALK.foot px you walk; mounted, your horse on the same feet, a step each WALK.ride px; your host behind, as a lord's: drawParties)
    // (marching: you are one of your army, in your own place in it: march.js)
    // (pitching camp: your men stand by while the tents go up, world/campsite.js)
    // (held in one place, or lying where you fell: you alone there, your guard by you: world/captive.js)
    if(heroStill()){if(!B?.world)Captive.ents(ents,cam)}
    else if(!P.stay&&(!P.camp||WORLD_BATTLE.on&&CampSite.pitching('you',partySize()))&&(!B?.world||B.world.bout)){if(WORLD_BATTLE.on){marchDraw(ents,P,cam)}
      else{ents.push({x:P.x,y:P.y,own:1,id:P,f:()=>{subT(P);const sx=Math.round(P.x-cam.x),sy=Math.round(P.y-cam.y),m=mountDef(),go=mapStepping(P,atGoal()),s=marchLeaderSprite(P,go?frameOf(P,m?WALK.ride:WALK.foot,WALK.n):0);
      ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(sx-(m?6:3),sy-1,m?12:6,2);drawHost(partySize(),'#3d74d6',sx-(m?P.dir*4:0),sy+2,P.dir,go?WALKED.get(P)||0:null,5,P.race);ctx.save();ctx.translate(sx,sy-10);ctx.scale(P.dir,1);ctx.drawImage(s,-(s.width>>1),13-s.height);ctx.restore()}})} }
    GateFile.draw(ents,cam);GateFile.camps(ents,cam,V);// (armies filing in at a gate, camps by a gate with no room: world/gatefile.js)
    if(MapCam.shows('folk')){drawFolk(ents,cam,V);drawTownFolk(ents,cam,V);GiverFigure.draw(ents,cam,V)}Hunters.drawAll(ents,cam,V);drawCaravans(ents,cam,V);drawShips(ents,cam,V,harbor);drawRefugees(ents,cam,V);drawRoad(ents,cam,V);drawFights(ents,cam,V);
    if(MapCam.shows('life'))ambientWorld(ents,cam,V);// (the birds, critters and butterflies on the ground, with everyone; the rest stepped: ambient.js)
    if(MapCam.shows('watch'))GuardRun.ents(ents,cam);// (guards who got away: world/guardrun.js)
    PetFlock.world(ents,cam);// (your pets come down round you: gfx/pets.js)
  }
  /* standing. The frame's queues begun (TXTQ labels, LIGHTQ lights, BANNERQ tags, PLAQUEQ bars, WDEPTH.pics: filled by entries as they
     draw, read by night, labels and figures); the estates' buildings and the pens' animals onto the list (structures.js estateEnts); then
     all that stands (st): the shadows in one pass, each entry by its feet (y), up by its ground's lift (worldterrain.js liftDraw),
     giving its picture to the depth (depth.js depthPic) so a figure behind it is covered; the borders over them (drawLand line). In a
     kept fight frame nothing is drawn: the queues as they were kept. */
  standing(){const {ents,cam,V,scr,snap,fight,sk,now}=this;
    // (the frame's queues begun: labels, lights, banners, plaques, the depth's pictures; the estates' buildings and all that stands)
    TXTQ=[];TXTQ.ctx=scr;TXTQ.lo=ctx;LIGHTQ=[];BANNERQ=[];PLAQUEQ=[];WDEPTH.pics.length=0;const bents=[];PEN_ENTS.length=0;estateEnts(bents,cam,V);for(const e of PEN_ENTS)ents.push(e);PEN_ENTS.length=0;for(const e of ents.filter(e=>e.st))bents.push(e);
    if(snap){const q=FightSnap.q;TXTQ.push(...q.txt);LIGHTQ.push(...q.light);BANNERQ.push(...q.banner);PLAQUEQ.push(...q.plaque);WDEPTH.pics.push(...q.pics)}
    else{drawShadows(bents);bents.sort((a,b)=>a.y-b.y).forEach(e=>liftDraw(e));// (each up by its ground's lift: worldterrain.js liftDraw)// (their shadows first, in one pass: structures.js)
      drawLand(cam,'line');// (the borders over all that stands and the water's glints, under everyone who moves: territory.js)
      if(fight)FightSnap.keep(sk,now,{txt:TXTQ.slice(),light:LIGHTQ.slice(),banner:BANNERQ.slice(),plaque:PLAQUEQ.slice(),pics:WDEPTH.pics.slice()});else FightSnap.clear()}
  }
  // ---- movers
  /* splashes. Flat on the ground under everyone who moves: ripples, the flyers' shadows (ambient.js ambientFlat), the rings round what
     you chase and what the pointer is on (worldui.js wuiFeet). */
  splashes(){if(MapCam.shows('life'))ambientFlat(this.cam);wuiFeet(this.cam)}
  /* figures. Everyone who moves: the list's entries that do not stand (in a fight drawn as its ring alone, those inside it), what lies
     first (lay), then each by its feet; each drawn (drawMover: on a bridge's deck, up by its ground's lift), then what stands in front
     of it put back over it (depth.js worldOverdraw: a tree before a man covers him, fading over yours); those in flight (top) last. */
  figures(){const {ents,cam}=this;
    // fog of war: keep the scene of structures, draw everyone, then put the remembered scene back over all but your sight, so
    // nothing that moves shows outside it; labels likewise (a place's, where you know the land; anyone's, only in your sight)
    drawSafe(worldOverdraw,ents.filter(e=>!e.st).sort(byLay),cam);
    drawSafe(fogFigures,this.low,cam,this.V);// (each seen at your sight's rim kept whole under the fog: fog.js)
  }
  /* flyers. What is in the air over everyone: the birds (ambient.js ambientAir), a blessing's motes (blessing.js). */
  flyers(){const {cam}=this;
    if(MapCam.shows('life')){drawSafe(ambientAir,cam);drawSafe(()=>Leaves.frame(cam))}drawSafe(()=>Gusts.frame(cam));drawSafe(()=>BlessFx.draw(cam));// (the splashes and the flyers' shadows under everyone, the flyers over them: ambient.js)
  }
  /* squares. What rides on the figures: your men's health squares (ui/individualhealth.js), the map's flags (worldflags). Not in a fight
     on the map: the battle draws its own. */
  squares(){const {cam}=this;
    drawSafe(()=>IndividualHealth.world(cam));drawSafe(()=>WorldFlags.draw(cam))
  }
  // ---- sky
  /* weather. What drifts low over the land: the clouds' shadows, smoke, snow, fireflies (drawEnv 1), at the scene's fine px. Before the
     veil, so only where you see. */
  weather(){const {cam,V}=this;
    // (at the screen's finer scale the remembered scene, the clouds and weather and the fog are laid in game pixels, as ever, into
    // one more picture the scene's size (overCv), drawn up in one step: three full screens' work made one)
    // (the clouds' shadows, smoke, snow and fireflies at the scene's fine px, before the fog: so only where you see (the owner,
    //  2026-11-16: "draw them before the fog layer"))
    drawSafe(drawEnv,cam,V,1);
  }
  /* veil. What hides the land you do not see, in this order: the remembered scene put back over all but your sight (fog.js fogMem: so
     no mover shows outside it), the sky (WeatherArt, at the screen's own px; not in a fight on the map), the climate's air (frost's
     flakes, the swamp's mist), the fog and the dark of land never seen (drawWorldFog). At a finer screen all but the sky go into one
     picture the scene's size (overCv), laid once. */
  veil(){const {cam,V,low,scr,hi}=this;
    const ov=hi?overCv():null;if(ov){ctx=ov.getContext('2d', { willReadFrequently: true });ctx.clearRect(0,0,ov.width,ov.height)}
    try{
    drawSafe(fogMem,low,cam,V);
    // The geographic sky in native screen pixels (not the low-resolution overlay); in world combat, drawn over actors instead. Seen
    // where you see, dim where you remember, none on land you have never seen (the owner, 2026-11-08)
    if(!B?.world){const target=ctx;try{ctx=scr;drawSafe(()=>WeatherArt.drawMap())}finally{ctx=target}}
    drawSafe(climateAir,cam);// (the frost's flakes, the swamp's mist: worldterrain.js)
    // fog and night: the land you remember, outside your sight, lies dim; land you have never seen is dark (fog.js)
    if(!CHEAT.noFog)drawSafe(drawWorldFog,cam,V);// (the console's fog off: ui/developer.js)
    }finally{ctx=scr}if(ov)ctx.drawImage(ov,0,0);
  }
  // ---- light
  /* grid. What you are placing, over the fog so it shows on land you do not see: the tile grid, the building being placed. */
  grid(){const {cam}=this;
    // the tile grid and a building being placed lie over the fog
    drawGrid(cam.x,cam.y,VW+1,VH+1,cam.x,cam.y,1);
    if(G.place)drawPlace(cam);
  }
  /* night. The dark over everything drawn so far, lit where the lights reach (nightlights.js NightMap: LIGHTQ, queued by the entries
     that burn as they drew), then their light itself: every fire's halo, the windows (fire.js fireLights), the fireflies (ambient.js
     ambientGlow). A new light is a push into LIGHTQ from its entry's f. */
  night(){const {cam}=this;
    const a=darkness();
    // (real: the 3D view's veil under the day's own light (view3d.js skyAt, the lamps): no dark laid over it, the glows alone)
    if(a>0&&this.real);else if(a>0&&NightMap.on())NightMap.draw(cam,a);// (the light map, the lights' true colours in the dark: nightlights.js)
    else if(a>0){const N=NIGHT_SKY,v=N.veil;ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=a*N.deep;ctx.fillStyle=N.tint;ctx.fillRect(0,0,VW+1,VH+1);ctx.restore();
      ctx.fillStyle='rgba('+v[0]+','+v[1]+','+v[2]+','+(a*v[3]).toFixed(3)+')';ctx.fillRect(0,0,VW+1,VH+1)}// (NIGHT_SKY, data/weather.js)
    // torchlight: a warm glow over the dark, pulsing unevenly, its pool on the ground; light only, each fire draws its own flame
    // (fire.js fireLights). FLAMES off: as it was, a round glow and a small flame of its own, flickering
    if(FLAMES.on)fireLights(cam,a);
    else{const now=performance.now();for(const L of LIGHTQ){if(!inSight(L.x+cam.x,L.y+cam.y))continue;const r=L.r*(1+.06*Math.sin(now/90+L.x)),g=ctx.createRadialGradient(L.x,L.y,1,L.x,L.y,r);g.addColorStop(0,'rgba(255,190,90,'+(.12+.28*a).toFixed(3)+')');g.addColorStop(1,'rgba(255,150,60,0)');
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(L.x-r,L.y-r,2*r,2*r);ctx.restore();const f=Math.floor(now/120+L.x)%2;rect(ctx,'#e8803a',L.x-1+f,L.y-2,2,2);rect(ctx,'#ffe090',L.x,L.y-1-f,1,1)}}
    ambientGlow(cam);// (the fireflies' light: ambient.js)
  }
  // ---- over
  /* ways. Your travel on the map: the way you walk, your goal's ring, a click's ripple, the ring round what you chase (worldui.js
     wuiUnder); how you travel (concealment, pace, who has seen you). Under every label. */
  ways(){const {cam}=this;
    wuiUnder(cam);// (the way you walk, your goal's ring, a click's ripple, the ring round what you chase: worldui.js)
    drawTravelConcealment(cam);
    drawTravelPace(cam);
    drawTravelDetection(cam);
    FightGauge.draw(cam);// (how near a fight is: ui/fightgauge.js)
  }
  /* labels. Every name and number, sharp at the screen's own px: the parties' tags (BANNERQ), the holdings' bars (PLAQUEQ), the icons of
     the camps', holdings' and hideouts' places, then the queued texts (TXTQ: txt called while an entry drew; the first nPlace are
     places', shown where you know the land, the rest movers', only in your sight). */
  labels(){const {cam,nPlace}=this;
    drawBanners(cam);// (the parties' labels and the packs' markers, over all, their counts queued with the rest)
    // Queued names and counts use native-resolution text; their world anchors and visibility stay the same.
    drawPlaques(cam);// (the holdings' bars, over all: structures.js)
    drawSafe(()=>CampSpots.draw(cam));// (the camps' services near you, their icons: world/encampments.js)
    drawSafe(()=>HoldSpots.draw(cam));
    drawSafe(()=>LairSpots.draw(cam));// (a hideout's services while you may deal there: world/lairdeal.js)// (the holdings' places near you, over their buildings: world/holdspots.js)
    // (in the 3D view each over the foot of the entry that wrote it: world3d.js figures, sprites3d.js layAt)
    const q=TXTQ;TXTQ=null;q.forEach((a,i)=>{const wx=a[1]+cam.x,wy=a[2]+cam.y;if(i<nPlace?seenAt(wx,wy+6):inSight(wx,wy+8)){if(a.foot)layAt(a.foot[0],a.foot[1],()=>mapTxt(...a));else mapTxt(...a)}});
  }
  /* marks. Over all: the quests' and rumours' marks, a foe's strength, the dark past a fight's ring, then the pointer: your goal's
     arrow, the arrow over what you chase, the brackets round what the pointer is on (worldui.js wuiOver). */
  marks(){const {cam}=this;
    drawQuestMarks(cam);drawRumourMarks(cam);// (the quests' marks, then the rumours' faint "?": news.js)
    drawSafe(()=>EnemyDifficulty.world(cam));
    drawSafe(()=>AlertMarks.draw(cam));// (a "!" over whoever just noticed you, over its stars)
    drawSafe(()=>Speech.draw(cam));// (what someone says over their head, your inspection's timer over you: ui/speech.js)
    drawSafe(()=>DialogueBox.mark(cam));// (the ring round whoever you talk with: ui/dialoguebox.js)
    wuiOver(cam);// (your goal's arrow, the arrow over what you chase, the brackets round what the pointer is on: worldui.js)
  }
  // ---- mini
  /* minimap. The land from the tile data and who is on it, on the screen itself (drawWorldMini). Not in a fight on the map. */
  minimap(){const {V}=this;
    // minimap (the land from the tile data, a pixel per k tiles: worldart.js WorldArt.mini, k = ceil(MW / 256); where it lies on the
    // screen: worldMiniRect)
    drawWorldMini(V);
  }
}
function drawWorld(){new WorldFrame().draw()}
// Canvas GUI pass: world battles call this after units, effects and world labels.
function drawWorldMini(V){if(window.campaignHud?.mini)drawMiniMap(V)}
// the minimap as a piece of the full map (MINIMAP): drawn on its own canvas at the screen's own pixels (MINI_FACE), then laid on the
// map whole (no picture resampled on the map: tests/mapzoom.js)
// (its face drawn afresh at most each MINIMAP.world ms (MINIMAP.battle in a fight on the map), the last one put up between: its dots
// for every fighter each frame cost a battle's frame 2 ms (the owner, 2026-11-15: "fix the battle performance"))
// (its picture, miniPic, asked only once the face is to be drawn afresh: asked before that, every frame paid for it, the land's
// version and what you have seen looked over, to put the last face up; the owner, 2026-12-19: "Can you make movement smooth and
// not look lagging?")
let MINI_FACE=null,MINI_AT=-1e9;
function drawMiniMap(V){const M=MINIMAP,zk=MAPZOOM.k(),v=worldMiniView(),{x:mx,y:my,w:mw,h:mh,s:MS}=v,u=mw/112,T=ctx.getTransform(),K=Math.abs(T.a)||1,fw=Math.max(1,Math.round(mw*K)),fh=Math.max(1,Math.round(mh*K));
  {const now=performance.now();if(MINI_FACE&&MINI_FACE.width===fw&&MINI_FACE.height===fh&&now-MINI_AT<(B?M.battle:M.world)){presentWorldMini(v,MINI_FACE);return}MINI_AT=now}
  if(!MINI_FACE||MINI_FACE.width!==fw||MINI_FACE.height!==fh)MINI_FACE=mkc(fw,fh,()=>{});const pic=miniPic(v),g=MINI_FACE.getContext('2d'),X=x=>mx+(x/TILE-v.ox)*MS,Y=y=>my+(y/TILE-v.oy)*MS,
    dot=(x,y,col,s)=>{s=Math.max(1,Math.round(s*zk));rect(g,col,Math.floor(X(x))-(s>>1),Math.floor(Y(y))-(s>>1),s,s)};
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,fw,fh);g.setTransform(fw/mw,0,0,fh/mh,-mx*fw/mw,-my*fh/mh);g.imageSmoothingEnabled=false;
  g.fillStyle=FULLMAP.paper;g.fillRect(mx,my,mw,mh);g.drawImage(pic.cv,mx+(pic.x-v.ox)*MS,my+(pic.y-v.oy)*MS,pic.w*MS,pic.h*MS);// (bare paper past the map's edge)
  // (the paper's grain, fixed to the land as it scrolls, and its darkened edge)
  const pat=g.createPattern(fmGrain(),'repeat');pat.setTransform(new DOMMatrix([zk,0,0,zk,mx-v.ox*MS,my-v.oy*MS]));g.fillStyle=pat;g.fillRect(mx,my,mw,mh);g.drawImage(miniEdge(mw,mh),mx,my);
  g.save();g.globalCompositeOperation='destination-in';g.globalAlpha=M.inkOpacity;// (the round minimap: paper, the world faint under it; ui/inkhud.js)
  g.fillStyle='#000';g.fillRect(mx,my,mw,mh);g.restore();
  // (the holdings' walls and fences you have seen: each ring's outline, world/townwalls.js)
  g.lineWidth=.6*u;for(const t of TOWNS){const r=TownWall.of(t);if(!r||!r.parts.some(q=>seenTile(q.x,q.y)))continue;g.strokeStyle=TownWall.mapCol(t);g.beginPath();TownWall.outline(r).forEach(([x,y],k)=>{const px=mx+(x+.5-v.ox)*MS,py=my+(y+.5-v.oy)*MS;if(k)g.lineTo(px,py);else g.moveTo(px,py)});g.closePath();g.stroke()}
  // (the screen's own view, inked; turned and as deep as the 3D camera has it, the ground under the screen's corners)
  if(!B?.world){g.strokeStyle=M.view;g.lineWidth=.6*u;
    if(typeof World3D==='undefined'||!World3D.turns())g.strokeRect(X(G.cam.x),Y(G.cam.y),VW/TILE*MS,VH/TILE*MS);
    else{const cx=G.cam.x+VW/2,cy=G.cam.y+VH/2;g.beginPath();for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const d=World3D.groundDelta(x*VW/2,y*VH/2);g.lineTo(X(cx+d.x),Y(cy+d.y))}g.closePath();g.stroke()}}
  // Landmarks use the full map's glyphs. Moving companies and ordinary beasts use dots.
  const P0=TILE*8,in_=o=>o.x>=(v.ox*TILE-P0)&&o.y>=(v.oy*TILE-P0)&&o.x<=(v.ox+v.tw)*TILE+P0&&o.y<=(v.oy+v.th)*TILE+P0;
  mapDots(V,(o,d)=>{if(B?.world?.hides(o)||!in_(o))return;
    const glyph=mapObjectGlyph(o);if(!glyph){dot(o.x,o.y,d[0],d[1]);return}
    const k=o.mapKind==='town'?(FULLMAP.kinds[o.kind]?o.kind:'village'):'site',boss=glyph==='boss';
    const size=boss?M.bossIcon:glyph==='encounter'?M.eventIcon:Math.max(M.landmarkIcon,FULLMAP.icon[k]*M.icon);
    g.globalAlpha=heardOnly(o)?FULLMAP.heard:1;miniMapGlyph(g,glyph,boss?MAP_BOSS_COL:d[0],X(o.x),Y(o.y),Math.max(M.iconMin,size*u));g.globalAlpha=1;
  });
  drawQuestDots(dot,(x,y,on)=>questMiniMark(g,X(x),Y(y),u,on,M.ink));// (the quests' goals, the tracked one the strongest: world/quests.js)
  for(const m of rumourMarks()){const a=rumourFade(m);if(a<=0||!in_(m))continue;g.globalAlpha=a;miniMapGlyph(g,m.i?'search':'rumor',m.i?INTEL.col:RUMOUR_COL,X(m.x),Y(m.y),M.eventIcon*u);g.globalAlpha=1}
  if(B?.world){const boss=B.boss?.u;for(const un of B.units)if(un!==boss&&un.hp>0&&seenBy(0,un)){const p=B.world.world(un);dot(p.x,p.y,un.hero?'#fff':sideCol(un,'ui'),un.hero?3:1)}
    if(boss&&boss.hp>0&&!boss.left&&seenBy(0,boss)){const p=B.world.world(boss);miniMapGlyph(g,'boss',MAP_BOSS_COL,X(p.x),Y(p.y),M.bossIcon*u)}}
  else{const r=2.4*u;g.beginPath();g.arc(X(P.x),Y(P.y),r,0,Math.PI*2);g.fillStyle=M.you;g.fill();g.lineWidth=u;g.strokeStyle=M.ring;g.stroke();g.beginPath();g.arc(X(P.x),Y(P.y),r+u,0,Math.PI*2);g.lineWidth=.6*u;g.strokeStyle=M.ink;g.stroke()}
  presentWorldMini(v,MINI_FACE)}
function presentWorldMini(v,face){window.campaignHud?.presentMini(face,v)}
// how long a unit holds its attack pose after it strikes
const ATK_ANIM=.36;
// the body's small life (drawUnit): a flinch for flinch s after a blow; standing (the owner, 2026-10-31: "idle animation for
// sprites", breathing and fidgets), every 1/idle s a glance back (look of it) and the weight shifted (shift of it) on foot, a
// horse tossing its head (toss of it: a px start forward), a beast swaying (sway px each swayT s); never the whole body lifted (the
// owner: a breathing bob made them look to float). From his id and the clock, drawn only: the map's marchers too (drawMarcher)
const BODY_LIFE={flinch:.16,idle:.11,look:.07,shift:.08,toss:.06,sway:1,swayT:3.1};
// (standing: kind foot, mount or beast; t its clock) its pose (a glance, a shift: null, his own), and its offset
function idleLife(id,t,kind){const L=BODY_LIFE,i=id||0,ph=(t*L.idle+i*.618)%1;
  return{pose:kind!=='foot'?null:ph<L.look?LOOK_POSE:ph>.5&&ph<.5+L.shift?SHIFT_POSE:null,dx:kind==='mount'&&ph>.25&&ph<.25+L.toss?1:kind==='beast'?Math.round(L.sway*Math.sin((t+i)*6.283/L.swayT)):0}}
// the box a picture's drawn pixels fill, [x0, y0, x1, y1] (inclusive), worked out once per picture: what a label clears and a
// click answers on (world.js pickAt)
function opaqueBox(s){if(s._ob)return s._ob;const d=s.getContext('2d', { willReadFrequently: true }).getImageData(0,0,s.width,s.height).data;let x0=s.width,y0=s.height,x1=-1,y1=-1;
  for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++)if(d[(y*s.width+x)*4+3]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return s._ob=x1<0?[0,0,0,0]:[x0,y0,x1,y1]}
// a party's leader as drawn (L: its look; f: the step, 0 to PEOPLE_STEPS-1): his picture, its cell's top left on the map and whether it faces
// left. The cell's bottom is 3 below his place (a rider in the same 16 cell: the same feet, his banner taller)
function partyFig(o,L,f){const s=marchLeaderSprite(o,f);return{s,x:o.x-(s.width>>1),y:o.y+3-s.height,flip:L.dir<0}}
// (the rows above a leader's cell top his label clears: his highest pixel in either step, so it stands still as he walks)
const figTop=(L,o=P)=>Math.min(...[...Array(PEOPLE_STEPS).keys()].map(f=>{const s=partyFig(o,L,f).s;return 16-s.height+opaqueBox(s)[1]}));
// every party in sight, one way (Party.draw: its host, its leader's figure, a torch on a night watch, its label)
function drawParties(ents,cam,V){for(const o of W.parties)o.draw(ents,cam,V)}
/* the outline engine (the owner, 2026-11-06: "an outline for unit highlights, selections, or to focus"): any picture's ring of one
   pixel round its opaque pixels in a colour, kept by picture and colour (outlineOf: a canvas 2 px bigger, the ring alone). No longer
   a selection's (the owner, 2026-11-08: "remove unit outer highlight, instead make that as a buff effect for certain skills"): a man
   lifted by a war cry, a banner, standing firm or a rally glows round his whole silhouette in its colour, pulsing (unitGlow,
   vfx.js STATE_FX: the same as his rings), drawn as his rings round his body and his weapon under them */
const OUTLINES=new WeakMap();
function outlineOf(pic,col){let m=OUTLINES.get(pic);if(!m)OUTLINES.set(pic,m=new Map());let c=m.get(col);if(c)return c;
  const w=pic.width,h=pic.height,a=pic.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&a[(y*w+x)*4+3]>0;
  c=mkc(w+2,h+2,g=>{g.fillStyle=col;for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++)if(!on(x,y)&&(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)))g.fillRect(x+1,y+1,1,1)});m.set(col,c);return c}
// (his buff's glow: the colour of what lifts him now (a rally's flare first), or null)
function unitGlow(u){if(B.over||u.hp<=0||!STATE_FX.on)return null;const rs=stateRings(u),r=resolveOf(u),m=r&&STATE_MARKS.get(r);
  if(m&&m.rally!=null&&B.t-m.rally<STATE_FX.flare)rs.unshift(STATE_FX.col.rally);return rs.length?'rgb('+rs[0]+')':null}
/* small without losing lines (the owner, 2026-11-07: "what's this?": zoomed out, at a scale of less than a screen pixel a sprite
   pixel, as the map's marchers and its battles draw their men (WORLD_BATTLE.sprite / scale), a 1-px shaft fell between the screen's
   pixels and the spearhead and the flag floated): the picture shrunk first, each pixel the opaque one nearest its block's middle, so
   a line a pixel thin is still whole, then drawn 1:1 (mapPic, kept by picture and scale; src: the picture it was made from). reduced(fn): fn's drawing so */
const MAP_PICS=new WeakMap();
function mapPic(img,e){let m=MAP_PICS.get(img);if(!m)MAP_PICS.set(img,m=new Map());const key=Math.round(e*1000);let c=m.get(key);if(c)return c;
  const w=img.width,h=img.height,W=Math.max(1,Math.ceil(w*e)),H=Math.max(1,Math.ceil(h*e)),d=img.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
  c=mkc(W,H,g=>{const o=g.createImageData(W,H),D=o.data;for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const x0=Math.floor(X/e),x1=Math.min(w,Math.ceil((X+1)/e)),y0=Math.floor(Y/e),y1=Math.min(h,Math.ceil((Y+1)/e)),cx=(X+.5)/e,cy=(Y+.5)/e;
      let best=-1,bd=1e9;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*w+x)*4;if(!d[i+3])continue;const dd=(x+.5-cx)**2+(y+.5-cy)**2;if(dd<bd){bd=dd;best=i}}
      if(best>=0){const j=(Y*W+X)*4;D[j]=d[best];D[j+1]=d[best+1];D[j+2]=d[best+2];D[j+3]=d[best+3]}}g.putImageData(o,0,0)});c.src=img;m.set(key,c);return c}
function reduced(fn){const c=ctx,d0=c.drawImage;c.drawImage=function(img,...a){if(a.length===2&&img&&img.getContext){const T=c.getTransform(),e=Math.hypot(T.a,T.b);if(e<.99&&e>.05)return d0.call(c,mapPic(img,e),a[0],a[1],img.width,img.height)}return d0.call(c,img,...a)};
  try{return fn()}finally{c.drawImage=d0}}
/* the hands on the grip (the owner, 2026-11-07: "hands that grip the shaft"): a doll's weapon drawn before him hid the hand that
   held it; his fist (GRIP_FIST: two pixels of his skin, lit over shaded) laid back over it at his hand, and a two-handed hold's
   far hand (hand2) on the shaft too */
const GRIP_FIST=new Map();
function drawGrip(sp,X,Y,L){if(!L||!dollable(L))return;const k=L.skin||'skin';let f=GRIP_FIST.get(k);if(!f){const P=pal(k);GRIP_FIST.set(k,f=mkc(1,2,g=>{g.fillStyle=P[0];g.fillRect(0,0,1,1);g.fillStyle=P[2];g.fillRect(0,1,1,1)}));f.fist=true}
  for(const h of [sp.hand,sp.hand2])if(h)ctx.drawImage(f,X+h[0],Y+h[1]-1)}
/* a bowman's bow, drawn apart (figures.js bowPic): his bow, if one; the frame's part in a shot (the loose and the draw aimed, the
   reload not); his aim, the shot's own launch angle at his mark (battle/projectiles.js arcRise: higher for a long shot or one up
   to higher ground, flatter for a near one or one down from above), the nearest of BOW_AIM.steps (degrees up) */
const bowOf=u=>{const w=unitLook(u).weapon;return w==='bow'||w==='longbow'?w:null};
const bowFrame=p=>p>=6&&p<=8?{style:'swing',atk:p-6,aim:true}:p>=9&&p<=11?{style:'thrust',atk:p-9,aim:true}:p>=12&&p<=14?{style:'overhead',atk:p-12,aim:false}:{style:null,atk:-1,aim:false};
function bowAim(u){const t=u.tgt;if(!t||t.hp<=0)return 0;const d=Math.hypot(t.x-u.x,t.y-u.y);if(d<1)return 0;
  // (by the throw's rise, uncapped, so a far shot keeps rising though its arc's height is capped; BOW_AIM.k how steeply: 45 degrees
  // only for a long shot)
  const dh=(levelAt(u.x,u.y)-levelAt(t.x,t.y))*(PX.ROCK_PX||4),rise=Math.max(ARC_RISE.min,d*d/ARC_RISE.d2-dh*ARC_RISE.lvl),deg=Math.min(45,Math.atan(BOW_AIM.k*rise/d)*180/Math.PI);
  return BOW_AIM.steps.reduce((b,s)=>Math.abs(s-deg)<Math.abs(b-deg)?s:b,0)}
// (in a battle on the map, a man up by his ground's lift, as everyone on it: worldterrain.js liftAt; up on a ring's wall or tower
// (battle/ringworks.js RingWorks#high) its line's, as its picture is (world/townwalls.js TownWall.liftOn); the field's px B.world.scale a game px)
function drawUnit(u){if(B.world){const p=B.world.world(u),R=B.works&&B.works.high?B.works:null,L=(R&&R.high(u.x,u.y)?TownWall.liftOn(p.x,p.y):standCap(p.x,p.y,liftAt(p.x,p.y)))*B.world.scale;if(!L)return reduced(()=>drawUnitAt(u));ctx.save();ctx.translate(0,-L);try{return reduced(()=>drawUnitAt(u))}finally{ctx.restore()}}return drawUnitAt(u)}
/* Backing off in the 2D view (the owner, 2026-12-24: "Make sure units are not moonwalking in world map and when battle. Especially
   when targetting at something"): his sprite looks left or right, at his foe, so one who gives ground or is pushed back plays his
   steps backward. of: is he going against the way he looks, by his last ground covered (over: figure px it is weighed on; on, off:
   its share against him when he starts to, and till he stops); a leap or a throw of slip px is no step. tread: his legs' phase
   (u.legs), far of it backward; u.walkPhase, all he has covered, stays his footfalls' (soundscape.js). Drawn only.
   In the 3D view: unit3d.js FOOTING */
const BACKSTEP={over:2,on:.35,off:.1,slip:20};
const BackStep={
  seen:new WeakMap(),
  of(u,far){
    let s=this.seen.get(u);if(!s||s.b!==B)this.seen.set(u,s={b:B,q:0,on:false});
    const Q=BACKSTEP,k=B.world?WORLD_BATTLE.sprite:1,look=(Defence.now(u)?u.defFace:u.face)<0?-1:1;
    if(far>.02&&far<Q.slip*k){const w=Math.min(1,far/(Q.over*k));s.q+=((u.x-u.plx)/far-s.q)*w}
    s.on=-s.q*look>(s.on?Q.off:Q.on);
    return s.on
  },
  // (4096: a whole count of steps, so his frames run on as they were and never fall under 0)
  tread(u,back){const s=this.seen.get(u);if(back)s.back=(s.back||0)+back;u.legs=s.back?u.walkPhase+4096-2*s.back:undefined}
};
// (how far up him the map's water stands where unit u is in a fight on the map, figure px: as a marcher's there (marchdraw.js wadeAt))
function unitWade(u){const p=B.world.world(u);return wadeAt(p.x,p.y)}
function drawUnitAt(u){
  // (placed on the camera's pixels, not the field's: zoomed in, they glide instead of stepping)
  const q=camPx(),big=u.s.big?2:1,s=actorSprite(u),w=s.width,h=s.ch,x=Math.round(u.x*q)/q,y=Math.round(u.y*q)/q;FX_FIG.set(u,h);// (his figure's height as drawn, where effects on him are born: vfx.js bodyY)
  if(B.world){const k=WORLD_BATTLE.sprite;ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.translate(-x,-y)}
  // (in a river (terrain.js groundAt; engine/ground.js paints it): deep water hides him to the waist, sunk 2 px, a ring of ripples
  // round him, its back half behind him; a ford wets his feet and splashes as he walks; a frozen ford (frost) is ice. From the
  // battle's time and his id: drawn only)
  // (in a fight on the map the water is the map's own, as painted, by its depth where he stands (unitWade): the battle's ground knows
  //  only a ford and deep water by its cells, so a man waist-deep in a lake's shallows stood on it with a line at his feet, and one
  //  on the painted water of a land cell showed nothing; the owner, 2026-11-29: "some unit sprites not react to the water at all")
  const z=Math.round(u.z||0),ghost=u.hero&&B.hx&&B.hx.inv>0,wcut=B.world&&!z&&!u.lifted?unitWade(u):0,wdeep=wcut>=WATER.cut[2],wk=!B.world&&B.terrain&&!z?groundAt(u.x,u.y):0,deep=wk===4,ford=wk===3&&B.env.c!=='frost',rr=Math.round(5*big+1);
  // (standing up on a height (u.lifted: an outpost's tower, a siege's wall-walk), his shadow and rings at his feet up there)
  const fy=u.lifted?y-z:y;
  // (a model of him, in the 3D view (gfx/unit3d.js): no shadow drawn under him, its own falls)
  const M3=ctx.__tape?.units,solid=!!M3?.on&&!u.hero&&unitLooks(modelLook(u)),hero3=u.hero&&!ghost&&!u.aloft&&!BattleFlight.phase(u)&&(!unitLook(u).mount||M3?.on&&mountLooks(unitLook(u)))&&ctx.__tape?.hero;// (hero3: your hero's: hero3d.js)
  if(deep)washed(()=>waterRing(x,y-2,rr,u,-1),true);else if(wcut){if(wdeep)washed(()=>waterRing(x,y+1-wcut,rr,u,-1),true)}else if(!solid&&!hero3){const fl=u.aloft||z>2&&BattleFlight.phase(u),FS=FLIGHT.battle.shadow,sh=u.lifted?1:fl?FS.wide*Math.max(.5,1-z/90):1-Math.min(.5,(u.z||0)/32);ctx.fillStyle=fl?'rgba(0,0,0,'+FS.a+')':'rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(x,fy,5.5*big*sh,1.8*big*sh,0,0,6.283);ctx.fill()}// (a soft shadow, smaller as he leaps; a flyer's as wide as its wings, under it on the ground: world/flight.js FLIGHT.battle.shadow)
  if(u.lifted||!laid3()){heroAura(u,x,fy,big);stateAura(u,x,fy,big)}// (what lifts him, under his feet: vfx.js STATE_FX; on the 3D ground: areaGround)
  const hit=u.hitAt!=null&&B.t-u.hitAt<.09;
  // (moving: a step in the last few frames, so a man who stops and starts as he settles does not flicker between standing and walking)
  // (stopped, those frames show the pass, his legs under him, not a stride frozen wide: the owner, "leg stuck before going to idle")
  // (knocked down: over, lying, up again, physics.js)
  const dq=physDownPose(u);if(dq!=null){if(!(solid&&M3.down(u)||hero3&&hero3.down(u)||!ctx.__tape&&drawDownBaked(u,x,y-z)))drawDowned(u,x,y-z,dq);u.plx=u.x;u.ply=u.y}else{const distance=u.plx!=null?Math.hypot(u.x-u.plx,u.y-u.ply):0,step=distance>.02;const backs=BackStep.of(u,distance);{const dt=Math.max(0,B.t-(u.wpT??B.t)),far=Math.min(distance/(WALK.foot*WALK.step*(B.world?B.world.scale:WALK.field)),dt*WALK.cap);u.wpT=B.t;u.walkPhase=(u.walkPhase||0)+far;BackStep.tread(u,backs?far:0)}u.plx=u.x;u.ply=u.y;u.movF=step?6:Math.max(0,(u.movF||0)-(B.paused?0:1));if(!step&&u.movF>0&&!(Math.floor(legPhase(u)+(u.v||0))&1)){u.walkPhase+=1;BackStep.tread(u,0)}const moved=u.movF>0;if(u.hero)BattleFlight.skim(u,moved);const beast=!!(ST[u.type]&&ST[u.type].beast),cl=moved&&typeof climbState==='function'?climbState(u):null;let pose=beast?beastPose(u,moved):procPose(u,moved);
    // (on a hill's slope (the ground's climbState): walking or running up, bent forward on short slow steps; down, leaning on long ones)
    if(cl&&!beast&&((pose>=2&&pose<=5)||(pose>=15&&pose<=18))){const f=Math.floor(B.t*(cl==='up'?5:9)+(u.v||0))%4;pose=(cl==='up'?19:23)+(backs?3-f:f)}
    // (rocked by a throw: leaning back from it, a step or two back, flinching; a mount rearing on its hocks: gfx/stagger.js)
    const rl=Stagger.reel(u);
    // (struck, a flinch; standing about, now and then a glance back or the weight shifted: from his id and the battle's time, drawn only)
    if(!beast&&!u.s.mounted&&!cl){if((u.hitAt!=null&&B.t-u.hitAt<BODY_LIFE.flinch||rl)&&(pose<6||pose>=15&&pose<=18))pose=FLINCH_POSE;else if(pose<2&&!moved){const ip=idleLife(u.id,B.t,'foot').pose;if(ip!=null)pose=ip}}
    const sunk=wcut||(deep?8:ford?2:0),solidHero=hero3&&hero3.fight(u,moved,pose,hit,sunk);
    const model=solid&&M3.fight(u,moved,cl,hit,sunk);
    if(model){const fb=battleFlag(u);if(fb)M3.flag(fb,BATTLE_BANNER)}
    // (K: in the 2D view, his picture taken of his model (gfx/spritebake.js): drawUnitBaked; none (not made yet, too small on the screen, not his): his sprite)
    const K=solidHero||model||ctx.__tape?null:SpriteBake.fighter(u,moved,cl,hit);
    if(K)drawUnitBaked(u,K,x,y-z,hit,ghost,wcut,deep,ford,moved);
    else if(!solidHero&&!model){
    // (a bowman on foot: his bow drawn apart, aimed up for a long shot or one to higher ground (figures.js bowPic, bowAim))
    const bowK=!beast&&!u.s.mounted&&!u.inMelee&&BOW_AIM.on?bowOf(u):null;
    const sp=beast?actorSprite(u,pose):actorSprite(u,pose,bowK?'bow':true,!!u.inMelee);
    // (a beast's blow: its pose, and a short lunge with it; its steps bob in its frames)
    let [bx,sa]=stateShake(u),bo=0;if(beast&&u.atkAt!=null&&B.t-u.atkAt<ATK_ANIM)bx=Math.round(2*Math.sin((B.t-u.atkAt)/ATK_ANIM*Math.PI))
    // (meeting a blow (battle/defence.js): turned to it; a dodge, a sway back on the spot, leaning away, or a step aside; a heavy
    // blow blocked, a step back; struck, a flinch back, a heavy wound a stagger; a blow of his own, a lunge into it (battle/duel.js))
    // (struck or dodging, he keeps the side he looks to, and is shaken: stagger.js face, shake)
    const dk=Defence.now(u),look=dk&&dk!=='dodge'?u.defFace:Stagger.face(u,u.face),dp=dk?Math.sin((B.t-u.defAt)/DEFENCE.anim*Math.PI):0,side=dk==='dodge'&&u.defV==='side';
    if(dk==='dodge'&&!side)bx-=Math.round(2*dp);if(side)bo+=Math.round((u.id&1?2:-2)*dp);if(dk==='block'&&u.defV==='push')bx-=Math.round(2*dp);bx+=Math.round(Stagger.shake(u));
    const sg=u.stagAt!=null&&B.t-u.stagAt<.3?Math.sin((B.t-u.stagAt)/.3*Math.PI):0;if(sg)bx-=Math.round(2*sg);if(rl){bx+=rl.dx*Math.max(1,Math.round((sp.ch||sp.height)/20));bo+=rl.dy}
    if(!moved&&!dk&&!hit&&!sg&&!(u.atkAt!=null&&B.t-u.atkAt<ATK_ANIM)){const I=idleLife(u.id,B.t,beast?'beast':u.s.mounted?'mount':'foot');bx+=I.dx}// (standing: a horse's toss, a beast's sway)
    if(!beast&&DUEL.on&&u.atkLook&&u.atkAt!=null&&B.t-u.atkAt<ATK_ANIM)bx+=Math.round((u.atkLook==='bash'?2.5:1.5)*Math.sin((B.t-u.atkAt)/ATK_ANIM*Math.PI));
    // (under the map's water: his body below its line faint and wavering, then the rest of him cut at it)
    if(wcut)washed(()=>{ctx.save();ctx.translate(x,y-z+bo);if(spinFace(u,look)<0)ctx.scale(-1,1);ctx.beginPath();ctx.rect(-64,2-wcut,128,wcut+6);ctx.clip();ctx.globalAlpha=WATER.draw.under;ctx.drawImage(sp,-Math.floor(sp.width/2)+bx+Math.round(Math.sin(performance.now()/1000*3+(u.id||0))*.8),-sp.height+3);ctx.restore()});
    ctx.save();ctx.translate(x,y-z+bo);if(u.bossK)ctx.scale(u.bossK,u.bossK);/* (a boss drawn bigger: gfx/bossfx.js) */if(deep||ford){const sk=deep?2:0;ctx.translate(0,sk);ctx.beginPath();ctx.rect(-64,-128,128,128-sk-(deep?2:0));ctx.clip()}else if(wcut){ctx.beginPath();ctx.rect(-64,-128,128,130-wcut);ctx.clip()}if(spinFace(u,look)<0)ctx.scale(-1,1);{const ln=physLeanDrawn(u,16)+(dk==='dodge'&&!side?-.18*dp:0)-.15*sg+(rl&&!u.s.mounted?rl.lean*Math.min(1,STAGGER.reel.leanPx/(STAGGER.reel.lean*(sp.ch||sp.height))):0);if(ln)ctx.transform(1,0,-ln,1,0,0)}if(rl&&u.s.mounted){const hk=-Math.round(sp.width*.22);ctx.translate(hk,0);ctx.rotate(rl.lean/STAGGER.reel.lean*STAGGER.reel.rear);ctx.translate(-hk,0)}/* (leaning into his run: physics.js) */ctx.globalAlpha=(ghost?.55:1)*sa;
    // (his weapon in his hand behind his body or in front of it: weapons.js heldNow, figures.js GEAR.behind)
    const X=-Math.floor(sp.width/2)+bx,Y=-sp.height+2,hw=!beast&&heldNow(u,u.inMelee?sidearmLook(u):unitLook(u),sp,pose);if(hw&&hw.back)ctx.drawImage(hit?whiteOf(hw.w):hw.w,X+hw.x,Y+hw.y);
    const fb=!beast&&battleFlag(u),fw=fb?battleWave(u,moved):0;if(fb)battleFlagBack(u,fb,sp,X,Y,fw);// (his army's flag: marchgear.js)
    // (picked out: his rings first, round his body and his weapon, the pictures over them: outlineOf)
    {const hl=unitGlow(u)||bossGlow(u);if(hl){ctx.save();ctx.globalAlpha=.55+.35*Math.sin(performance.now()/1000/STATE_FX.pulse*6.283+(u.id||0)*.13);ctx.drawImage(outlineOf(sp,hl),X-1,Y-1);if(hw)ctx.drawImage(outlineOf(hw.w,hl),X+hw.x-1,Y+hw.y-1);ctx.restore();if(hw&&hw.back)ctx.drawImage(hw.w,X+hw.x,Y+hw.y)}}
    ctx.drawImage(hit?whiteOf(sp):bossPic(u,statePic(u,sp)),X,Y);if(bowK&&sp.hand){const f=bowFrame(pose),bp=bowPic(bowK,f.style,f.atk,f.aim?bowAim(u):0,pal(unitLook(u).skin)[1]);ctx.drawImage(hit?whiteOf(bp):bp,X+sp.hand[0]-bp.R,Y+sp.hand[1]-bp.R)}if(hw&&!hw.back){ctx.drawImage(hit?whiteOf(hw.w):hw.w,X+hw.x,Y+hw.y);if(!hit)drawGrip(sp,X,Y,unitLook(u))}if(hw)weaponGlint(u,X+hw.x,Y+hw.y,hw.w);if(fb)battleFlagFront(u,fb,hw,X,Y,fw);ctx.restore();
    }
    // (climbing: a little grit trickles down the slope behind him now and then; coming down, a puff at the heel: from his id and the
    // battle's time, drawn only)
    if(cl){const ph=(B.t*(cl==='up'?2.2:3)+((u.id||0)*.37))%1,dc=B.env.c==='frost'?'#e8eef4':B.env.c==='desert'?'#e6cc96':'#a8987a';
      if(cl==='up'&&ph<.4){const f=u.face<0?1:-1;ctx.fillStyle=dc;ctx.fillRect(Math.round(x+f*3),Math.round(y+1+ph*10),1,1);ctx.fillStyle='#6e6252';ctx.fillRect(Math.round(x+f*5),Math.round(y+ph*7),1,1)}
      else if(cl==='down'&&ph<.25){ctx.fillStyle=dc;ctx.globalAlpha=.7;ctx.fillRect(Math.round(x-(u.face<0?-4:4)),Math.round(y-1),2,1);ctx.globalAlpha=1}}
    if(deep||wcut||ford)washed(()=>{if(deep)waterRing(x,y-2,rr,u,1,moved);else if(wdeep)waterRing(x,y+1-wcut,rr,u,1,moved);else{const ph=(B.t*3+(u.id||0)*.37)%1;ctx.fillStyle='rgba(232,242,240,.55)';ctx.fillRect(Math.round(x-rr+1),Math.round(y),2*rr-2,1);
      if(moved&&ph<.5){ctx.fillStyle='#e8f2f0';ctx.fillRect(Math.round(x-3),Math.round(y-1-ph*4),1,1);ctx.fillRect(Math.round(x+3),Math.round(y-ph*5),1,1);ctx.fillRect(Math.round(x+(u.face<0?4:-4)),Math.round(y),1,1)}}})}// (his weapon in his hand: weapons.js)
  drawStuck(u,x,y-Math.round(u.z||0));// (arrows in him: vfx.js)
  stateAir(u,x,y-z,h);armourGlint(u,x,y-z,h);skillMark(u,x,y-z,h);// (stars, sweat, a router's dust; fine armour's glint: vfx.js; frost on the slowed: skillfx.js)
  drawMorale(u,x,y-h-z-3);// (running or wavering: ui/moraleicons.js)
  // Individual health squares are drawn above the scene in IndividualHealth.battle; beasts always show their own.
  if(u.leader)namePlate(u.leader.name,u.leader.lv,x,y-h-4-z,sideCol(u,'say'));// a leader: his name plate over him, laid over all (sprites.js)
  if(B.world)ctx.restore();
}
/* a man in a fight drawn as his model's picture (gfx/spritebake.js BakedFigure K, drawUnitAt): what is laid about his sprite laid
   about it: the water he stands in, a boss's size and coat, his state's pallor and shake, the ring of what lifts him, a blow's
   white, his army's flag at his back. His weapon, his bow, his lean and his step aside are his model's own */
function drawUnitBaked(u,K,x,y,hit,ghost,wcut,deep,ford,moved){
  const [bx,sa]=stateShake(u),pic=hit?whiteOf(K.pic):bossPic(u,statePic(u,K.pic)),fb=ST[u.type]?.beast?null:battleFlag(u),hl=unitGlow(u)||bossGlow(u);
  if(wcut)washed(()=>{ctx.save();ctx.translate(x,y);ctx.scale(K.sx,1);ctx.beginPath();ctx.rect(-64,2-wcut,128,wcut+6);ctx.clip();ctx.globalAlpha=WATER.draw.under;K.draw(K.pic,K.mx+Math.round(Math.sin(performance.now()/1000*3+(u.id||0))*.8),K.my+1);ctx.restore()});
  ctx.save();ctx.translate(x+bx,y);if(u.bossK)ctx.scale(u.bossK,u.bossK);
  if(deep||ford){const sk=deep?2:0;ctx.translate(0,sk);ctx.beginPath();ctx.rect(-64,-128,128,128-sk-(deep?2:0));ctx.clip()}else if(wcut){ctx.beginPath();ctx.rect(-64,-128,128,130-wcut);ctx.clip()}
  ctx.scale(K.sx,1);ctx.translate(K.mx,K.my);ctx.globalAlpha=(ghost?.55:1)*sa;
  if(fb){const c=battleBackFlag(fb,battleWave(u,moved));ctx.drawImage(c,K.back[0]-c.ax,K.back[1]-c.ay)}
  if(hl){ctx.save();ctx.globalAlpha*=.55+.35*Math.sin(performance.now()/1000/STATE_FX.pulse*6.283+(u.id||0)*.13);K.draw(outlineOf(K.pic,hl),0,0,1);ctx.restore()}
  K.draw(pic);ctx.restore()
}
// (one knocked down as his model's picture, thrown the way it throws him: true if it was drawn)
function drawDownBaked(u,x,y){const K=SpriteBake.downed(u);if(!K)return false;ctx.save();ctx.translate(x,y);if(u.bossK)ctx.scale(u.bossK,u.bossK);ctx.scale(K.sx,1);ctx.translate(K.mx,K.my);K.draw();ctx.restore();return true}
// one knocked down (physics.js physDownPose: q 0 standing to 1 lying): he goes over as the fallen do (vfx.js drawBody), lies, and
// gets up, his weapon still in his hand (sprites.js downedOf); a beast pressed low, then on its side
function drawDowned(u,x,y,q){const c=downedOf(u);if(STAGGER.on&&!c.beast){Stagger.draw(u,c,x,y);return}ctx.save();ctx.translate(Math.round(x),Math.round(y));if(u.face<0)ctx.scale(-1,1);
  if(c.beast){const sp=c.beast,w=sp.width,h=sp.height,x0=-Math.floor(w/2);if(c.down&&q>=.6)ctx.drawImage(c.down,x0,-h+2);else{const k=1-.5*q*q;ctx.drawImage(sp,x0,Math.round((-h+2)*k),w,Math.max(1,Math.round(h*k)))}}
  else if(q<1){ctx.translate(0,1);ctx.rotate(q*q*Math.PI/2);ctx.drawImage(c.stand,-12,-18-(c.top||0))}else ctx.drawImage(c.body,-c.ax,1-c.ay);
  ctx.restore()}
// a ring of ripples round one wading (half -1: its back half, drawn before him; 1: its front, after): whole pixels on the ellipse
// (rx, 2), a fainter one spreading from it, a wake behind him as he moves
function waterRing(x,y,rx,u,half,moved){x=Math.round(x);y=Math.round(y);const ph=(B.t*(moved?1.6:.8)+(u.id||0)*.37)%1,r2=rx+1+Math.round(ph*4);
  for(const [r,a] of [[rx,.8],[r2,.5*(1-ph)]]){ctx.fillStyle='rgba(232,242,244,'+a.toFixed(2)+')';const ry=r===rx?2:2+Math.round(ph*1.5);
    for(let dx=-r;dx<=r;dx++){const dy=Math.round(ry*Math.sqrt(Math.max(0,1-(dx/(r+.5))**2)));ctx.fillRect(x+dx,y+half*dy,1,1)}}
  if(moved&&half>0){const f=u.face<0?1:-1;ctx.fillStyle='rgba(232,242,244,.6)';for(let k=1;k<=3;k++){ctx.fillRect(x+f*(rx+k*2),y-k+1,2,1);ctx.fillRect(x+f*(rx+k*2),y+k,2,1)}}}
// an attack's trail by its shape: a sweeping crescent, a darting streak, a chop and its shockwave, a full circle, claw marks
function drawSlash(s){if(UniqueFx.own.has(s))return;// (a named weapon's swing is its own: uniquefx.js)
  const p=1-s.life/(s.max||.2),fade=Math.min(1,s.life/(s.max||.2)*1.6),col=s.col||'255,255,255',st=a=>'rgba('+col+','+Math.max(0,a).toFixed(2)+')';
  ctx.save();const scale=worldEffectScale(),A=fxA(s);effectTransform(s.x,s.y,scale,A.dz,A.up);s={...s,r:s.r/scale,area:s.area/scale};ctx.lineCap='round';
  if(s.kind==='arc'||s.kind==='spin'){const span=s.kind==='spin'?Math.PI*2:2*s.arc,q=Math.min(1,p*2.4),a0=s.kind==='spin'?s.a:s.a-s.dir*s.arc,a1=a0+s.dir*span*q,tail=Math.max(0,q-.55)*span;
    const lo=Math.min(a0+s.dir*tail,a1),hi=Math.max(a0+s.dir*tail,a1);
    // (the blade's sweep, widening from nothing to its head and closing on it: sparks.js fxSweep)
    const at=t=>{const b=s.dir<0?hi+(lo-hi)*t:lo+(hi-lo)*t,c=Math.cos(b),n=Math.sin(b);return[s.x+c*s.r,s.y+n*s.r,-c,-n]},W=s.w||3;
    fxSweep(at,fxBlade(W*1.7),fxFade(col,col,fade*.6));fxSweep(at,fxBlade(W*.6),[[.25,st(fade*.9)]])
    if(s.kind==='spin'&&!laid3()){ctx.strokeStyle=st(fade*.4);ctx.lineWidth=1;ctx.beginPath();ctx.arc(s.x,s.y,s.r*.6,0,7);ctx.stroke()}}
  else if(s.kind==='thrust'||s.kind==='twin'){for(const o of s.kind==='twin'?[-.28,.28]:[0]){const a=s.a+o,ext=s.r*Math.min(1,p*3.2),c=Math.cos(a),sn=Math.sin(a),x0=s.x+c*4,y0=s.y+sn*4,x1=s.x+c*ext,y1=s.y+sn*ext;
      ctx.fillStyle=st(fade*.4);fxSpindle(x0,y0,x1+c*4,y1+sn*4,(s.w||2)*1.9,.85);ctx.fillStyle=st(fade);fxSpindle(x0+c*ext*.25,y0+sn*ext*.25,x1+c*4,y1+sn*4,(s.w||2)*.8,.85);
      ctx.fillStyle=st(fade*.4);for(const k of [-3,3])fxSpindle(x0-sn*k+c*ext*.3,y0+c*k+sn*ext*.3,x1-sn*k-c*4,y1+c*k-sn*4,.8,.6)}}
  else if(s.kind==='slam'){const cx=s.x+Math.cos(s.a)*s.r*.6,cy=s.y+6+Math.sin(s.a)*s.r*.6;
    if(p<.3){ctx.strokeStyle=st(1);ctx.lineWidth=s.w||3;ctx.fillStyle=st(1);fxSpindle(cx,cy-20+p/.3*14,cx,cy-2,(s.w||3)*1.2,.85)}
    else if(!laid3()){const q=(p-.3)/.7;ctx.strokeStyle=st((1-q)*.9);ctx.lineWidth=Math.max(1,(s.w||3)-1);ctx.beginPath();ctx.ellipse(cx,cy,s.area*q+2,(s.area*q+2)*.5,0,0,7);ctx.stroke();
      ctx.strokeStyle='rgba(60,44,30,'+((1-q)*.8).toFixed(2)+')';ctx.lineWidth=1;for(let k=0;k<5;k++){const a=k*1.26+s.a,l=s.area*.6;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l*.5);ctx.stroke()}}}
  else if(s.kind==='claw'){ctx.strokeStyle=st(fade);ctx.lineWidth=1;const c=Math.cos(s.a+.8),sn=Math.sin(s.a+.8);for(const k of [-3,0,3]){ctx.beginPath();ctx.moveTo(s.x-c*5-sn*k,s.y-sn*5+c*k);ctx.lineTo(s.x+c*5-sn*k,s.y+sn*5+c*k);ctx.stroke()}}
  ctx.restore();
}
/* a field with terrain: its standing trees and plateau cliff faces (engine/ground.js cv.props) are drawn in the same depth order
   as the soldiers, by their feet (a soldier whose feet are lower on the screen than a trunk's foot stands in front of it; one
   behind is under its crown). Those in view only; each one covering one of your or your allies' men behind it fades to PROPFADE.a
   (at PROPFADE.rate a second, real time) so you see them; the enemy's men get no fade. The men are filed by the 8-px cells their
   bodies cover (PF: the least feet y there), so a prop looks at a few cells, not at every soldier */
const PROPFADE={a:.4,rate:4,cell:8};
let PF=null,PFT=0;
/* the woods zoomed out (a level of detail): a field of more than LOD.trees standing trees, seen at a zoom under LOD.z, has its trees
   drawn as one canopy layer (engine/ground.js PX.battleCanopy, painted once and kept, at half resolution) under the soldiers, not thousands of sprites
   sorted in with them; cliff faces and mountains stay sorted. Across LOD.z the two cross-fade over 1/LOD.rate s (real time). Only
   art: who is seen, hidden or drawn is as ever. TREE_A: the sprites' share this frame (1 - the layer's) */
const LOD={on:true,z:.9,trees:2000,rate:5};
let TREE_A=1;
function lodStep(){const g=B.ground;if(!g||!LOD.on||!(g.trees>LOD.trees)){if(g)g.lod=0;return 0}const to=(B.cam?B.cam.z:1)<LOD.z?1:0,now=performance.now();
  if(g.lod==null){g.lod=to;g.lodT=now}const st=Math.min(.1,(now-g.lodT)/1000)*LOD.rate;g.lodT=now;g.lod=g.lod<to?Math.min(to,g.lod+st):Math.max(to,g.lod-st);return g.lod}
function propsInView(out,v0,v1,v2,v3){
  const L=B.ground&&B.ground.props;if(!L||!L.length)return;const c=PROPFADE.cell,gw=Math.ceil(BW/c)+1,gh=Math.ceil(BH/c)+1;
  if(!PF||PF.length!==gw*gh)PF=new Float32Array(gw*gh);PF.fill(1e9);let any=false;
  for(const u of B.units){if(u.hp<=0||u.team!==0)continue;const k=u.s.big?2:1,x0=u.x-5*k,x1=u.x+5*k,y0=u.y-15*k,y1=u.y-1;if(x1<v0||x0>v2||y1<v1||y0>v3)continue;any=true;
    const ga=Math.max(0,Math.floor(y0/c)),gb=Math.min(gh-1,Math.floor(y1/c)),ha=Math.max(0,Math.floor(x0/c)),hb=Math.min(gw-1,Math.floor(x1/c));
    for(let gy=ga;gy<=gb;gy++)for(let gx=ha;gx<=hb;gx++){const i=gy*gw+gx;if(u.y<PF[i])PF[i]=u.y}}
  const now=performance.now(),st=PFT?Math.min(.1,(now-PFT)/1000)*PROPFADE.rate:1;PFT=now;
  const noT=TREE_A<=0;for(const p of L){if(noT&&p.dk===1)continue;const b=p.box;if(b[2]<v0||b[0]>v2||b[3]<v1||b[1]>v3)continue;let cov=false;
    if(any){const ga=Math.max(0,Math.floor(b[1]/c)),gb=Math.min(gh-1,Math.floor(b[3]/c)),ha=Math.max(0,Math.floor(b[0]/c)),hb=Math.min(gw-1,Math.floor(b[2]/c));
      for(let gy=ga;gy<=gb&&!cov;gy++){const o=gy*gw;for(let gx=ha;gx<=hb;gx++)if(PF[o+gx]<p.y){cov=true;break}}}
    const to=cov?PROPFADE.a:1,a=p.al==null?1:p.al;p.al=a<to?Math.min(to,a+st):Math.max(to,a-st);out.push(p)}}
// one standing prop: a tree, or a section of a cliff face (faded by propsInView)
function drawProp(o){const a=(o.al==null?1:o.al)*(o.dk===1?TREE_A:1);if(a<1)ctx.globalAlpha=a;if(!(o.dk===1&&Stills.field(o.s.tree,o.x,o.y)))ctx.drawImage(o.s,o.dx,o.dy);if(a<1)ctx.globalAlpha=1}
// what stands on the field, in the order it is drawn (by feet): obstacles and the living; with terrain the trees and cliff faces
// in view sorted in too, and of the enemy only those your side sees (terrain.js seenBy: woods, rises, the fog). Only those in view
// (ENT_PAD px round it for their bodies; a big field zoomed in leaves most of them out)
const ENT_PAD={x:64,up:24,down:96};
function battleEnts(){
  const v=camView(),vx=v.x,vy=v.y,x0=vx-ENT_PAD.x,x1=vx+v.w+ENT_PAD.x,y0=vy-ENT_PAD.up,y1=vy+v.h+ENT_PAD.down,inV=o=>o.x>=x0&&o.x<=x1&&o.y>=y0&&o.y<=y1;
  let ents;if(B.terrain&&B.ground){ents=B.obs.filter(inV);propsInView(ents,vx-16,vy-16,vx+v.w+16,vy+v.h+40);for(const u of B.units)if((u.hp>0||u.kneels)&&inV(u)&&seenBy(0,u))ents.push(u)}
  else ents=[...B.obs.filter(inV),...B.units.filter(u=>(u.hp>0||u.kneels)&&inV(u)&&seenBy(0,u))];/* (kneels: battle/surrender.js) */
  for(const h of B.horses||[])if(inV(h))ents.push(h);// (horses no one rides: battle/dismount.js)
  return ents.sort((a,b)=>(a.aloft?1:0)-(b.aloft?1:0)||a.y-b.y)}// (one on the wing over everyone: world/flight.js)
const drawFieldEnt=o=>o.kind?drawObstacle(o):o.dk?drawProp(o):o.isHorse?o.draw():drawUnit(o);
// (a fight on the map's figures, each drawn under the field's transform T, sorted by their feet on the map (y) for the overdraw or the
//  3D view (world3d.js); wx, up: the foot's map x and how far up it is drawn, map px)
function fightEnts(T){const w=B.world,E=battleEnts(),up=(x,y,on)=>(fieldLift(x,y)+on)/w.scale;
  // (the fallen among them on the ground, under everyone standing (byLay): vfx.js corpseEnts)
  // (a man up on a holding's wall-walk stands in front of the wall's picture under him, and the fallen lie up on it: battle/ringworks.js footOf, liftAt)
  const R=B.works&&B.works.footOf?B.works:null,dy=o=>R&&R.footOf(o)||w.world(o).y+((o.high||o.corpse?.on)&&footView()!==3?64:0);// (one up on a tower or a house, or fallen there, in front of its picture: battle/highpost.js)
  const L=E.map(o=>({y:o.lifted?dy(o):w.world(o).y,wx:w.world(o).x,up:up(o.x,o.y,o.lifted?(o.z||0)*WORLD_BATTLE.sprite:0),own:!o.kind&&!o.dk&&o.team===0,id:o,f:()=>{ctx.setTransform(T);drawFieldEnt(o)}}));
  // (each lying where he fell, up by its ground's lift as he stood; his blood apart, by its far edge, so the living standing in it are
  //  drawn over it, the owner, 2026-11-18: "The blood is draw above characters")
  for(const c of corpseEnts(camView())){const up_=(c.corpse.pool*CORPSE_POOL.top+CORPSE_POOL.pad)*WORLD_BATTLE.sprite,on=c.corpse.on||(R?R.liftAt(c.x,c.y):0),at=f=>()=>{ctx.setTransform(T);ctx.translate(0,-fieldLift(c.x,c.y)-on);if(f===2&&ctx.__tape?.units?.falls(c.corpse,c.q,World3D.now.footX,World3D.now.up,World3D.now.footZ))return;drawBody(ctx,c.corpse,c.q,c.k,f)},wx=w.world(c).x,u=up(c.x,c.y,on);
    L.push({y:on?dy(c):w.world({x:c.x,y:c.y-up_}).y,wx,up:u,lay:0,low:!on,nf:true,f:at(1)},{y:on?dy(c):w.world(c).y,wx,up:u,lay:1,low:!on,nf:true,f:at(2)})}
  return L.sort(byLay)}
// (a canvas the field's size, only the part in view: the same pixels as drawing it whole)
function drawInView(img){const v=camView(),vx=v.x,vy=v.y,W=img.width,H=img.height,x0=clamp(Math.floor(vx)-2,0,W),y0=clamp(Math.floor(vy)-2,0,H),x1=clamp(Math.ceil(vx+v.w)+2,0,W),y1=clamp(Math.ceil(vy+v.h)+2,0,H);
  if(x1>x0&&y1>y0)ctx.drawImage(img,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0)}
// (a field layer, the part in view: kept by tiles or at half resolution (R16: the ground, the arena, the canopy, the blood:
// drawView), or a canvas the field's size)
function drawLayer(L){if(!L)return;if(!L.drawView){drawInView(L);return}const v=camView();L.drawView(ctx,v.x,v.y,v.x+v.w,v.y+v.h,v.z)}
// (what an arcing missile is, for its look: a spider's web (a.web), a sling's stone or a thrown javelin by its shooter's weapon;
// else an arrow. Read when drawn, so a shot's own state is as it was)
const missileOf=a=>{if(a.web)return 'web';const w=(a.by&&PEOPLE_LOOK[a.by.type]||{}).weapon;return w==='sling'?'stone':w==='javelin'?'javelin':'arrow'};
// (a field with terrain: its own ground, painted over the arena at the start and kept by tiles (engine/ground.js PX.BattleGround);
// without, the arena by its own tiles (worldart.js paintArena); units, as ever, over it)
const fieldGroundLayer=()=>B.terrain?B.ground||(B.ground=runGen(PX.battleGroundSteps({...B.terrain,climate:B.env.c,base:B.arena}))):B.arena.ground||B.arena;
function fieldBase(){drawLayer(fieldGroundLayer())}
// (the field's edges in sight: battle.js fieldTop)
function fieldEdges(){const t=fieldTop()-FIELD_EDGE.body+6,b=fieldBot()+4;ctx.fillStyle='rgba(8,10,16,.35)';if(t>0)ctx.fillRect(0,0,BW,t);if(b<BH)ctx.fillRect(0,b,BW,BH-b);ctx.fillStyle='rgba(232,224,200,.18)';if(t>0)ctx.fillRect(0,t,BW,1);if(b<BH)ctx.fillRect(0,b,BW,1)}
/* what a skill or a blow leaves of its reach, on the 3D view's ground under everyone (vfx.js GROUND3): the rings (B.rings), a heavy
   blow's wave and its cracks, a whirl's inner ring, a burst's glow, a chant's runes, your block's front, and what glows at a man's
   feet; each about its foot's point (fxA dz). In 2D each is drawn over the men as it was (drawBattle) */
const areaLive=()=>!!B&&(B.rings.length>0||B.slashes.some(s=>s.kind==='slam'||s.kind==='spin')||(B.vfx||[]).some(p=>p.area));
function areaGround(){if(!GROUND3.plan)return;const k=worldEffectScale(),foot=o=>o.y+(fxA(o).dz||0),h=B.hero;ctx.save();
  for(const u of B.units)if(u.hp>0&&!u.left&&!u.lifted&&seenBy(0,u)){ctx.save();ctx.translate(u.x,u.y);ctx.scale(k,k);const g=u.s.big?2:1;heroAura(u,0,0,g);stateAura(u,0,0,g);ctx.restore()}
  ctx.globalCompositeOperation='lighter';for(const p of B.vfx||[])if(p.k==='glow'&&p.area){const a=p.life/p.max;fxGlow(p.x,foot(p),p.r*(1.2-.4*a),a*(SKILL_FX.on?SKILL_FX.areaGlow:1),p.col)}ctx.globalCompositeOperation='source-over';
  for(const s of B.slashes){const max=s.max||.2,p=1-s.life/max,fade=Math.min(1,s.life/max*1.6),col=s.col||'255,255,255',y=foot(s);
    if(s.kind==='spin'){ctx.strokeStyle='rgba('+col+','+Math.max(0,fade*.4).toFixed(2)+')';ctx.lineWidth=k;ctx.beginPath();ctx.arc(s.x,y,s.r*.6,0,6.2832);ctx.stroke()}
    else if(s.kind==='slam'&&p>=.3){const q=(p-.3)/.7,cx=s.x+Math.cos(s.a)*s.r*.6,cy=y+Math.sin(s.a)*s.r*.6;fxReach(cx,cy,s.area*q+2*k,col,1-q,k);
      ctx.strokeStyle='rgba(60,44,30,'+((1-q)*.8).toFixed(2)+')';ctx.lineWidth=k;ctx.beginPath();for(let i=0;i<5;i++){const a=i*1.26+s.a,l=s.area*.6,b=a+(i%2?.3:-.3);ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(b)*l*.5,cy+Math.sin(b)*l*.5);ctx.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l)}ctx.stroke()}}
  for(const r of B.rings){const a=r.life/r.max;fxReach(r.x,foot(r),r.r*(1-.5*a),r.col,a,k)}
  if(h&&h.hp>0&&B.blocking&&!h.lifted){ctx.strokeStyle='rgba(159,192,255,.9)';ctx.lineWidth=2*k;ctx.beginPath();ctx.arc(h.x,h.y,13*k,B.aim-.9,B.aim+.9);ctx.stroke()}
  ctx.restore();skillChantGround()}
// what lies flat on the field, over its ground and under everyone standing (the 3D view's sheet of it: world3d.js Field3D, whose
// ground has its edges already)
function fieldFlat(edges,sel){
  // (a river moves: glints and current over its water, engine/ground.js PX.battleWater, on the ground's own clock (real time, still
  // while paused); still water for those who ask for less motion (vfx.js reducedMotion))
  if(!B.world&&B.terrain&&B.ground.water){const gw=B.ground,now=performance.now();if(!B.paused&&gw.wl)gw.wt=(gw.wt||0)+Math.min(.1,(now-gw.wl)/1000);gw.wl=now;
    if(!reducedMotion()){const v=camView();PX.battleWater(ctx,gw,gw.wt||0,[v.x,v.y,v.x+v.w,v.y+v.h])}}if(edges&&!B.world)fieldEdges();// (the field's edges in sight)
  if(!B.world){if(!B.deploy)drawExit();drawDeploy();}// (the withdrawal edge: morale.js; the deployment zone: deploy.js)
  drawCorpses();fallenBare();vfxGround();stateGround();heroFxGround();UniqueFx.ground();skillFxGround();bossFxGround();areaGround();// (the fallen and their blood; dust, shockwaves: vfx.js)
  {const l=!B.world&&B.terrain&&B.ground?lodStep():0;TREE_A=1-l;if(l>0){if(l<1)ctx.globalAlpha=l;drawLayer(PX.battleCanopy(B.ground));ctx.globalAlpha=1}}// (a big wood zoomed out: its canopy layer, LOD)
  // your selection underlined; the box you drag; where you last sent them (a ring), or whom you set them on (red)
  drawFireRange();drawSelection(sel);battleTargetFeedback.drawGround();// (shooters' reach and line of fire: battlehud.js)
  if(B.hunt)B.hunt.tracks.draw(B.units.filter(u=>u.team===0&&u.hp>0&&!u.left));// (a hunt's tracks your hunters read, under everyone: battle/hunting.js)
  if(orderPathsOn())drawOrderPaths(B.delve?.calm?B.delve.lead?.grp:null);else if(!B.delve?.calm)drawOrderLines();// (a dungeon walked through: the way of the one who leads alone) (order paths and destination ghosts beneath characters: ui/orderpaths.js)
  drawFormGhost();// (a line being dragged: formations.js)
  drawCommandPowers();// (the command radius, Stand Fast!'s glow: commandpowers.js)
  // (a fight on the map: these marks in its men's px, as its rings, battlehud.js drawSelection; the ring where you sent them
  //  WORLD_BATTLE.flash of that: at the men's full px it was near four men wide on a phone)
  const ws=worldEffectScale();
  if(B.box){const b=B.box;ctx.strokeStyle='#e8b94a';ctx.lineWidth=ws;ctx.strokeRect(Math.min(b.x0,b.x1)+.5,Math.min(b.y0,b.y1)+.5,Math.abs(b.x1-b.x0),Math.abs(b.y1-b.y0))}
  if(B.mark&&B.mark.t>0){const m=B.mark,now=performance.now();m.until??=now+m.t*1000;m.t=Math.max(0,(m.until-now)/1000);if(m.target&&(m.target.hp<=0||m.target.left||!seenBy(0,m.target)||m.foe&&battleTargetFeedback.owns(m.target)))m.t=0;
    if(m.target&&m.target.hp>0&&!m.target.left){m.x=m.target.x;m.y=m.target.y}
    const x=m.x,y=m.y-fieldLift(m.x,m.y),fs=(B.world?ws*WORLD_BATTLE.flash:1)*1.4;m.for??=m.t||.7;if(m.t>0)wuiRipple(x,y,reducedMotion()?.35:1-m.t/m.for,WUI_K.col[m.foe?'foe':'gold'],fs)}// (the map's own ripple: worldui.js)
  obstacleGround()}// (the obstacles' ground: sprites.js)
/* (a fight on a field of its own by night (the owner, 2026-12-16, "Fix all still not right": dark in the 3D view, bright day in
   this one): the night's tint over the field and who stands on it (NIGHT_SKY's, as the map's was before its light map),
   NIGHT_SKY.field of its depth, so its men are still seen; not in a cave (no sky), nor on the map (the map's own night) */
function fieldNight(w,h){const N=NIGHT_SKY,a=B.interior||B.world?0:darkness()*(N.field||0);if(!(a>0))return;const v=N.veil;ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=a*N.deep;ctx.fillStyle=N.tint;ctx.fillRect(0,0,w+1,h+1);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.fillStyle='rgba('+v[0]+','+v[1]+','+v[2]+','+(a*v[3]).toFixed(3)+')';ctx.fillRect(0,0,w+1,h+1);ctx.restore()}
function drawBattle(){
  warmStep();FIGURES.frame();// (sprites made ahead before they are needed: sprites.js; the finished figures' frame: figures.js)
  // the camera (camera.js): the field drawn at its zoom and pan, its corner on a whole canvas px (V.k of them a view px: core.js
  // bview), the HUD over it at the screen's scale
  if(B.cam)camTick();const Cz=B.cam?B.cam.z:1,V=bview();
  // (deploying, the battle's clock stands: who sees whom is reckoned on the real one as your men are placed, terrain.js)
  if(sightOn()&&B.deploy){const n=performance.now(),S=B.sight;if(!S||!(n-(S.rt||0)<250)){sightStep(true);B.sight.rt=n}}ctx.fillStyle='#07090e';ctx.fillRect(0,0,V.w,V.h);if(B.world)B.world.base();const scrT=ctx.getTransform(),w3=typeof World3D!=='undefined',f3=w3&&!B.world&&World3D.field(V,Cz),g3=B.world&&w3&&World3D.live()?World3D.lay():f3?World3D.lay(f3):null;try{ctx.save();const hudT=ctx.getTransform();if(B.cam){ctx.scale(Cz,Cz);const q=B.world?VS:V.k;ctx.translate(-Math.round(B.cam.x*Cz*q)/(Cz*q),-Math.round(B.cam.y*Cz*q)/(Cz*q))}
  // (the field's ground, or the map's under a fight on it, and what lies flat on it; in the 3D view (world3d.js Field3D) all of it
  //  and those who stand on it are there already)
  //  (a fight on the map in 3D: what lies flat on a sheet of its own under its men, terrain3d.js Marks3D; m3)
  const m3=!!g3&&!!B.world&&World3D.marks.on;if(f3||m3)drawSelection('up');// (those up on a wall: their rings up there, not on the flat sheet)
  if(!f3){if(B.world){B.world.draw();B.world.clipSight()}else fieldBase();if(!m3)fieldFlat(true);
  // (obstacles: their ground, then each in the depth order: sprites.js; on the world map (a world battle) each with the trees in front of
  // it drawn back over it, as the map's own figures are, those over your men faded: depth.js worldOverdraw; the owner, 2026-10-31:
  // "the forest seems not to cover units")
  // (the overdraw reckons in the map scene's pixels, on the camera's whole pixels as drawWorld keeps the scene (a fraction there
  //  left every pixel of the cover's mask off its grid: no tree drawn over anyone): under that transform, each drawn under the field's own;
  //  in the 3D view (world3d.js) they stand in it with the map's own, fightEnts)
  if(B.world){if(!g3){const T=ctx.getTransform(),w=B.world,k=T.a*w.scale,cam={x:Math.floor(G.cam.x),y:Math.floor(G.cam.y)};ctx.save();ctx.setTransform(k,0,0,k,T.e+k*(cam.x-w.x0),T.f+k*(cam.y-w.y0));
    try{worldOverdraw(fightEnts(T),cam)}finally{ctx.restore()}}}else battleEnts().forEach(drawFieldEnt)}
  // (each missile and its shadow up by the lift of the ground under it, as the men it flies between: vfx.js fieldLift. In the 3D view
  //  each is a model in it: gfx/missiles3d.js; a spell's glow is drawn over it, as the other effects are)
  const solid3=!!(f3||g3);
  for(const a of B.arrows){if(solid3&&!a.magic)continue;const Lf=fieldLift(a.x,a.y);if(a.arc){const z=Math.max(0,a.z),sc=Math.min(1,z/50),kind=missileOf(a),up=arrowUp(a),ang=Math.atan2(a.vy-a.vz,a.vx);
      ctx.fillStyle='rgba(0,0,0,'+(.35-sc*.2).toFixed(2)+')';const k=B.world?WORLD_BATTLE.sprite:1;ctx.fillRect(Math.round(a.x-2*k),Math.round(a.y-Lf),4*k,k);
      const X=a.x,Y=a.y-up-Lf;if(kind!=='web')missileBlur(a,X,Y,k,(kind==='javelin'?12:kind==='stone'?3:9)*k,kind==='stone'?'200,196,186':'235,225,200');// (its blur, at the screen's pixel: weapons.js)
      layUp(up,()=>{ctx.save();missileAt(X,Y);ctx.scale(k,k);
      // (its look by what it is: a spider's web a sticky white clot with loose strands, a sling's stone, a javelin's long shaft; else an arrow)
      if(kind==='web'){const sp=Math.floor(a.t*12)%2;ctx.fillStyle='#eef0f4';ctx.fillRect(-1,-1,3,3);ctx.fillStyle='#c8ccd6';if(sp){ctx.fillRect(-3,-2,2,1);ctx.fillRect(2,2,2,1)}else{ctx.fillRect(-3,2,2,1);ctx.fillRect(2,-2,2,1)}ctx.fillStyle='#ffffff';ctx.fillRect(0,-1,1,1)}
      else if(kind==='stone'){ctx.fillStyle='#7a776e';ctx.fillRect(-1,-1,2,2);ctx.fillStyle='#a8a498';ctx.fillRect(-1,-1,1,1)}
      // (an arrow or a javelin: its own picture at the nearest of its angles, pixel for pixel, its head barbed: weapons.js missileSprite)
      else{const m=missileSprite(kind==='javelin'?'javelin':'arrow',ang);ctx.drawImage(m,-m.ax,-m.ax)}
      ctx.restore()});continue}
    if(a.magic){if(Math.random()<.6)vfx({k:'ember',x:a.x+rnd(-2,2),y:a.y+rnd(-2,2),vx:rnd(-12,12),vy:rnd(-12,6),life:rnd(.2,.4),col:a.col});if(skillBolt(a))continue;const fl=Math.floor(performance.now()/80)%2;ctx.save();effectTransform(a.x,a.y);ctx.fillStyle=a.col;ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(a.x,a.y,5+fl,0,7);ctx.fill();ctx.globalAlpha=1;ctx.beginPath();ctx.arc(a.x,a.y,2.5,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(Math.round(a.x)-1,Math.round(a.y)-1,2,2);ctx.restore();continue}const k=B.world?WORLD_BATTLE.sprite:1;missileBlur(a,a.x,a.y-Lf,k,9*k,'235,225,200');ctx.save();missileAt(a.x,a.y-Lf);ctx.scale(k,k);{const m=missileSprite('arrow',a.a);ctx.drawImage(m,-m.ax,-m.ax)}ctx.restore()}
  ambientBattle();// (birds out of the trees as it begins, crows over the field once it is over: ambient.js)
  // (the field's weather (gfx/weather.js), at the screen's scale, under the fog of war, as on the map; a battle on the map, whose
  // fog is the map's, drawn under the field (worldbattle.js base), has it over the field instead, below)
  if(!B.world&&!f3){ctx.save();ctx.setTransform(scrT);fieldNight(V.w,V.h);ctx.scale(V.w/VW,V.h/VH);WeatherArt.draw(B.env&&B.env.w,VW,VH);ctx.restore()}
  if(!B.world&&!f3)fogDraw();// (in 3D, the field's veil)// (the fog of war over the field outside your side's sight: battlefog.js)
  const h=B.hero,G3=laid3();// (G3: what lies on the ground is there already: areaGround)
  // No persistent short aim arc; selected shooters already have the shared range fan.
  if(h&&h.hp>0&&B.blocking&&(!G3||h.lifted)){ctx.strokeStyle='#9fc0ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(h.x,h.y-6-fieldLift(h.x,h.y),13,B.aim-.9,B.aim+.9);ctx.stroke()}
  {const plain=B.slashes.filter(s=>!s.kind);for(const s of B.slashes)if(s.kind)drawSlash(s);fxEach(plain,s=>{ctx.strokeStyle='rgba('+(s.col||'255,255,255')+','+Math.min(1,s.life*7).toFixed(2)+')';ctx.lineWidth=(s.w||3)*worldEffectScale();ctx.beginPath();fxArc(s.x,s.y,s.r||B.hero.s.reach,s.a-(s.arc||1.1),s.a+(s.arc||1.1));ctx.stroke()})}
  if(!G3)fxEach(B.rings,r=>{const p=1-r.life/r.max;ctx.strokeStyle='rgba('+r.col+','+(r.life/r.max).toFixed(2)+')';ctx.lineWidth=3*worldEffectScale();ctx.beginPath();ctx.arc(r.x,r.y,r.r*(.5+.5*p),0,6.283);ctx.stroke()})
  for(const p of B.parts){
    if(solid3&&p.stuck)continue;
    const contact=ctx.__tape&&Clash.sparks.get(p);
    if(contact){
      if(contact.h==null&&B.t-contact.at<.05)continue;
      if(contact.h!=null){
        const k=Math.max(0,1-.05/Math.max(.05,.35-p.life));
        const x=contact.x+contact.dx+(p.x-contact.x)*k,y=contact.y+contact.dy+(p.y-contact.y)*k;
        layUp(contact.h,()=>{
          ctx.save();effectTransform(x,y,worldEffectScale(),0,contact.h);
          ctx.fillStyle=p.c;Guard3D.spark(ctx,x,y,p.vx,p.vy,p.life);ctx.restore()
        });
        continue
      }
    }
    ctx.save();effectTransform(p.x,p.y);if(p.stuck){const x=Math.round(p.x),y=Math.round(p.y);ctx.globalAlpha=Math.min(1,p.life*2);ctx.fillStyle='#c9b48a';ctx.fillRect(x-p.stuck,y-3,1,2);ctx.fillRect(x-2*p.stuck,y-5,1,2);ctx.fillStyle='#e8e4d0';ctx.fillRect(x-3*p.stuck,y-6,1,1);ctx.globalAlpha=1;ctx.restore();continue}
    if(BREATH_EMBERS.has(p)){ctx.globalCompositeOperation='lighter';ctx.fillStyle=fireAge(Math.min(1,p.life*2.2));fxDot(p.x,p.y,p.life>.25?1:.6)}// (a dragon's sparks, embers: fire.js)
    else{ctx.fillStyle=p.c;ctx.globalAlpha=Math.min(1,p.life*5);fxChip(p.x,p.y,1.1,p.vx+p.life*16,'rgba(255,255,255,.3)')}ctx.restore()}
  vfxAir();stateFxAir();heroFxAir();UniqueFx.air();skillFxAir();bossFxAir();WorldCombat.drawRewards();// (sparks, glows, embers, flying blood: vfx.js)
  drawOrderPins();// (over where your men are going, the map's gold pointer: ui/orderpaths.js)
  if(B.delve)B.delve.draw();// (a dungeon's chest and carvings: battle/delve.js)
  if(DROPS.on)BattleDrops.of(B).draw();// (what falls: its dots and the icons on the ground, battle/drops.js)
  // (a number pops up big and settles; at the battle's scale, never too big nor too small on the screen: sprites.js floatTxt; laid out
  //  clear of each other and of the groups' plates (hudT: their frame), a cast's name one a caster: vfx.js drawFloats)
  drawFloats(hudT);
  ctx.restore();
  IndividualHealth.battle();if(B.world)WorldFlags.draw(G.cam);
  battleTargetFeedback.drawTarget();
  drawFogGhosts();if(!B.delve?.calm){drawUnitIcons();drawGroupHealth();namePlates()}// (the fog's ghosts, where enemy groups were last seen; each group's type, health, morale and weaknesses, over it, the same size at any zoom: ui/moraleicons.js; its health of what it began with, a bar standing by it: battlehud.js; the leaders' name plates over those: sprites.js)
  }finally{if(g3){World3D.unlay(g3);World3D.raise()}}// (a fight in 3D: the field's drawing put where its points are, world3d.js)
  if(f3){ctx.save();ctx.setTransform(scrT);ctx.scale(V.w/VW,V.h/VH);WeatherArt.draw(B.env&&B.env.w,VW,VH);ctx.restore()}// (its weather over it, in the screen's place)
  // the HUD at the screen's scale over the zoomed-out field
  ctx.save();ctx.scale(V.w/VW,V.h/VH);
  if(B.world)WeatherArt.drawMap();// (a battle on the map: its weather over the field, under the HUD)
  drawHeroHud();// (the minimap follows in the final GUI pass)
  if(B.over){txt(B.stalemate?'DISENGAGED':B.hunt?'HUNT OVER':B.retreat?'WITHDRAWN':B.win?'VICTORY':'DEFEAT',VW/2,VH/2,B.win?'#e8b94a':B.retreat?'#6fa8e0':'#e0605a','center')}
  ctx.restore();
  calloutFrame();// (the banners for the big moments, over the field: battlehud.js)
  SiegeFronts.frame();// (an assault's fronts, their marks over the field: battle/siegefronts.js)
}
// (the canvas's width on the page, CSS px, read as the frame begins, before the HUD's sync writes to the page: read after those, it
// made the browser lay the page out again mid-frame, a phone's battle frame a ms or more (gfx/worldui.js EnemyDifficulty's scale))
// (FRAME_CSS: what a frame reads of the page once and keeps while it draws: the canvas's width; the safe insets (frameInsets: asked
//  some 80 times a frame by the minimap's place, each asking making the page's whole style as text, 0.26 MB a frame, by the
//  allocation profile of 2026-11-29; out of a frame, read afresh as before))
const FRAME_CSS={w:0,live:false,safe:null};
const frameInsets=()=>FRAME_CSS.live?FRAME_CSS.safe||(FRAME_CSS.safe=safeInsets()):safeInsets();
// (as it ends, the HUD's next part: what its tick left to the frames after it, ui/hud.js HudTick)
function frame(){FRAME_CSS.live=true;FRAME_CSS.safe=null;try{frameDraw()}finally{FRAME_CSS.live=false}HudTick.rest()}
function frameDraw(){FRAME_CSS.w=cv.clientWidth;
  {const sc=document.getElementById('screen');if(sc&&sc.dataset.mode!==G.mode){sc.dataset.mode=G.mode;updateHint();hideTip()}}
  window.mobileWorldHud?.sync();window.mobileBattleHud?.sync();window.campaignHud?.sync();
  // (loading: the overlay over the last frame, nothing drawn under it, so no effect draws a random number meanwhile: ui/loading.js)
  if(G.mode==='loading'){if(typeof loadingFrame==='function')loadingFrame();return}
  const bat=B&&(G.mode==='battle'||G.mode==='esc'&&G.esc&&G.esc.mode==='battle'),map=!bat||!!B?.world;
  // (a battle: the field's height, the screen's shape, drawn sharp at the screen's own pixels, V.k a view px (core.js bview); the
  // world map: the screen's own pixels, VS a game pixel: core.js; the map's zoom only on the map: core.js MAPZOOM)
  if(map!==MAPZOOM.map){MAPZOOM.map=map;if(MAPZOOM.z||MAPZOOM.out||MAPZOOM.auto!==MAPZOOM.s0)fitScreen()}
  MapCam.frame(map);// (the map's zoom a step on, its canvas stretched between two stops: world/worldcamera.js)
  if(bat&&B.world){BVW=VW;BVH=VH}const V=bat&&!map?bview():null;setRes(map?VW*VS:V?V.cw:VW,map?VH*VS:V?V.ch:VH,map?VS:V?V.k:1);
  ctx.save();if(CVS!==1)ctx.scale(CVS,CVS);
  {const s=shakeView(bat);if(s)ctx.translate(Math.round(s.x*CVS)/CVS,Math.round(s.y*CVS)/CVS)}// (a blow's shake, a charge's jolt, on whole canvas px: drawn only, vfx.js)
  if(bat){const z=heroZoom();if(z!==1){const w=ctx.canvas.width/2/CVS,h=ctx.canvas.height/2/CVS;ctx.translate(w,h);ctx.scale(z,z);ctx.translate(-w,-h)}}// (the finisher's zoom-punch about the middle: herofx.js)
  if(bat){if(!World3D.holds())drawBattle();if(B.hudWait){B.hudWait=false;bbar.hidden=false}}// (its HUD shown with its first frame: setup.js present)
  else if(G.mode==='title'){ctx.fillStyle='#0b0d14';ctx.fillRect(0,0,VW,VH);if(World3D.plainMap)drawWorld()}// (the menu covers it: nothing drawn for it in the 3D game)
  else if(!FarView.frame()&&!World3D.frame()&&!World3D.holds())drawWorld();// (the camera afar: the paper map, gfx/farview.js; the land in 3D, gfx/world3d.js, or the wait for it; flat only where it cannot be)
  ctx.restore();if(bat)heroFlashDraw();
  if(map)WorldCombat.drawAfterglow();
  if(!bat)HighCommand.draw();// (your armies seen from above, their ways: ui/highcommand.js)
  if(bat){ctx.save();if(CVS!==1)ctx.scale(CVS,CVS);if(B.world)drawWorldMini(vis());else drawFieldMini();ctx.restore()}
  if(typeof drawTouchHold==='function')drawTouchHold();
  if(typeof drawMapHold==='function')drawMapHold();// (the map's click-and-hold progress, in screen pixels: ring.js)
}
