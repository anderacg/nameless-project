// What is far away let go of (js/core/letgo.js, engine/pixel.js PX.Kept; the owner, 2026-12-31: "Game still keep refresh itself"):
// the kept models never past their MB, a building made again the same and its yard not painted again for it, a far ring's picture
// given up and a near one's not, and what comes back drawn as it was
Kit.suite(({ok})=>{const t=T,PX=window.PX,K0={...PX.KEPT},now=performance.now();
  {const K=new PX.Kept('walls',v=>v*1048576);PX.KEPT.walls=10;K.set('a',4).set('b',4);K.get('a');K.set('c',4);
   ok(K.has('a')&&!K.has('b')&&K.has('c')&&K.held===8*1048576,'over its MB the least lately asked for goes, the others stay');
   K.set('d',50);ok(K.size===1&&K.get('d')===50,'one larger than all of it is kept till the next comes');
   K.set('d',3);ok(K.held===3*1048576,'one put in again is counted once');
   K.delete('d');K.delete('x');ok(K.held===0&&K.size===0,'one let go gives its room back');K.set('e',2);K.clear();ok(K.held===0,'cleared, it holds nothing');
   K.set('n',null);ok(K.has('n'),'a key with nothing to it is kept too')}
  Object.assign(PX.KEPT,K0);
  const H=t.TOWNS.filter(h=>h.lots&&h.lots.some(l=>l.k==='house')),h=H[0],l=h.lots.find(l=>l.k==='house');
  {const s=t.lotSprite(h,l),px=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.join(),a=px(s);t.lotYard(h,l);const g=l._gimg;
   ok(typeof g==='string'&&g,'a lot remembers its yard\'s building by its key');
   PX.modelCacheClear();l._s=null;let again=0;const was=window.relot;window.relot=()=>{again++};
   try{const b=t.lotSprite(h,l);ok(px(b)===a&&b!==s,'its building let go and made again is the same, px for px');ok(!again&&l._gimg===g,'and the ground under it is not painted again')}finally{window.relot=was}}
  const x=t.P.x,y=t.P.y,L=t.Letgo,W=t.TOWN_WALL.on;t.TOWN_WALL.on=true;
  try{const R=t.TOWNS.filter(h=>h.lots&&t.TownWall.of(h));ok(R.length>1,R.length+' holdings with a ring');const a=R[0],r=t.TownWall.of(a),A=t.TownWall.art(a,r),sig=A.map(q=>[q.x,q.y,q.w,q.h,q.part,q.up].join()).join(';');
   ok(r.plan.art&&[...t.DefenceArt.live.values()].some(o=>o.at===a),'its picture made, its holding known');
   t.P.x=a.x;t.P.y=a.y;L.sweep(now+1e7);ok(!!r.plan.art,'beside you it stays, however long no one asks');
   const far=t.TOWNS.reduce((p,q)=>Math.hypot(q.x-a.x,q.y-a.y)>Math.hypot(p.x-a.x,p.y-a.y)?q:p);t.P.x=far.x;t.P.y=far.y;
   L.sweep(performance.now());ok(!!r.plan.art,'far off, asked for a moment ago: it stays');
   L.sweep(performance.now()+t.LETGO.idle+1000);ok(!r.plan.art&&![...t.DefenceArt.live.values()].some(o=>o.at===a),'far off and unasked for a while: let go');
   const B=t.TownWall.art(a,r);ok(B!==A&&B.map(q=>[q.x,q.y,q.w,q.h,q.part,q.up].join()).join(';')===sig,'asked for again it is made as it was, all '+B.length+' pieces')
  }finally{t.P.x=x;t.P.y=y;t.TOWN_WALL.on=W}
  ok(t.LETGO.models[0]<t.LETGO.models[1]&&t.LETGO.land[0]<t.LETGO.land[1],'a phone keeps less than a computer')
});
