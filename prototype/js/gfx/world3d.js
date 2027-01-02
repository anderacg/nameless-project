'use strict';
const PACE_AT={map:'on the map',fight:'in a fight'};
const World3D={
  state:WORLD3D.on?'wait':'off',V:null,tape:null,
  // (a pace to each scene, the one being drawn the pace read: view3d.js WORLD3D.pace)
  paces:{map:new Pace3D(),town:new Pace3D(),fight:new Pace3D()},where:'map',
  get pace(){return this.paces[this.where]},
  // (the picture's px a px of the screen's canvas: the setting's (WORLD3D.res), the pace's if that is lower)
  scale(){const r=WORLD3D.res[prefGet('res3d')];return Math.min(this.pace.get('scale'),r||Math.min(1,WORLD3D.fine/VS))},
  // (its line in the frame timings, ui/frameprof.js: the picture's px, the setting, the pace's step and its last step, down or up: how
  //  long ago, where, and the ms a frame then; and how long till it tries a step up)
  note(){
    const V=this.V;if(!this.live()||!V?.cv)return null;
    const {width,height}=V.cv,i=V.r?.info,L=this.pace.last,due=this.pace.due();
    const line='3D '+width+' x '+height+' px ('+prefGet('res3d')+', '+Math.round(this.scale()*100)+'%), pace step '+this.pace.lv+' of '+WORLD3D.pace.steps.length+(L?' ('+(L.up?'up ':'down ')+agoText(performance.now()-L.at)+' ago '+L.where+', '+L.ms+' ms a frame'+(due===null?'':'; up after '+agoText(due)+' of even frames')+')':'')+', shadows '+(this.shadows()?this.rounds()?'on, people\'s static':'on':'off');
    const tagged=this.tape?.units?.surfaces;
    return i?line+'\nMain view '+i.render.calls+' draws, '+i.render.triangles+' triangles, '+i.memory.textures+' textures loaded'+(tagged?'\nUnit atlas 64 KiB, '+tagged+' tagged':''):line
  },
  // (a frame of a scene drawn: its pace kept; a step taken, told (what it changes is read where it is used: View3D fit, sunAt, men,
  //  stops); a step down, and 60 frames a second tried again if 30 was held: core/time.js)
  paced(at){this.where=at;const p=this.pace;if(!p.tick(performance.now(),PACE_AT[at]))return;console.info('3D view: pace step',p.lv,PACE_AT[at]);if(!p.last.up)Time.retry()},
  // (the shadows drawn: the sun's and the moon's map, the people's own, the flat ones laid under them. Off by the setting (Settings →
  //  Graphics "Shadows", PREFS shadows3d; the owner, 2026-12-17: "add ability to disable shadow in settings") or WORLD3D.shade.on)
  shadows(){return WORLD3D.shade.on&&prefGet('shadows3d')},
  // (and the people's: long ones, by the sun, the moon and the lamps (casts), or a round dark under each that stays (rounds): Settings
  //  → Graphics "People's shadows", PREFS men3d)
  casts(){return this.shadows()&&WORLD3D.shade.men.on&&prefGet('men3d')!=='static'},
  rounds(){return this.shadows()&&WORLD3D.shade.men.on&&prefGet('men3d')==='static'},
  // (drawing the map; near: still drawn though the camera is going afar, its picture fading into the paper map: farview.js frame)
  live(){return this.state==='ready'&&(this.near||!MapCam.afar)},near:false,
  // (the flat map's painters at work: the 2D view, or a browser with no 3D)
  get plainMap(){return !WORLD3D.on||this.state==='off'||this.state==='idle'},
  // (the view the camera's buttons turn: the map, a fight on the map or off it drawn in 3D; all one camera
  //  (View3D yaw and pitch); the owner, 2026-12-14, of the buttons in fights: "yes")
  turns(){if(!this.live())return false;const m=G.mode;
    return m==='world'||m==='battle'&&!!B&&(!!B.world||!!(this.F3&&this.F3.on))},
  // Keep the renderer between visits. A pending library load never overrides a newer setting.
  set(on){
    WORLD3D.on=on;
    if(!on){
      if(this.state==='wait')this.state='off';
      if(this.state==='ready')this.state='idle';
      if(this.V)this.V.cv.style.display='none';
    }else if(this.state==='idle'){
      this.state='ready';this.V.cv.style.display='';
    }else if(this.state==='off'){
      this.state='wait';this.boot()
    }
  },
  boot(){
    if(this.state!=='wait'||!WORLD3D.on)return;
    this.state='loading';
    if(!this.keyed){
      this.keyed=true;this.keys();
      if(WORLD3D.asked&&!/[?&]menu\b/.test(location.search)){
        const go=setInterval(()=>{
          if(typeof G==='undefined'||G.mode!=='title'||typeof begin!=='function')return;
          clearInterval(go);begin(WORLD3D.bg,Object.assign({},WORLD3D.small))
        },300)
      }
    }
    // (the library fetched once, whoever asks first: the 2D view's captures too, gfx/spritebake.js Lib3D)
    Lib3D.load(()=>this.loaded(),()=>this.fail('its library did not load'))
  },
  loaded(){
    if(!WORLD3D.on){this.state='off';return}
    try{this.make();this.state='ready'}
    catch(e){console.error('3D view',e);this.fail(e.message)}
  },
  fail(why){
    this.state='off';
    this.V?.r.dispose();this.V=null;document.getElementById('world3d')?.remove();
    if(!WORLD3D.on)return;
    const say=()=>WORLD3D.on&&this.state==='off'&&typeof toast==='function'&&toast('This browser could not start the game\'s 3D view ('+why+'), so a plain flat map is shown. Closing other tabs or updating the browser may help.');
    if(typeof G!=='undefined'&&G.mode==='world')say();else setTimeout(say,8000)
  },
  // (the view on its way: its library loading, or its context lost and not yet back. Nothing is drawn in its place but a dark screen
  //  that says so (WORLD3D.hold), never the flat map: render.js frameDraw, drawBattle; the title, its own picture over it, waits for none)
  coming(){return WORLD3D.on&&(this.state==='wait'||this.state==='loading'||this.state==='lost')},
  holds(){
    this.retry();if(!this.coming()){this.heldAt=0;return false}
    const H=WORLD3D.hold,now=performance.now(),d=dprOf();this.heldAt=this.heldAt||now;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=H.bg;ctx.fillRect(0,0,cv.width,cv.height);
    if(now-this.heldAt>H.after){ctx.fillStyle=H.ink;ctx.font='600 '+15*d+'px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(H.say,cv.width/2,cv.height/2)}
    ctx.restore();return true
  },
  // (resolves once it is up, or cannot be: a loading screen's step, ui/loading.js; nothing to wait for: undefined)
  ready(){if(!WORLD3D.on||this.state!=='wait'&&this.state!=='loading')return;if(this.state==='wait')this.boot();
    return new Promise(r=>{const t=setInterval(()=>{if(this.state!=='loading'){clearInterval(t);r()}},30)})},
  // (once, the first frame on the map: how to turn it)
  hint(){if(this.hinted||typeof toast!=='function')return;this.hinted=true;const touch=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
    toast(touch?'Camera, beside Speed, turns and tilts the map; so do two fingers, twisted or slid up and down.':'[ and ] turn the map, ; and \' tilt it, Home faces north, or use Camera, beside Speed.')},
  // (let go near north: exactly north, its tilt left as it is)
  snap(){const V=this.V;if(V&&Math.abs(V.yaw)<WORLD3D.snap)V.yaw=0},
  // (a part of the frame timed while the frame timings are on, its row there "3D ..." (ui/frameprof.js; the owner's phone, 2026-12-18:
  //  a frame's draw 9 to 10 ms and no telling of what); meter: each picture sent to the graphics chip timed too, the two calls that
  //  send one wrapped once as the view is made)
  timed(name,f){return typeof FRAMEPROF!=='undefined'&&FRAMEPROF.on?FrameProf.time('3D '+name,f):f()},
  meter(gl){for(const k of ['texSubImage2D','texImage2D']){const f=gl[k];gl[k]=function(){return World3D.timed('pictures sent',()=>f.apply(gl,arguments))}}},
  /* (its context lost (WORLD3D.lost; the review of 2026-12-20: nothing listened, and the view stood black till the page was loaded
     again): a dark screen that says so (live false, holds), the view's canvas hidden; given back, or not after a while of the page in view (frame), all
     of it made again on a new canvas, as it was first (make), what a fight on a field of its own drew made again when next asked.
     A canvas no longer the view's is not listened to) */
  watch(c){c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lose(c)});c.addEventListener('webglcontextrestored',()=>{if(this.V&&c===this.V.cv)this.again()})},
  // (told before the browser's event: a frame drawn on a lost context fails in the library (a shader's log read as null))
  gone(){const V=this.V;if(this.state==='ready'&&V&&V.r.getContext().isContextLost())this.lose(V.cv);return this.state==='lost'},
  lose(c){if(!this.V||c!==this.V.cv||this.state!=='ready'&&this.state!=='idle')return;this.state='lost';this.lostAt=performance.now();c.style.display='none';console.warn('3D view: context lost')},
  retry(){if(this.gone()&&WORLD3D.on&&document.visibilityState==='visible'&&performance.now()-this.lostAt>WORLD3D.lost.wait)this.again()},
  again(){if(this.state!=='lost')return;const old=this.V;this.V=null;this.F3=null;this.stds=null;this.lampQ=null;this.holesF=null;try{old.r.dispose()}catch(e){}old.cv.remove();
    try{this.make();this.state=WORLD3D.on?'ready':'idle';if(!WORLD3D.on)this.V.cv.style.display='none';console.info('3D view: made again')}catch(e){console.error('3D view',e);this.fail(e.message)}},
  make(){const V=this.V=new View3D();this.watch(V.cv);this.meter(V.r.getContext());this.tape=new Tape();this.tape.fades=true;this.tape.hero=new Hero3D(V);this.tape.units=new Units3D(V);this.otape=new Tape();this.fires=new Fire3D(V);this.harbor=new Harbor3D(V);this.wagons=new Wagons3D(V);this.siege=new Siege3D(V);this.roadside=new Roadside3D(V);this.graves=new Graves3D(V);this.crowd=new ArenaCrowd3D(V);this.outposts=new Outposts3D(V);this.ground=new Ground3D(V);this.lots=new Lots3D(V);this.stood=new Stood3D(V);this.yards=[];this.walls=new Walls3D(V,V.veilU);this.gates=new Gate3D(this.walls);this.bridges=new Bridges3D(V);this.moats=new MoatDecks3D(V);this.flat=new Flat3D(V);this.marks=new Marks3D(V);this.under=new Under3D(V);this.veil=new Veil3D(V);this.known=new Known3D(V);
    this.still=new Sheet3D(V,'still');this.movers=new Sheet3D(V,'movers',{xray:true,cast:true});this.waters=new Sheet3D(V,'waters',{soft:true});
    this.movers.models=[this.tape.units,new RotorShade(V,V.scene)];this.rays=new SunRays3D(V);this.loot=new LootLight3D(V);this.shots=new Missiles3D(V)},
  // (what it made and no longer shows given up: core/letgo.js)
  tidy(now){this.walls?.tidy(now)},
  // (a step of the view by by rad, the keys' and the camera's buttons' (ui/hud.js ViewPad): turned left or right, from higher or
  //  lower (a smaller step: WORLD3D.tiltKey), or north again at its highest tilt; snapped to north when near it, unless still held)
  cam(k,by=WORLD3D.key,snap=true){const V=this.V,W=WORLD3D;if(!V)return;if(k==='left'||k==='right')V.yaw=yawIn(V.yaw+(k==='right'?by:-by));
    else if(k==='up'||k==='down')V.pitch=clamp(V.pitch+(k==='down'?-by:by)*W.tiltKey,W.tilt[0],W.tilt[1]);else if(k==='north'){V.yaw=0;V.pitch=W.tilt[1]}if(snap)this.snap()},
  // (the ground's step under a step of the screen: View3D ground; as the screen's own where no view of its turns)
  groundDelta(x,y){return this.turns()?this.V.ground(x,y):{x,y}},
  // (which way the view looks on the land, rad clockwise from north: the minimap's compass, ui/campaignhud.js)
  looks(){const d=this.groundDelta(0,-1);return Math.atan2(d.x,-d.y)},
  // (where a holding's notice board stands in this view now, its foot on the ground; none in 2D, or while its hall is not drawn: the
  //  board's own badge, world/holdspots.js)
  boardAt(t){return this.live()&&this.lots&&this.lots.boards.get(t)||null},
  // (what two fingers on the view are at: '' none or no 3D view, wait, tilt, move: keys)
  hands(){return ''},
  keys(){
    // (in a fight [ and ] are its speed (ui/input.js), so , and . turn it there)
    const K={'[':'left',']':'right',';':'down',"'":'up',Home:'north'},F={...K,'[':null,']':null,',':'left','.':'right'};
    const active=()=>this.turns()&&!G.modal;
    addEventListener('keydown',e=>{
      if(!active()||/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))return;
      const k=(G.mode==='battle'?F:K)[e.key];if(!k)return;
      this.cam(k);e.preventDefault()
    });
    let drag=null;
    cv.addEventListener('pointerdown',e=>{
      if(e.button!==1||!active()||e.shiftKey&&G.mode==='battle')return;// (Shift with it in a fight: pans, ui/input.js)
      e.preventDefault();e.stopImmediatePropagation();
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:this.V.yaw,pitch:this.V.pitch}
    },true);
    addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      if(!active()){drag=null;return}
      const W=WORLD3D;
      this.V.yaw=yawIn(drag.yaw-(e.clientX-drag.x)*.006);
      this.V.pitch=clamp(drag.pitch+(e.clientY-drag.y)*.004,W.tilt[0],W.tilt[1])
    });
    const finish=e=>{if(drag&&drag.id===e.pointerId){drag=null;this.snap()}};
    addEventListener('pointerup',finish);addEventListener('pointercancel',finish);
    addEventListener('blur',()=>{drag=null;two=null});
    /* two fingers on a phone: twisted, they turn the map as they pinch and pan it; slid up or down together, they tilt it. The first
       WORLD3D.slide px tell which (hands), and it is that till they lift (the owner, 2026-12-25: "Revisit zooming in battle and camera
       panning": a slide both tilted and panned, and a pinch tilted) */
    let two=null;this.hands=()=>two?two.how||'wait':'';const pts=e=>[e.touches[0],e.touches[1]],ang=p=>Math.atan2(p[1].clientY-p[0].clientY,p[1].clientX-p[0].clientX),mid=p=>(p[0].clientY+p[1].clientY)/2,midX=p=>(p[0].clientX+p[1].clientX)/2,span=p=>Math.hypot(p[0].clientX-p[1].clientX,p[0].clientY-p[1].clientY),o={passive:true,capture:true};
    addEventListener('touchstart',e=>{if(e.touches.length===2&&active()&&e.touches[0].target===cv&&e.touches[1].target===cv){const p=pts(e);two={how:'',a:ang(p),m:mid(p),x:midX(p),d:span(p),yaw:this.V.yaw,pitch:this.V.pitch}}else two=null},o);
    addEventListener('touchmove',e=>{if(!two||e.touches.length!==2||!active())return;const W=WORLD3D,p=pts(e),past=(v,k)=>Math.sign(v)*Math.max(0,Math.abs(v)-k);let d=ang(p)-two.a;d=Math.atan2(Math.sin(d),Math.cos(d));
      if(!two.how){const my=Math.abs(mid(p)-two.m),mx=Math.abs(midX(p)-two.x),s=Math.abs(span(p)-two.d);if(Math.max(my,mx,s)<W.slide&&Math.abs(d)<W.twist)return;two.how=my>=W.slide&&mx<my*.6&&s<my*.6?'tilt':'move'}
      if(two.how==='move')this.V.yaw=yawIn(two.yaw-past(d,W.twist));else this.V.pitch=clamp(two.pitch+past(mid(p)-two.m,W.slide)*W.tiltPx,W.tilt[0],W.tilt[1])},o);
    addEventListener('touchcancel',()=>{two=null},o);
    addEventListener('touchend',e=>{if(two&&e.touches.length<2){two=null;this.snap()}},o)},
  at(p){return this.V.at(p)},
  // (where the point of the 2D map drawn at (x, y), its px (a thing's foot up by its lift), is on the screen in 3D, game px: for what
  //  is on the screen at all, the marks at its edge and what the pointer is on; null in 2D)
  // (how many px over its foot a picture shows what stands u high on a model: the pictures keep their px, the models' heights do
  //  not (View3D rise): a flag drawn on its roof, structures.js)
  high(u){return u*this.V.rise},
  scr(x,y){if(!this.live()||!this.V||!this.V.P)return null;const q=this.V.P(x,y);return{x:q[0],y:q[1]}},
  // (a fight on a field of its own in 3D: its frame, or false (drawn in 2D): render.js drawBattle)
  field(V,Cz){if(this.gone()||!this.live()||this.fieldOff||!B||B.world){if(this.F3)this.F3.on=false;return false}this.paced('fight');try{return(this.F3||(this.F3=new Field3D(this.V))).frame(V,Cz)}catch(e){console.warn('3D view: field',e);this.fieldOff=true;CAM_WIDE=null;if(this.F3)this.F3.on=false;return false}},
  // (in a fight in 3D, the field's ground under a point of the screen, and where a field point shows as the fight is drawn: the
  //  2D place moved as lay moves it (battle/camera.js toField, fromField; null else). While drawing under lay, the 2D place)
  fieldAt(p){if(!this.live()||!B||G.mode!=='battle')return null;if(B.world){const m=this.at(p),w=B.world;return m?{x:(m.x-w.x0)*w.scale,y:(m.y-w.y0)*w.scale}:null}return this.F3&&this.F3.on?this.F3.at(p):null},
  fieldTo(p){const P=!this.laying&&this.fightP();if(!P)return null;const c=bcam(),q=P((p.x-c.x)*c.z,(p.y-c.y)*c.z);return{x:q[0],y:q[1]}},
  // (where a mark drawn at (X, Y) of the fight's screen, u over its foot, shows in 3D (layUp): for what is clicked; null in 2D)
  shown(X,Y,u=0){const P=this.fightP();if(!P)return null;const q=P(X,Y+u);return{x:q[0],y:q[1]-u}},
  fightP(){if(!this.live()||!B||G.mode!=='battle')return null;if(B.world)return(X,Y)=>this.V.P(X+G.cam.x,Y+G.cam.y);return this.F3&&this.F3.on?this.F3.P:null},
  // (north at the view's own pitch, a height shown a px a px (WORLD3D.real 0): the 2D map's labels and marks lie where the 3D
  //  map's things are; with a height shown less, not on raised ground, so each is put through the camera then)
  square(){return Math.abs(this.V.yaw)<.01&&Math.abs(this.V.pitch-WORLD3D.pitch)<.01&&this.V.rise>.99},
  // (the doors and the gates that swing, by the real clock: gfx/doors3d.js, gates3d.js; world/doorstep.js)
  hinges(){const now=performance.now(),dt=Math.min(.1,(now-(this.hung||now))/1000);this.hung=now;DoorStep.step(dt);Door3D.step(dt);this.gates.step(dt);Hitch3D.step(this)},
  frame(){if(this.state==='wait')this.boot();this.retry();if(!this.live())return false;this.hint();this.paced('map');this.hinges();
    const V=this.V,F=new WorldFrame(),cam=F.cam,M=WORLD3D.margin,real=WORLD3D.light.real;let x0=cam.x-M,y0=cam.y-M,x1=cam.x+VW+M,y1=cam.y+VH+M;
    // (the hour's light before the sun is laid: the sun and the moon on their way, the sky's light; else the fixed sun)
    const sk=real?V.sky(V,Clock.frac,darkness()):V.night(0);V.place();
    // (and all the camera sees, turned or tilted low: more than the 2D window and its margin on a tall screen; the owner, 2026-12-15,
    //  "It should load anything before camera reach")
    const focus=V.seen(WORLD3D.seen.flat,false);
    if(focus){
      x0=Math.min(x0,focus.x);y0=Math.min(y0,focus.y);
      x1=Math.max(x1,focus.x+focus.w);y1=Math.max(y1,focus.y+focus.h)
    }
    const all={x:x0,y:y0,w:x1-x0,h:y1-y0},T=(n,f)=>this.timed(n,f);
    T('land ahead',()=>{WorldArt.stream3D(all,focus||all);this.ground.sync();this.lots.sync(x0,y0,x1,y1);this.walls.sync(x0,y0,x1,y1)});
    const fb=V.seen(WORLD3D.seen.flat)||all,sb=V.seen(WORLD3D.reach/WORLD3D.fine)||all;this.ground.rows(sb);
    // (none of it in your sight, the camera moved off over land you only remember: no shadow is read there (view3d.js SEEN_GLSL), so
    //  the sun's map is left as it is: View3D place, the frame after)
    {const S=CHEAT.noFog||!VIEW_SEEN.on?null:yourSight(F.V);V.blind=!!S&&(all.x>S.x1+S.rm||all.x+all.w<S.x0-S.rm||all.y>S.y1+S.rm||all.y+all.h<S.y0-S.rm)}
    // everyone (their lights and names queued as they draw), what lies flat and lives on the ground, then the fog and the night over it
    T('figures',()=>this.figures(F,fb));
    Water3D.tick(performance.now());Build3D.tick(performance.now(),Weather.sample((x0+x1)/2,(y0+y1)/2,this.wxMix||(this.wxMix=new Float64Array(WEATHER_KINDS.length))));
    T('ground life',()=>{this.bridges.sync(x0,y0,x1,y1);this.moats.sync(x0,y0,x1,y1);this.flat.sync(F,fb);this.marks.sync(this.flat.lb);this.under.sync(sb)});
    T('fog and night',()=>{const a=this.veil.sync(F,sb,real);this.known.sync(F,sb);this.lamps(F,real?a:0);this.lots.night(a);this.stood.night(a)});
    // (a place's window just opened: its picture taken of the scene as it stands, before the frame's own: gfx/placepics.js)
    T('picture drawn',()=>{V.men(this.movers,V.sun,V.o,1);this.rays.hide();this.loot.hide();PlacePic.frame(V,all);this.rays.sync(focus||all,sk,this.wxMix);this.loot.sync(real?darkness():0);V.render()});
    // the map's own canvas: clear, then what the 2D map draws over its scene, each call where its point is in 3D, then its minimap
    ctx.clearRect(-2,-2,VW+4,VH+4);F.nPlace=this.nPlace;
    T('names and marks',()=>{this.over(F,()=>{F.flyers();if(!B?.world)F.squares();F.weather()});
      if(!B?.world)drawSafe(()=>WeatherArt.drawMap());
      this.over(F,()=>{if(GRID.on||G.place)F.grid();F.pass('over')});
      F.pass('mini')});this.raise();return true},
  /* (the frame's lights (LIGHTQ, queued as the entries drew: fire.js, nightlights.js) as lamps where they stand, by the darkness a:
     each in your sight, as strong and as far-reaching as the 2D light map has it (nightlights.js NightMap: its flicker, a lit
     building's pool smaller), over the ground under it (its g px, or lamps.up); none by day. A building laid as a model is lit
     from its windows (light.win; buildings3d.js windowLamps), not by its one light before its door; a site's windows too) */
  lamps(F,a){const V=this.V,L=WORLD3D.light.lamps,W=WORLD3D.light.win.on,M=NIGHT_SKY.map,G=FLAMES.glow,t=fireTime(),out=this.lampQ||(this.lampQ=[]);let n=0;
    if(a>0)for(const q of LIGHTQ){const X=q.x+F.cam.x,Y=q.y+F.cam.y;if(!inSight(q.point?.x??X,q.point?.z??Y)||W&&q.lot&&this.lots.lit(q.lot))continue;const k=q.k??fireNoise(t*1.4,q.id??q.x),g=q.g??L.up,d=q.point?0:depAt(X,Y+g),o=out[n]||(out[n]={});n++;
      o.x=q.point?.x??X;o.y=q.point?.y??d-Y;o.z=q.point?.z??d;o.r=Math.max(2,q.r)*(q.w?M.room.pool/M.pool:1)*L.reach;o.s=Math.min(1,a*M.lift*(q.s??1));o.f=(.85+.3*k)*(1+(q.p??G.pulse)*(2*k-1));o.c=null;o.d=null}
    if(a>0&&W){n=this.lots.lamps(out,n,a);n=this.stood.lamps(out,n,a)}
    out.length=n;const mid=MapCam.mid,got=V.setLamps(V.veilU,out,mid.x,depAt(mid.x,mid.y));V.stops(V.scene,V.veilU,V.o,1,VW,VH,this.holesF||(this.holesF=()=>this.holes()));return got},
  // (the gateways of the rings laid, for what stops a lamp (View3D stops): each gate's tile at its ground's height, its
  //  opening's top and its gatehouse's over that (gateTops: the plan's px half the map's); none of a holding whose gates are
  //  shut (TownWall shutTo))
  holes(){const out=[];if(typeof TownWall==='undefined')return out;for(const t of this.walls.rings.keys()){const r=TownWall.of(t);if(!r||TownWall.shutTo(t))continue;
      const p=r.plan,by=new Map();if(p&&p.def&&p.gates)for(const g of p.gates){const q=gateTops(p.def,g,.5);for(let y=g.y;y<g.y+g.h;y++)for(let x=g.x;x<g.x+g.w;x++)by.set(p.tile(x,y),q)}
      for(const i of r.gates){const x=i%MW,y=(i-x)/MW,L=liftAt((x+.5)*TILE,(y+.5)*TILE),q=by.get(i);out.push(q?[x*TILE,y*TILE,TILE,TILE,L,L+q[0],L+q[1]]:[x*TILE,y*TILE,TILE,TILE,L])}}return out},
  // (fn's drawing over the map recorded in the screen's game px (as the 2D map draws it, shifted by the camera's fraction), then drawn
  //  onto the map's canvas, each call moved by as far as its point has moved from the 2D map to the 3D view (View3D P): a picture or
  //  a name upright at its place, a line point by point; a fill as far as the point before it. Facing north at the view's pitch,
  //  nothing moves)
  over(F,fn){const t=this.otape,g=ctx,B0=g.getTransform();t.k=B0.a||1;t.begin(0,0);
    ctx=t.ctx;try{ctx.save();ctx.translate(-F.fx,-F.fy);fn();ctx.restore()}catch(e){console.warn('3D view: over',e)}finally{ctx=g}
    this.play(t,B0)},
  // (a fight on the map: what drawBattle draws over the field recorded as it draws it (its men stand in the figures: render.js
  //  fightEnts), then put down as the passes over the map are (P: where a point of the screen as drawn is in 3D: the map's); lay gives the canvas it took, unlay puts it back
  lay(P){const g=ctx,t=this.ftape||(this.ftape=new Tape()),B0=g.getTransform();t.k=B0.a||1;t.begin(0,0);this.B0=B0;this.layP=typeof P==='function'?P:null;ctx=t.ctx;this.laying=true;return g},
  unlay(g){ctx=g;this.laying=false;this.play(this.ftape,this.B0,this.layP)},
  // (a tape put down on the canvas, each call moved by as far as its point has moved (P, screen game px both: the map's by default))
  play(t,B0,P){const g=ctx,s=B0.a||1,cx=G.cam.x,cy=G.cam.y,V=this.V;P=P||((X,Y)=>V.P(X+cx,Y+cy));
    let dx=0,dy=0,depth=0;g.save();
    try{for(const o of t.ops){const n=o[0];if(n==='='){try{g[o[1]]=o[2]}catch(e){}continue}if(n==='save'){g.save();depth++;continue}if(n==='restore'){if(depth>0){g.restore();depth--}continue}
      if(n==='raw'){const m=o[2],r=V.rise*m[3];g.save();g.setTransform(B0);try{o[1]((x,y,h)=>{const q=P(m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*(y-fieldLift(x,y))+m[5]);return[q[0],q[1]-h*r]},m[0])}catch(e){console.warn('3D view: over the field',e)}g.restore();continue}
      const m=o[2],L=o[3],p=Tape.anchor(n,o[1]);if(L&&L.still)dx=dy=0;else if(L&&L.P===P){dx=L.d[0];dy=L.d[1]}
      else if(p||L&&L.p){const [X,Y]=L&&L.p||[m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]],u=L?L.u:0,q=P(X,Y+u);dx=q[0]-X;dy=q[1]-u-Y;if(L&&!L.free){L.d=[dx,dy];L.P=P}}
      let e=s*(m[4]+dx)+B0.e,f=s*(m[5]+dy)+B0.f;if(Math.abs(s*m[0]-1)<1e-6&&!m[1]&&!m[2]){e=Math.round(e);f=Math.round(f)}
      g.setTransform(s*m[0],s*m[1],s*m[2],s*m[3],e,f);try{g[n](...o[1])}catch(x){}}}
    finally{while(depth-->0)g.restore();g.restore()}},
  // (the map's entries, drawn onto the tape each about its foot and stood there: those that stand on one sheet (kept while they do
  //  not change: told by where they stand), those that move on another (told by their tape's sum: Tape sum); a building laid in 3D draws only its flag, its fire and its lights. Their names, bars,
  //  tags and lights queued as in the 2D map (txt: TXTQ, the places' first), for the passes over the map and the veil)
  figures(F,bounds){const {ents,cam}=F,t=this.tape,K=WORLD3D.reach,was=ctx,lot=drawLot,watch=WallWatch.draw,rot=drawRotors,dp=depthPic,cast=this.casts();t.hero.begin();t.units.begin();this.loot.begin();this.stood.begin();this.fires.begin(fireTime(),cam);this.yards.length=0;
    TXTQ=[];TXTQ.ctx=F.scr;TXTQ.lo=t.ctx;LIGHTQ=[];BANNERQ=[];PLAQUEQ=[];WDEPTH.pics.length=0;PEN_ENTS.length=0;
    WorldFlags.begin(cam);WorldFlags.collect=false;// (no flags a second time over the figures, structures.js WorldFlags: here each stands in its place, behind what is nearer)
    EnemyDifficulty.anchors.clear();IndividualHealth.anchors.clear();
    this.harbor.begin(this.lots.ports,this.fires.t);
    this.harbor.ferries.draw(this.harbor,bounds);this.wagons.begin();this.siege.begin();this.roadside.begin();this.graves.begin();this.outposts.begin(bounds,B);
    const works=RingWorks.live();
    if(works&&B.world===works.a){this.siege.fight(works,B.t);this.outposts.court(works)}
    try{bridgeEnts(ents,cam);F.everyone(this.harbor,this.outposts);estateEnts(ents,cam,F.V);for(const e of PEN_ENTS)ents.push(e);PEN_ENTS.length=0;
      if(B?.world)this.fight(ents,cam);else this.shots.hide();if(Joust.now()){const R=JoustRiders3D.of(this.V);R.ents(ents,Knack.now);R.step(Knack.now.dt||0)}}catch(e){console.warn('3D view: entries',e)}
    const list=ents.filter(e=>e.x!=null&&(e.st||e.own||e.top||inSight(e.x,e.y))).sort((a,b)=>a.y-b.y),NP=NAME_PLATE.q;let n=0;
    // (one up on a wall (wallwatch.js: py, dz) stands where his feet are in plan, dz px on to the middle of its walk, not on
    //  his depth line at the wall's foot: the owner, 2026-12-16, "Fix all still not right")
    // (the ground's lean under a mover's foot read only while its shadow is laid: cast, the shadows on (Cards3D end))
    // (each as high as its ground lifts it (liftDraw's lift): its picture stood there, its names and lights queued up by it; one on a
    //  bridge on its deck, one in water down with it: stand3; the marks over his head told so while he draws: STOOD3)
    const one=e=>{if(e.wp&&this.walls.has(e.wp)||e.lot&&!this.lots.has(e.lot)&&this.lots.waits(e.lot))return;const sx=e.x-cam.x,sy=(e.py??e.y)-cam.y,lx=e.lx??e.x,ly=e.ly??e.y,L=(e.lift??(e.wall&&typeof TownWall!=='undefined'?TownWall.liftOn(lx,ly):liftAt(lx,ly)))||0,Ld=e.fight?0:L;t.begin(sx,sy-L+Ld);const laid=e.lot&&this.lots.has(e.lot);
      if(laid){drawLot=()=>{};drawRotors=()=>{};depthPic=()=>{}}
      const lw=LIFT_NOW,nl=LIGHTQ.length,nb=BANNERQ.length,nq=NP.length,nt=TXTQ.length,s3=e.wall||e.top?null:stand3(lx,ly),se=s3?s3[0]:0,sz=s3?s3[2]:0,su=s3?this.harbor.stand(lx,ly,L,s3[1]):0;LIFT_NOW=Ld;STOOD3[0]=se;STOOD3[1]=Ld+su-sz;STOOD3[2]=su;this.now={x:e.x,y:e.y-L+Ld,up:L+su,L,footX:e.x+se,footZ:(e.py!=null?e.py+(e.dz||0):e.y)+sz,mine:e.fight?!!e.mine:!!e.own,foe:!!e.foe};
      ctx=t.ctx;try{e.f()}catch(x){}finally{ctx=was;this.now=null;LIFT_NOW=lw;STOOD3[0]=STOOD3[1]=STOOD3[2]=0;if(laid){drawLot=lot;drawRotors=rot;depthPic=dp}}
      for(let i=nt;i<TXTQ.length;i++)TXTQ[i].foot=[sx,sy-L];// (its names over its foot as the view turns: render.js labels)
      if(NP.length>nq)this.plates(NP,nq,F);if(Ld){for(let i=nl;i<LIGHTQ.length;i++)LIGHTQ[i].y-=Ld;for(let i=nb;i<BANNERQ.length;i++)BANNERQ[i].lift=Ld}
      const b=t.box;if(!b||!t.ops.length){if(t.washes&&!e.st)this.movers.washes(this.waters,t,K,{x:e.x+se,y:(e.py!=null?e.py+(e.dz||0):e.y)+sz,lift:L+su,fade:t.fade});return}b[0]=Math.max(b[0],-K);b[1]=Math.max(b[1],-K);b[2]=Math.min(b[2],K);b[3]=Math.min(b[3],K);if(b[2]<=b[0]||b[3]<=b[1])return;
      const it={x:e.x+se,y:(e.py!=null?e.py+(e.dz||0):e.y)+sz,lift:L+su,tilt:e.st||!cast?null:groundTilt(up3,lx,ly,L+su),box:b,ops:t.ops,marks:t.marks,fade:t.fade,own:e.fight?!!e.mine:!!e.own,foe:!!e.foe,sig:e.st?e.x+','+e.y+','+t.ops.length+','+b.map(v=>Math.round(v)).join(','):t.h+','+t.ops.length};const S=e.st?this.still:this.movers;S.add(it);if(t.washes)S.washes(this.waters,t,K);n++};
    // (a holding's watch as models: unit3d.js)
    WallWatch.draw=m=>{if(!t.units.watch(m))watch(m)};
    try{for(const e of list)if(e.st)one(e);this.nPlace=TXTQ.length;for(const e of list)if(!e.st)one(e)}
    finally{ctx=was;drawLot=lot;drawRotors=rot;depthPic=dp;WallWatch.draw=watch;WorldFlags.collect=false}
    if(MapCam.shows('life'))t.units.birds.air();// (the birds in the air: birds3d.js)
    this.still.end();t.units.end();this.movers.end();this.waters.end();this.stood.end();this.harbor.end();this.wagons.end();this.siege.end();this.roadside.end();this.graves.end();this.crowd.draw();this.outposts.end();WallDamage3D.effects(this.fires);this.fires.end();this.count=n},
  // (o, the entry the figures are drawing, lies with something on it to take, its glow r px: lit where it lies (gfx/loot3d.js). false: not in this view)
  lootAt(o,r){const n=this.now;return !!(n&&ctx.__tape&&this.loot?.mark(o,n.footX,n.up,n.footZ,r))},
  // (a picture with a model of its own (its maker on it, mk), about to be drawn at (X, Y) by the entry the figures are drawing, k
  //  its size, a its share shown: its model stood in its place (Stood3D), true: its picture is not to be drawn then. false in 2D,
  //  off the figures, and where it can have no model. Fading in or out, the model fades)
  model(cv,X,Y,k=1,a=1,rise=1){const n=this.now,T=n&&ctx.__tape,m=T&&T.m;if(!m||!cv||!cv.mk||m[1]||m[2]||m[0]!==m[3])return false;const f=ctx.globalAlpha*T.fade;return this.stood.put(cv,n.x+m[0]*X+m[4],n.y+m[3]*Y+m[5],k*m[0],n.up,f<.99?a*f:a,rise)},
  // (a flag about to be drawn by that entry, its pole's foot at (x, y), in sizes Q and pole px tall (structures.js drawFlag,
  //  render.js drawPoleBanner): a pole and its cloth stood in the scene instead (gfx/flags3d.js), true; across the picture's card is
  //  along the camera's right, up it a height)
  flag(b,x,y,seed,Q,pole){const n=this.now,T=n&&ctx.__tape,m=T&&T.m;if(!m||!FLAGS3D.on||!T.units||m[1]||m[2]||m[0]!==m[3]||ctx.globalAlpha<.99||T.fade<.99)return false;
    const V=this.V,e=V.cam.matrixWorld.elements,dx=(m[0]*x+m[4])*V.flip.value;T.units.flags.plant(b,Q,pole,n.footX+dx*e[0],n.up-(m[3]*y+m[5])/V.rise,n.footZ+dx*e[2],seed,m[0]);return true},
  // (a flag about to be drawn by that entry on a pole of its own at the map's (x, y), another place than the entry's foot (a
  //  camp's banner by its first tent, drawn with its fire: world/campsite.js): planted there on its own ground, true)
  flagAt(b,x,y,seed,Q,pole,up=liftAt(x,y)||0){const T=this.now&&ctx.__tape;if(!T||!FLAGS3D.on||!T.units||ctx.globalAlpha<.99||T.fade<.99)return false;T.units.flags.plant(b,Q,pole,x,up,y,seed,1);return true},
  // (where the point (x, y) drawn now, of the mark being laid (sprites3d.js layUp, layAt: one with a point of its own), will show
  //  on the view, and the px a px of its drawing is there: what a model stood in a mark's place is put by; null off a tape or a mark)
  markAt(x,y){const T=ctx.__tape,L=LAY_UP,m=T&&T.m;if(!m||!L||!L.p||!this.live())return null;const P=this.laying&&this.layP||((X,Y)=>this.V.P(X+G.cam.x,Y+G.cam.y)),q=P(L.p[0],L.p[1]+L.u);
    return{x:m[0]*x+m[2]*y+m[4]+q[0]-L.p[0],y:m[1]*x+m[3]*y+m[5]+q[1]-L.u-L.p[1],k:m[0]}},
  // (a banner or a marker about to be drawn by that mark, its picture's corner at (x, y) and k px a px of it, in look L, a its
  //  share shown: a model stood there instead (gfx/flags3d.js Standards3D: a fight's group flags, a pack's marker), true: its
  //  picture is not to be drawn then. Seen by the camera the mark is laid for: a field's own, else the map's. False in 2D)
  standard(x,y,k,L,a,seed){if(typeof STANDARDS3D==='undefined'||!STANDARDS3D.on)return false;const p=this.markAt(x,y),F=this.laying&&this.layP?this.F3:null;if(!p)return false;
    try{return(this.stds||(this.stds=new Standards3D(this.V))).put(F?F.cam:this.V.cam,F?F.vw:VW,F?F.vh:VH,p.x,p.y,k*p.k,L,a,seed)}catch(e){console.warn('3D view: standard',e);return false}},
  // (the standards put since the last time, drawn over the scene: after a pass of the map's marks, after a fight's)
  raise(){if(this.stds)try{this.stds.raise()}catch(e){console.warn('3D view: standards',e)}},
  // (a yard's picture about to be drawn at (X, Y) by that entry, w by h: laid flat on the ground instead (Flat3D), true)
  yard(cv,X,Y,w,h){const n=this.now,T=n&&ctx.__tape,m=T&&T.m;if(!m||m[1]||m[2])return false;this.yards.push({cv,x:Math.round(n.x+m[0]*X+m[4]),y:Math.round(n.y-n.L+m[3]*Y+m[5]),w:w*m[0],h:h*m[3]});return true},
  // (is a picture's model standing at its corner (map px): its entry draws only what is not its model then)
  laid(cv,x,y,k=1){return this.live()&&!!cv.mk&&!!this.stood&&this.stood.has(cv,x,y,k)},
  // (a fight on the map's men, mounts, obstacles and fallen, among the map's own: each drawn under the field's transform in the
  //  sheet's px (as drawBattle draws it), already up by its ground (fight: stood at its foot, not lifted again))
  // (a leader's name plate queued in the sheet's px (sprites.js namePlate) put in the screen's, as the fight draws them: render.js
  //  namePlates, under unlay)
  plates(Q,i,F){const N=NAME_PLATE,s=ctx.getTransform().a||1,k=this.tape.k,w=FRAME_CSS.live?FRAME_CSS.w:cv.clientWidth,r=w&&cv.width?w/cv.width:1;
    for(;i<Q.length;i++){const p=Q[i];p.x=(p.x/k-F.fx)*s;p.y=(p.y/k-F.fy)*s;p.S=Math.round(Math.max(N.min,Math.min(N.max,p.S*r*s/k))/r)}},
  // (its men drawn whatever your sight of the map (own); yours (mine) and the foes you see (foe) shown where trees or land hide
  //  them, each in its tint (Sheet3D xray); the fallen and what stands on the field not)
  // (where man e of the fight is drawn: on the ground, off the piers and walls he is pressed to (footgrid.js room: r px round a man, a mount), the
  //  fallen (low: not on a wall) where they fell so)
  ROOM:{foot:1.2,mount:2},
  room(e,man){const o=e.id,w=B?.works;if(e.low)return FootGrid.room(e.wx,e.y,this.ROOM.foot);if(man&&w?.walked?.(o))return this.walked(e,w);
    return !man||o.lifted||(o.z||0)>1||w?.high?.(o.x,o.y)?{x:e.wx,y:e.y}:FootGrid.room(e.wx,e.y,this.ROOM[o.s?.mounted||o.s?.beast?'mount':'foot'])},
  // (one up on a ring's walk or a tower's top in a siege (ringworks.js walked): where his feet are in plan (py), as the watch's man is
  //  (figures), not on his depth line at the wall's foot: there he stood in a south battlement and on a north wall's rail. On a
  //  stretch of wall, clear of its parapet's stone too (buildings3d.js Walls3D clear: a battlement's post is in it), by its way in;
  //  kept by where he stands (shied), a man at his post looked up once. The owner, 2026-12-27: "Make sure all units not
  //  clipping with walls etc."; left then, 2026-12-28. On a tower's top, clear of what stands on its floor by its middle's way
  //  (Walls3D topCut, at the fight's height for him: RingWorks#towerAt. The owner, 2026-12-28: "check clipping units above
  //  tower roof"))
  shied:new WeakMap(),
  walked(e,w){const o=e.id,W=B.world,p=W.world(o),D=this.walls?.deckOf?.(w.t);if(!D)return{x:p.x,y:e.y,py:p.y};
    let c=this.shied.get(o);if(!c||c.D!==D||c.x!==p.x||c.y!==p.y)this.shied.set(o,c=this.shy(w,D,p,w.half(o.x,o.y)));
    return{x:p.x+c.dx,y:e.y,py:p.y+c.dy}},
  shy(w,D,p,i){const W=B.world,r=this.ROOM.foot,s=w.secs[w.secOf[i]],T=s?null:Walls3D.topAt(D,p.x,p.y),c={D,x:p.x,y:p.y,dx:0,dy:0};let q=null;
    if(s){const n=Math.hypot(s.nx,s.ny)||1;q=Walls3D.clear(D,p.x,p.y,r,-s.nx/n,-s.ny/n,(x,y)=>{const f=W.field({x,y});return w.high(f.x,f.y)})}
    else if(T){const x=p.x-T.ox,y=p.y-T.oy,ux=T.C.x-x,uy=T.C.y-y,n=Math.hypot(ux,uy)||1,Wd=w.wardOf(i),h=T.C.w+(w.towerAt(i).z-(Wd?Wd.z:w.z))*WORLD_BATTLE.sprite/W.scale;
      q=Walls3D.clear({at:Walls3D.topCut(T.R,T.aslant,T.C,h)},x,y,r,ux/n,uy/n,null,true);if(q){q.x+=T.ox;q.y+=T.oy}}
    if(q){c.dx=q.x-p.x;c.dy=q.y-p.y}return c},
  fight(ents,cam){const w=B.world,G=this.tape.units.flags,at=(x,y)=>{const p=w.world({x,y});return[p.x,up3(p.x,p.y),p.y,1/w.scale]};warBanners3D(G,(x,y)=>{const p=at(x,y);p[3]*=worldEffectScale();return p});this.shots.sync(B,at);
    // (those walking in to join it, as they march: marchdraw.js, in their own army's colours; a foe's only in your sight)
    for(const a of w.arrivals){const u=a.mini;if(a.u.team&&!w.visible(w.field(u)))continue;ents.push({x:u.x,y:u.y,own:true,top:MapFlight.up(u),foe:!!a.u.team,f:()=>drawMarcher(u,a.army.owner,cam)})}
    const k=this.tape.k,z=1/w.scale,T=new DOMMatrix([z*k,0,0,z*k,(w.x0-cam.x)*k,(w.y0-cam.y)*k]);
    for(const e of fightEnts(T)){const o=e.id,man=!!o&&!o.kind&&!o.dk&&!o.isHorse,q=this.room(e,man);ents.push({x:q.x,y:q.y,py:q.py,lift:e.up,own:true,top:man&&!!o.high,fight:true,mine:man&&e.own,foe:man&&!e.own,f:e.f})}}
};
// (booted with the page: the library loading while the world is made; the game's page once its files have run, core/boot.js)
if(WORLD3D.on)(self.GAME_READY||new Promise(r=>addEventListener('load',r))).then(()=>World3D.boot());
