'use strict';
/* the 2D view's buildings and trees taken of their 3D models (gfx/stillbake.js; doc/SPRITE_CAPTURE_DESIGN.md §7): nothing asked nor
   made with the switch off; a building in its painted picture's own frame, standing where it stands, its yard's dressing with it;
   its model made in steps; burnt out, charred; a tree on its foot, as tall as the painted one, shared by its kind, cut where nearer
   ground hides it; a battle's trees as sharp as its men; the pictures kept bounded, thrown away with their world */
window.RUN=()=>{
  const r=Kit.report(),Q=SPRITE_BAKE,K=STILL_BAKE,kept=JSON.parse(JSON.stringify(Q)),mb=K.mb,scale=SpriteBake.scale;let n=0;
  const end=()=>{Object.assign(Q,kept);K.mb=mb;SpriteBake.scale=scale;SpriteBake.asks=null;SpriteBake.drop();r.out()};
  Kit.begin();const t=TOWNS.find(t=>t.lots.some(l=>l.k==='house')),l=t.lots.find(l=>l.k==='house'),s=lotSprite(t,l);
  r.ok(Stills.house(t,l,s,l.n*TILE)===null&&Stills.tree({sp:'oak',v:0,snow:false},40)===null&&!Stills.want.size,'the switch off: no picture, and none asked for');
  r.ok(Stills.field({sp:'oak',v:0},0,0)===false&&!window.THREE,'nor on a battle\'s field; the library not fetched');
  Q.test=Q.on=true;
  const wait=()=>{SpriteBake.step(50);if(SpriteBake.ready){try{run(r)}catch(e){r.exc(e)}end()}else if(SpriteBake.dead||n++>400){r.ok(false,'the renderer is made (dead: '+SpriteBake.dead+')');end()}else setTimeout(wait,25)};
  wait()
};
function run(r){
  const K=STILL_BAKE,px=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  // (a picture's drawn px: how many, their box)
  const box=c=>{const D=px(c);let n=0,x0=1e9,x1=-1,y0=1e9,y1=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(D[(y*c.width+x)*4+3]>200){n++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return{n,x0,x1,y0,y1}};
  // (the share of either's drawn px that both have)
  const same=(a,b)=>{const A=px(a),B=px(b);let both=0,any=0;for(let i=3;i<A.length;i+=4){const p=A[i]>200,q=B[i]>200;if(p||q)any++;if(p&&q)both++}return both/any};
  const house=(t,l)=>{lotSprite(t,l);const f=lotFine(t,l,2),ask=()=>Stills.house(t,l,l._s,l.n*TILE);ask();SpriteBake.flush();return{f,p:ask()}};

  // ---- buildings
  const seen=new Set(),L=[];for(const t of TOWNS)for(const l of t.lots){const k=t.culture+l.k;if(sceneRes()!==2||l.k!=='house'&&l.k!=='farm'&&l.k!=='centre'||seen.has(k)||l.st!=='built')continue;seen.add(k);L.push([t,l])}
  const shots=SpriteBake.stat.shots,[t0,l0]=L[0];lotSprite(t0,l0);
  r.ok(Stills.house(t0,l0,l0._s,l0.n*TILE)===null&&Stills.want.size===1&&SpriteBake.stat.shots===shots,'asked for: the painted one\'s turn, nothing made in a painter\'s time');
  let low=1,worst='',size=true;for(const [t,l] of L.slice(0,14)){const {f,p}=house(t,l);if(!p){low=0;worst=l.k+' of '+t.name+': none';break}if(p.width!==f.width||p.height!==f.height){size=false;worst=t.name;continue}const q=same(f,p);if(q<low){low=q;worst=l.k+' of '+t.name}}
  r.ok(size,'each is its painted picture\'s size, so its flag, door, chimney and footing are where they were');
  r.ok(low>.7,L.slice(0,14).length+' buildings of every people cover the px their painted ones do ('+(low*100).toFixed(0)+'% the least, '+worst+')');
  {const [t,l]=L[0],a=house(t,l).p,m=Stills.stat.made;SpriteBake.flush();r.ok(house(t,l).p===a&&Stills.stat.made===m,'asked again: the same picture, nothing made twice')}
  // (the yard's dressing, px.D: in the 2D map's picture, not in the 3D view)
  {const V=d=>({tex:c=>View3D.prototype.tex(c),veiled:q=>q,dress:d});let hit=null;for(const t of TOWNS){for(const l of t.lots)if(l.k==='house'&&(lotModel(t,l,2).px.D||[]).length){hit=[t,l];break}if(hit)break}
    const [t,l]=hit,m=lotModel(t,l,2),n=d=>modelMesh(V(d),m,0,0,64).geometry.attributes.position.count,g=Stills.buildingSteps(t,l,64);let k=1;while(!g.next().done)k++;
    r.ok(n(true)>n(false),'a house\'s hedge or garden is in its picture ('+n(true)+' corners with it, '+n(false)+' in the 3D view)');r.ok(k>3,'its model is made in steps ('+k+')')}
  {const [t,l]=L.find(q=>q[1].k==='house'),a=house(t,l).p,sum=c=>{const D=px(c);let v=0,n=0;for(let i=0;i<D.length;i+=4)if(D[i+3]>200){v+=D[i]+D[i+1]+D[i+2];n++}return v/n};
    l.st='ruined';const b=house(t,l).p;l.st='built';lotSprite(t,l);r.ok(b&&b!==a&&sum(b)<sum(a)*.8,'burnt out: a picture of its own, charred ('+sum(a).toFixed(0)+' to '+sum(b).toFixed(0)+')')}

  // ---- trees
  const tree=(sp,v,ay,snow=false)=>{const T={sp,v,snow};Stills.tree(T,ay);SpriteBake.flush();return Stills.tree(T,ay)};
  {const bad=[];for(const sp of ['oak','birch','maple','fir','spruce','pine','poplar','willow','palm','dead']){const c=tree(sp,1,52),b=c&&box(c);if(!c||Math.abs(c.ay-b.y0-50)>9||c.ay<b.y1-6||c.ax<b.x0||c.ax>b.x1)bad.push(sp+(c?' '+(c.ay-b.y0):''))}
    r.ok(!bad.length,'ten kinds stand on their foot, as tall as the painted one (50 px, the far side of a crown a little over)'+(bad.length?': '+bad.join(', '):''))}
  r.ok(tree('oak',1,52)===tree('oak',1,52)&&tree('oak',2,52)!==tree('oak',1,52),'every oak of one look shares its picture; another look has its own');
  {const c=tree('oak',1,52),up=Array(61).fill(0).map((_,i)=>i<30?20:0),h=Stills.hide(c,up),A=px(c),H=px(h),W=c.width;let gone=true,kept=true;
    for(let y=0;y<c.height;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4+3,hid=x<c.ax&&y>c.ay-20;if(hid&&H[i])gone=false;if(!hid&&H[i]!==A[i])kept=false}
    r.ok(gone&&kept&&h.ax===c.ax&&h.ay===c.ay,'nearer ground hides what is under its edge, column by column, and nothing else')}
  {const T=PX.battleTree('frost','pine',1).tree,cv=mkc(80,80,()=>{}),was=ctx;ctx=cv.getContext('2d');
    try{SpriteBake.scale=()=>1.5;const a=Stills.field(T,40,70);SpriteBake.flush();const b=Stills.field(T,40,70),q=box(cv);
      r.ok(a===false&&b===true&&T.as?.sp===K.trees.as.pine&&T.as.last.e===1.5,'a battle\'s pine: its sprite until made, then a cone taken as sharp as the men');
      r.ok(Math.abs(70-q.y0-K.trees.field)<=5&&q.y1<=75,'about '+K.trees.field+' field px tall on its foot ('+(70-q.y0)+')');
      SpriteBake.scale=()=>3;r.ok(Stills.field(T,40,70)===true&&T.as.last.e===1.5,'zoomed in: the last one stands in till the finer is made')}finally{ctx=was}}

  // ---- kept
  r.ok(Stills.bytes>0&&Stills.bytes<=K.mb*1048576,'the pictures held: '+(Stills.bytes/1048576).toFixed(2)+' MB of '+K.mb);
  {K.mb=.05;for(let i=0;i<8;i++){SpriteBake.frame+=5;tree('oak',i%6,60+i)}r.ok(Stills.bytes<=K.mb*1048576*1.3,'over its measure the longest undrawn go ('+(Stills.bytes/1024).toFixed(0)+' kB left)')}
  {Stills.tree({sp:'elm',v:3,snow:false},70);const w=Stills.want.size;SpriteBake.frame+=K.wait+5;const m=Stills.stat.made;Stills.shoot(SpriteBake.view);r.ok(w===1&&!Stills.want.size&&Stills.stat.made===m,'one asked for and not drawn since is let go')}
  SpriteBake.drop();r.ok(!Stills.pics.size&&!Stills.bytes&&!Stills.woods.size,'the renderer gone, its pictures and shapes with it')
}
