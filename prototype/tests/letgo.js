// What is far away let go of (js/core/letgo.js, engine/pixel.js PX.Kept; the owner, 2026-12-31: "Game still keep refresh itself"):
// the kept models never past their MB, a building made again the same and its yard not painted again for it, a far ring's picture
// given up and a near one's not, and what comes back drawn as it was; the painter's working layers shared from chunk to chunk and
// given up at rest, the limits set before the first sweep (the owner, 2027-01-02: "Why would force this, because after this i can play")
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
  ok(t.LETGO.models[0]<t.LETGO.models[1]&&t.LETGO.land[0]<t.LETGO.land[1],'a phone keeps less than a computer');
  {const ph=L.phone;try{for(const [p,i] of [[true,0],[false,1]]){L.phone=p;PX.KEPT.models=PX.KEPT.walls=1;L.keep();ok(PX.KEPT.models===t.LETGO.models[i]&&PX.KEPT.walls===t.LETGO.walls[i],(p?'a phone':'a computer')+'\'s limits set by themselves, no sweep needed first')}}finally{L.phone=ph;Object.assign(PX.KEPT,K0)}}
  // the painter's working layers: one record's its own, used again by the next, two chunks painted in turns as each is alone
  {const S=t.PaintScratch,A=t.WorldArt,C=t.CHUNK,cx=Math.floor(x/C),cy=Math.floor(y/C),ids=[[cx,cy],[cx+1,cy]].map(([a,b])=>[Math.min(a,A.cols-1),b]);
   A.jobs.clear();A.quick.clear();S.list=[];
   const a={},b={},p=S.take(a,Float32Array,64,5),q=S.take(a,Float32Array,64);ok(p!==q&&p[9]===5&&q[9]===0,'two layers of one chunk are two, each filled as asked');
   A.jobs.set(-1,{rec:a});const r=S.take(b,Float32Array,64);ok(r!==p&&r!==q,'one being painted keeps its own');A.jobs.delete(-1);
   const u=S.take({},Float32Array,64);ok(u===p&&u[9]===0&&S.list.length===3,'one painted gives its to the next, wiped');S.list=[];
   const sum=v=>{let h=2166136261;const d=new Uint8Array(v.buffer,v.byteOffset,v.byteLength);for(let i=0;i<d.length;i++)h=Math.imul(h^d[i],16777619);return h>>>0},pic=c=>sum(c.getContext('2d').getImageData(0,0,c.width,c.height).data),
    look=R=>[pic(R.cv),pic(R.fcv),...['wet','shd','lift','dep','shore','flow','ice'].map(k=>R[k]?sum(R[k]):0)].join(),
    job=([a,b],k)=>{const j=A.paintJob(a,b,2);A.jobs.set(k,j);return j},alone=ids.map((c,i)=>{const j=job(c,-2-i);while(!j.gen.next().done);A.jobs.delete(-2-i);return look(j.rec)}),n=S.list.length;
   const J=ids.map((c,i)=>job(c,-2-i)),live=new Set(J);while(live.size)for(const j of live)if(j.gen.next().done){live.delete(j);A.jobs.delete(j.k===undefined?-2:-2-J.indexOf(j))}
   ok(J.map(j=>look(j.rec)).join('|')===alone.join('|'),'two chunks painted in turns are each as painted alone, px for px and layer for layer');
   ok(n>20&&S.list.length<=2*n,'from '+n+' layers for one after another, '+S.list.length+' for two at once ('+(S.bytes/1048576).toFixed(0)+' MB)');
   S.letgo(S.at+10);ok(S.list.length>0,'kept while it has just painted');A.jobs.set(-1,{rec:{}});S.letgo(S.at+t.LETGO.scratch+1);ok(S.list.length>0,'and while one is being painted');A.jobs.delete(-1);
   S.letgo(S.at+t.LETGO.scratch+1);ok(!S.list.length&&!t.TILES.pool.length,'rested, all of them given up')}
});
