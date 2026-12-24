'use strict';
/* the 2D view's figures taken of the 3D models (gfx/spritebake.js; doc/SPRITE_CAPTURE_DESIGN.md): off in a test run unless a suite
   asks; a figure asked for is his sprite's turn until his picture is made, then the same picture every time; eight facings, the
   western ones their eastern twins flipped; the table's frames of a stride, fewer in a fight, and fewer looks of a kind; a rider
   and his mount one picture, every beast all of its own; the pictures kept bounded; a frame's share of the work a sheet at most;
   too small on the screen, the sprite */
window.RUN=()=>{
  const r=Kit.report(),Q=SPRITE_BAKE,kept=JSON.parse(JSON.stringify(Q)),scale=SpriteBake.scale;let n=0;
  const end=()=>{Object.assign(Q,kept);SpriteBake.scale=scale;SpriteBake.asks=null;SpriteBake.drop();r.out()};
  r.ok(SpriteBake.testing&&!SpriteBake.wanted()&&!SpriteBake.live(),'in a test run the captures are off: the suites read the sprites');
  SpriteBake.idle();SpriteBake.step(50);r.ok(!SpriteBake.view&&!window.THREE,'off, nothing of it is made, the library not fetched');
  Q.test=true;Q.on=false;r.ok(!SpriteBake.wanted(),'the switch off: off, whatever a suite asks');
  SpriteBake.asks=true;r.ok(SpriteBake.wanted(),'the page\'s address says for a visit (?bake=1), whatever the table');SpriteBake.asks=null;Q.on=true;
  // (the renderer and its shader are made beside the page: waited for, a second at most)
  const wait=()=>{SpriteBake.step(50);if(SpriteBake.ready){try{run(r)}catch(e){r.exc(e)}end()}else if(SpriteBake.dead||n++>400){r.ok(false,'the renderer is made (dead: '+SpriteBake.dead+')');end()}else setTimeout(wait,25)};
  wait()
};
function run(r){
  const Q=SPRITE_BAKE,B0=SpriteBake,C=B0.cache,S=B0.stat,TAU=2*Math.PI;
  const look=k=>ST[k].beast?beastLook(k,1,0):unitSprite(k,0,false,0,0,false,true,'#3a6ac0').who;
  const man=look('militia'),kn='hum_knight',knight=look(kn),troll=look('troll');
  // (a figure asked as the 3D view's code asks: a man, a rider on his mount, a beast)
  const ask=(L,dir=0,clip='idle',t=0,fights=false)=>B0.figure(M=>L.mount?M.beasts.ride(L,0,0,0,0,1,dir,clip==='walk'?'walk':'idle',t,0,'seat',t):L.beast?M.beasts.put(L,0,0,0,1,dir,clip,t):M.put(L,0,0,0,0,1,dir,clip,t,clip,t),0,0,4,fights);
  const got=K=>K&&{pic:K.pic,sx:K.sx,exact:K.exact,x:K.x,y:K.y,w:K.w,h:K.h,hand:[...K.hand],back:[...K.back]};
  // (asked till made: his body, then his stance, then his picture, each in the bake's own time)
  const fill=f=>{for(let i=0;i<4;i++){f();B0.flush()}},make=(...a)=>{fill(()=>ask(...a));return got(ask(...a))};
  r.ok(B0.wanted()&&B0.live()&&unitLooks(man)&&unitLooks(knight)&&mountLooks(knight)&&unitLooks(troll),'a suite asks: on, its renderer made');

  // ---- asked, then made
  Q.near=false;
  const shots0=S.shots,made0=S.made,first=ask(man),W=B0.units.store;
  r.ok(first===null&&W.wantB.size+W.wantC.size+B0.first.size>0,'a figure with no picture yet: his sprite\'s turn, his body, his stance or his picture waiting');
  r.ok(S.shots===shots0&&S.made===made0,'asking makes and takes nothing: no model, no shot in a painter\'s time');
  const a=make(man);
  r.ok(a&&a.exact&&a.pic.getContext&&C.pics.size>=1&&!B0.first.size,'made in the bake\'s own time: a canvas the painters draw');
  const made=S.pics,b=got(ask(man));B0.flush();
  r.ok(b.pic===a.pic&&S.pics===made,'asked again: the same picture, nothing taken twice');
  // (a man 16 figure px tall, his feet at his foot point, as his sprite's)
  const top=-a.y,under=a.y+a.h;
  r.info('a man\'s picture '+a.pic.width+' by '+a.pic.height+' px at '+a.pic.res+' a figure px: '+top.toFixed(1)+' over his foot, '+under.toFixed(1)+' under');
  r.ok(a.pic.res===Q.res&&top>14&&top<21&&under>-1&&under<3.5&&a.w>4&&a.w<22,'a man stands his sprite\'s height over the same foot point');
  r.ok(a.hand[1]<0&&a.hand[1]>-top&&a.back[1]<-6&&a.back[1]>-top-1&&Math.abs(a.back[0])<6,'his hand and his shoulders are found on it: where his torch and his flag go');
  {const d=a.pic.getContext('2d').getImageData(0,0,a.pic.width,a.pic.height).data;let solid=0,rim=0,ink=0;for(let i=0;i<d.length;i+=4){if(d[i+3]===255)solid++;else if(d[i+3]){rim++;if(d[i]===Q.ink[0]&&d[i+1]===Q.ink[1])ink++}}
   r.ok(solid>120&&rim>40&&ink===rim,'his body solid, rimmed in the table\'s ink ('+solid+' px, '+rim+' of rim)')}

  // ---- stouter for a small picture (SPRITE_BAKE.bold), the 3D view's own bodies as they are
  {const wide=(L,o,j=0)=>{const R=unitRig(L,{detail:1,bare:true,...o});let m=0;for(let i=j;i<R.points.length;i+=3)m=Math.max(m,Math.abs(R.points[i]));return m};
   const thin=wide(man,{}),stout=wide(man,{bold:Q.bold}),V=new UnitStore({r:null},Q.store);
   r.ok(stout>thin*1.08&&W.bold===Q.bold&&V.bold===null,'his body stouter in his picture ('+stout.toFixed(2)+' from '+thin.toFixed(2)+' px a side), the 3D view\'s store has none of it');
   r.ok(wide(troll,{bold:Q.bold})===wide(troll,{}),'a troll is broad as he is');
   const side=make(man,0),front=make(man,TAU/4);r.ok(side.w>front.w*.7,'side on he is no sliver ('+side.w+' wide, '+front.w+' from before)');
   // (an edge behind another shaded: the same picture without it is lighter)
   const light=K=>{const d=K.pic.getContext('2d').getImageData(0,0,K.pic.width,K.pic.height).data;let s=0;for(let i=0;i<d.length;i+=4)if(d[i+3]===255)s+=d[i]+d[i+1]+d[i+2];return s};
   const shaded=light(side),c=Q.crease;Q.crease=[c[0],1];C.clear();const flat=light(make(man,0));Q.crease=c;C.clear();make(man,0);
   r.ok(shaded<flat*.995,'where a part lies behind another its edge is shaded')}

  // ---- facings
  const faces=[];fill(()=>{for(let f=0;f<8;f++)ask(man,f*TAU/8)});for(let f=0;f<8;f++)faces.push(got(ask(man,f*TAU/8)));
  r.ok(faces.every(K=>K&&K.exact)&&new Set(faces.map(K=>K.pic)).size===5,'eight facings, five pictures: east, the two beside it, north and south');
  r.ok(faces[4].pic===faces[0].pic&&faces[0].sx===1&&faces[4].sx===-1&&faces[3].pic===faces[1].pic&&faces[5].pic===faces[7].pic&&faces[3].sx===-1,'one facing west is his eastern twin, flipped as a sprite is');
  r.ok(got(ask(man,.1)).pic===faces[0].pic&&got(ask(man,TAU/8-.1)).pic===faces[1].pic,'a facing between two is the nearer of them');
  Q.mirror=false;fill(()=>{for(let f=0;f<8;f++)ask(man,f*TAU/8)});{const all=[];for(let f=0;f<8;f++)all.push(got(ask(man,f*TAU/8)));
   r.ok(all.every(K=>K&&K.exact)&&new Set(all.map(K=>K.pic)).size===8,'the mirror off: eight pictures')}Q.mirror=true;

  // ---- frames
  const stride=(fights,m=24)=>{fill(()=>{for(let i=0;i<m;i++)ask(man,0,'walk',i/m,fights)});const s=new Set();for(let i=0;i<m;i++)s.add(ask(man,0,'walk',i/m,fights)?.pic);return s.has(undefined)?0:s.size};
  const walk=stride(false),fight=stride(true);
  r.ok(walk===Q.frames.walk&&fight===Q.fight.walk&&fight<walk,'a stride is the table\'s frames ('+walk+'), fewer in a fight ('+fight+')');
  Q.near=true;C.clear();B0.flush();make(man,0,'walk',0);
  {const near=got(ask(man,0,'walk',.5)),same=got(ask(man,0,'walk',0));
   r.ok(near&&!near.exact&&near.pic===same.pic&&B0.rest.size===1,'a frame not made yet: the nearest made of his stride stands in, his own waiting');
   const other=got(ask(man,TAU/4,'idle',0));r.ok(other&&!other.exact&&other.pic===same.pic,'a stance of his not made at all: the last drawn of him stands in')}
  Q.near=false;B0.flush();

  // ---- the men of a kind in a fight
  {const kind=v=>({type:'hum_spear',team:0,v}),six=[0,1,2,3,4,5].map(kind),own=new Set(six.map(u=>rigKey(unitLook(u)))).size,M=B0.units;
   const shown=new Set(six.map(u=>M.wears(u,false))).size,melee=M.wears({...kind(0),inMelee:true},false),foe=M.wears({type:'hum_spear',team:1,v:0},false);
   r.ok(own>2&&shown===Q.fight.looks&&shown<own,'in a fight the men of a kind are shown as the table\'s few of them ('+own+' heads of hair and skins, '+shown+' shown)');
   r.ok(melee.weapon==='sword'&&foe.team!==M.wears(six[0],false).team&&M.wears(six[2],false)===M.wears(six[0],false),'his arms and his side are his own: a side arm drawn, a foe\'s colours');
   Q.fight.looks=0;r.ok(new Set(six.map(u=>rigKey(M.wears(u,false)))).size===own,'the table\'s 0: each his own');Q.fight.looks=2}

  // ---- a rider, a troll
  make(knight,0,'walk',.3);const kp=make(knight),tp=make(troll);
  r.ok(kp&&kp.exact&&kp.w>a.w*1.6&&-kp.y>top+3,'a rider and his mount are one picture, wider and taller than a man ('+kp.w+' by '+kp.h+')');
  r.ok(tp&&tp.exact&&!tp.pic.edge&&tp.h>a.h*1.4,'a troll is one picture, all of it ('+tp.w+' by '+tp.h+')');
  // (every beast, standing and striking: one that runs out of its cell is taken again over four, never cut at an edge)
  {const big=Object.keys(ST).filter(k=>ST[k].beast&&unitLooks(look(k))),cut=[];let most=[0,''];
   for(const k of big)for(const [c,t] of [['idle',0],['atk',.5]]){const K=make(look(k),0,c,t);if(!K||!K.exact||K.pic.edge)cut.push(k+' '+c);else if(K.w>most[0])most=[K.w,k]}
   r.ok(big.length>3&&!cut.length,big.length+' beasts, each all of its picture: '+(cut.join()||most[1]+' the widest, '+most[0]+' figure px; '+B0.wide.size+' taken over four cells'))}
  r.info(B0.note());

  // ---- a low picture
  {const low=bakeLow(a.pic);r.ok(low.res===a.pic.res/2&&low.width<=a.pic.width/2+3&&bakeLow(a.pic)===low,'zoomed out, a picture at half its px, made once');
   const d=low.getContext('2d').getImageData(0,0,low.width,low.height).data;let rim=0,most=0;for(let i=3;i<d.length;i+=4)if(d[i]&&d[i]<255){rim++;most=Math.max(most,d[i])}
   r.ok(rim>20&&Math.abs(most-Q.ink[4]*255)<2&&Q.ink[4]<Q.ink[3],'its rim lighter, so his legs do not close up')}

  // ---- too small on the screen
  {const m={x:0,y:0,dir:0,id:7,walking:false},L=knight;SpriteBake.scale=()=>Q.small-.1;const far=B0.mount(m,L);SpriteBake.scale=()=>2;fill(()=>B0.mount(m,L));const close=B0.mount(m,L);
   r.ok(far===null&&!!close&&close.exact,'a figure under the table\'s size on the screen: its sprite; at the map\'s own zoom, its picture')}

  // ---- the frame's share, and the bound
  C.clear();const kinds=Object.keys(ST).filter(k=>!ST[k].mounted&&!ST[k].beast&&unitLooks(look(k))).slice(0,6);let asked=0;
  for(const k of kinds)for(let f=0;f<5;f++)for(let i=0;i<4;i++){ask(look(k),f*TAU/8-TAU/4,'walk',i/8);asked++}
  W.work(1e18);for(const k of kinds)ask(look(k),0,'walk',0);W.work(1e18);
  for(const k of kinds)for(let f=0;f<5;f++)for(let i=0;i<4;i++)ask(look(k),f*TAU/8-TAU/4,'walk',i/8);
  const waiting=B0.first.size+B0.rest.size,p0=C.pics.size;B0.step(0);B0.step(0,true);B0.step(0,true);
  r.ok(waiting>=asked-Q.batch&&C.pics.size-p0<=Q.batch&&B0.first.size+B0.rest.size>=waiting-2*Q.batch,'a frame takes a sheet of them at most, the rest wait ('+waiting+' waiting, '+(C.pics.size-p0)+' made in three frames)');
  B0.flush();const all=C.pics.size;Q.cap=40;
  fill(()=>{for(const k of kinds)ask(look(k),0,'walk',.6)});
  r.ok(all>=asked&&C.pics.size<=Q.cap&&C.dropped>0,'past the table\'s cap the longest undrawn go ('+all+' kept, then '+C.pics.size+' of '+Q.cap+')');
  r.ok(C.bytes>0&&C.bytes===[...C.pics.values()].reduce((s,e)=>s+e.pic.width*e.pic.height*4,0),'their size is counted as they come and go');
}
