'use strict';
/* Graves in the 3D view (the owner, 2026-12-24: "Can you check whether the encounter and all other sprites are in 3d?"): each kind
   of gfx/graveart.js's a model where its picture stood: a cairn in its ring of stones, your weapon in its top; a headstone over its
   mound, alone or in its fenced plot; a cross of sticks; a tomb railed in iron; a house's crypt; bones no one buried; your family's
   wall and its gate. Its ground is laid on the land (GraveArt put); motes, fireflies and its glow stay drawn. Measured in the
   pictures' fine px (WORLD_VIEW.build a map px), their sizes and colours the pictures' own (DEATH.grave.art, col). GRAVES3D:
   looks: how many each kind has, by its seed; candles: where their wicks burn, [x, up, z]; cloth: a cairn's cloth: its foot
   [x, up], its wave's shapes and how many a second */
const GRAVES3D={looks:4,wave:4,beat:6,cloth:[1,37],
  candles:{grave:[[-10,4,-3],[10,4,-3]],tomb:[[-30,4,-13],[30,4,-13],[-30,4,12],[30,4,12]],crypt:[[-10,7,5],[10,7,5]]}};

class GraveModel3D extends StreetModel3D{
  static ink=(k,s=1)=>{const c=parseInt(DEATH.grave.col[k].slice(1),16),f=v=>Math.min(255,Math.round(v*s));return f(c>>16)<<16|f(c>>8&255)<<8|f(c&255)};
  // One stone of a heap: a block whose long side points from (x, z) the way a, a little out of true.
  stone(x,y,z,a,l,w,c){
    const s=Math.sin(a),k=Math.cos(a);
    this.beam([x-k*l/2,y+w/2,z-s*l/2],[x+k*l/2,y+w/2,z+s*l/2],w,c)
  }
  // An oval heap of earth about (x, z).
  mound(x,z,rx,rz,h,c){
    const I=GraveModel3D.ink,ring=(q,y)=>Array.from({length:10},(_,i)=>{const a=-i*Math.PI/5;return [x+Math.cos(a)*rx*q,y+hs(i,Math.round(9*q),831)*.3,z+Math.sin(a)*rz*q]});
    const rows=[ring(1.12,-.4),ring(.92,h*.42),ring(.66,h*.82),ring(.3,h)];
    this.belt(rows[0],rows[1],[I('grass',.9),I(c,.9),I(c),I('grass2',.86),I(c,1.08)]);this.belt(rows[1],rows[2],[I(c,1.12),I(c,1.24),I(c,1.04)]);
    this.belt(rows[2],rows[3],[I(c,1.3),I(c,1.18)]);this.face(I(c,1.34),rows[3])
  }
  flower(x,y,z,i){
    const C=DEATH.grave.col.flowers,c=parseInt(C[i%C.length].slice(1),16),I=GraveModel3D.ink;
    this.lathe(x,y-.3,z,[[0,.5],[1.5,.2]],[I('grass'),I('grass2')],4);
    this.lathe(x,y+1.1,z,[[0,.35],[.45,.95],[.9,.4]],[c],5)
  }
  flowers(x,z,rx,rz,h,n){
    for(let i=0;i<n;i++){const a=i*2.4+this.v,q=.35+.5*hs(i,this.v,832);this.flower(x+Math.cos(a)*rx*q,h*(1-q*q*.8),z+Math.sin(a)*rz*q,i+this.v)}
  }
  // A headstone's slab, round at the top, its front to +z: a cross or lines of names cut in it.
  head(x,y,z,w,h){
    const I=GraveModel3D.ink,r=w/2,side=[[-r,0],[r,0],[r,h-r*.8]];
    for(let i=1;i<6;i++){const a=i*Math.PI/6;side.push([r*Math.cos(a),h-r*.8+r*.8*Math.sin(a)])}
    side.push([-r,h-r*.8]);
    const front=side.map(([u,v])=>[x+u,y+v,z+1.6]),back=side.map(([u,v])=>[x+u,y+v,z-1.6]);
    this.belt(back,front,[I('shade'),I('stone2'),I('light'),I('light'),I('light'),I('light'),I('light'),I('light'),I('stone')]);
    this.face(I('stone'),front);this.face(I('stone2'),back.reverse());
    if(this.v%2){this.box(x,y+h*.3,z+1.6,1.7,h*.52,.3,I('carve'));this.box(x,y+h*.56,z+1.6,w*.52,1.7,.3,I('carve'))}
    else for(let i=0;i<3;i++)this.box(x,y+h*(.36+.16*i),z+1.6,w*(i===2?.56:.44),.9,.3,I('carve'));
    if(this.v>1)for(let i=0;i<3;i++)this.box(x-r+1.6+i*1.5,y-.1,z+1.7,1.5,1.2+hs(i,this.v,833)*1.6,.4,I('moss'))
  }
  // A blade standing point down, its point at (x, y): guard, bound grip, pommel.
  sword(x,y,z,l){
    const I=GraveModel3D.ink;
    this.box(x,y,z,1.9,l,.8,I('blade'));this.box(x,y+l,z,8.6,1.6,1.7,I('guard'));
    this.box(x,y+l+1.6,z,1.5,5.2,1.5,I('grip'));this.box(x,y+l+6.6,z,2.5,2,2,I('guard'))
  }
  candle(x,y,z){this.lathe(x,y-4,z,[[0,1.1],[3.6,.95]],[GraveModel3D.ink('wax')],6)}
  candles(kind){for(const p of GRAVES3D.candles[kind])this.candle(...p)}
  cairn(){
    const I=GraveModel3D.ink,A=DEATH.grave.art,S=['stone','stone2','light'],R=A.ring;
    for(let i=0;i<R.n;i++){
      const a=i/R.n*2*Math.PI+.3,x=Math.cos(a)*R.rx*2,z=Math.sin(a)*R.rx*1.3,h=6+hs(i,this.v,834)*5;
      this.lathe(x,-.5,z,[[0,3.1],[h*.7,2.6],[h,1.3]],[I(S[i%3]),I('stone2'),I('stone')],6);
      if(i%2)this.lathe(x,h-.75,z,[[0,1.7],[.5,1]],[I('moss')],6)
    }
    A.rows.forEach((w,j)=>{
      const r=w,y=j*4,n=Math.max(4,Math.round(r*.85));
      this.lathe(0,y,0,[[0,r*.8],[4,r*.68]],[I('shade')],8);
      for(let i=0;i<n;i++){
        const a=(i+(j%2)/2+hs(i,j+this.v*7,835)*.3)*2*Math.PI/n,q=hs(i,j,836);
        this.stone(Math.cos(a)*r*.72,y-.2,Math.sin(a)*r*.72,a+(q-.5)*.5,r*.55+1.5,3.6+q*.9,I(S[Math.floor(q*3)],.94+q*.12));
        if(q>.8)this.stone(Math.cos(a)*r*.78,y+3.6,Math.sin(a)*r*.78,a,r*.3+1,.7,I('moss'))
      }
    });
    this.sword(0,A.rows.length*4-2,0,A.blade*2+2)
  }
  post(x,z,h=8){const I=GraveModel3D.ink;this.box(x,-.5,z,1.7,h+.5,1.7,I('wood',hs(x|0,z|0,837)<.4?.88:1));this.lathe(x,h,z,[[0,1.15],[1.3,.1]],[I('wood',1.16)],4)}
  rails(x,z,X,Z){for(const h of [2.6,5.7])this.beam([x,h,z],[X,h,Z],1.05,GraveModel3D.ink('wood',h>3?1.1:.92))}
  grave(){
    const I=GraveModel3D.ink,F=DEATH.grave.art.fence,x=F.w,z=F.h,n=Math.round(2*x/(F.gap*2)),m=Math.round(2*z/(F.gap*2));
    for(let i=0;i<=n;i++){const u=-x+2*x*i/n;this.post(u,-z);if(Math.abs(u)>7)this.post(u,z)}
    for(let i=1;i<m;i++)for(const s of [-x,x])this.post(s,-z+2*z*i/m);
    this.rails(-x,-z,x,-z);for(const s of [-x,x])this.rails(s,-z,s,z);
    this.rails(-x,z,-6.5,z);this.rails(6.5,z,x,z);
    for(const s of [-1,1]){this.post(s*6.5,z,11);for(const h of [2.6,6])this.beam([s*6.5,h,z],[s*8.6,h,z+5.6],1,I('wood'))}
    this.box(0,-.4,-7,26,2.4,6.4,I('stone2'));this.head(0,2,-7,18,21);
    this.mound(0,4.5,6.4,8.4,2.3,'mound');this.flowers(0,4.5,6.4,8.4,2.3,7);this.candles('grave')
  }
  small(){
    const I=GraveModel3D.ink;
    this.mound(0,1,6.2,8.6,2.4,'mound');
    for(let i=0;i<7;i++){const a=i/7*2*Math.PI+.5;this.lathe(Math.cos(a)*8,-.4,1+Math.sin(a)*10,[[0,2.1],[1.7,1.8],[2.7,.8]],[I(i%2?'stone':'stone2'),I('light')],6)}
    this.beam([.3,-1,-7],[-.2,18.5,-7.5],1.7,I('wood'));this.beam([-5,13.4,-6.3],[5.3,14.2,-6.3],1.6,I('wood',1.1));
    this.beam([-1.4,12.4,-6.2],[1.4,15.3,-6.2],2.1,I('grip'));this.beam([1.4,12.4,-6.1],[-1.4,15.3,-6.1],2.1,I('grip',1.3))
  }
  stoneMark(){
    this.box(0,-.4,-6,18,2.2,5.6,GraveModel3D.ink('stone2'));this.head(0,1.8,-6,14,17);
    this.mound(0,4.5,6,8,2.2,'mound');this.flowers(0,4.5,6,8,2.2,6)
  }
  tomb(){
    const I=GraveModel3D.ink,R=DEATH.grave.art.rail,x=R.w,z=R.h,bar=(u,v)=>{this.box(u,-.4,v,.8,10.6,.8,I('iron'));this.lathe(u,10,v,[[0,.95],[2.3,.1]],[I('light')],4)};
    for(let i=0;i<=12;i++){const u=-x+i*x/6;bar(u,-z);if(Math.abs(u)>5)bar(u,z)}
    for(let i=1;i<6;i++)for(const s of [-x,x])bar(s,-z+i*z/3);
    for(const h of [2,7]){for(const s of [-x,x])this.box(s,h,0,.7,.7,2*z,I('iron'));this.box(0,h,-z,2*x,.7,.7,I('iron'));for(const s of [-1,1])this.box(s*(x+5.7)/2,h,z,x-5.7,.7,.7,I('iron'))}
    for(const [w,y,k] of [[27,-.4,'stone2'],[22,3.6,'stone2'],[16,7.2,'stone']])this.box(0,y,0,w,4,w*.8,I(k));
    const ring=(w,y)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[i*w,y,j*w]);
    const rows=[ring(5.2,11),ring(3.9,43),ring(.2,50)];
    this.belt(rows[0],rows[1],[I('stone'),I('light'),I('stone2'),I('shade')]);this.belt(rows[1],rows[2],[I('light'),I('light'),I('stone'),I('stone2')]);
    this.box(0,17,4.4,6.6,8,1.5,I('stone2'));for(let i=0;i<3;i++)this.box(0,18.6+i*2,5.2,4.6-(i===1?.8:0),.8,.3,I('carve'));
    for(const s of [-1,1]){this.mound(s*23,2,5.4,8,1.6,'earth2');this.flowers(s*23,2,5.4,8,1.6,6)}
    this.candles('tomb')
  }
  crypt(){
    const I=GraveModel3D.ink,z=-12;
    this.box(0,-.6,z+1,54,3.4,38,I('stone2'));this.box(0,2.8,z,48,3.2,34,I('stone2',1.08));
    for(let i=0;i<2;i++)this.box(0,-.6,z+21+i*2.4,18-i*2,3.4-i*1.7,2.6,I('light',.94));
    this.box(0,6,z-1,40,24,27,I('stone'));
    for(let r=0;r<5;r++){const y=9.4+r*4;this.box(0,y,z-1,40.4,.5,27.4,I('stone',.86))}
    for(const s of [-1,1]){
      const x=s*15.5;this.box(x,6,z+14.4,7,1.8,5,I('stone'));this.lathe(x,7.8,z+14.4,[[0,2.4],[9,2.3],[19.6,2]],[I('light'),I('stone'),I('light')],8);this.box(x,27.2,z+14.4,6.4,2.8,5,I('light'))
    }
    this.box(0,30,z+1,46,2.6,34,I('light'));this.box(0,26.8,z+13.2,26,3,1.2,I('carve'));
    for(let i=0;i<8;i++)this.box(-10.5+i*3,27.7,z+13.8,1.6,1.1,.3,I('light'));
    // (its roof, gables front and back)
    const f=z+18.4,b=z-16.4,y=32.6,F=[[-24,y,f],[24,y,f],[0,y+13,f]],B=[[-24,y,b],[24,y,b],[0,y+13,b]];
    this.face(I('stone'),F);this.face(I('stone2'),[B[1],B[0],B[2]]);
    this.face(I('stone2',1.1),[F[1],B[1],B[2],F[2]]);this.face(I('stone2'),[B[0],F[0],F[2],B[2]]);
    this.lathe(0,y+2.6,f-1.2,[[0,.2],[2.6,2.6],[5.2,.2]],[I('carve')],8);
    // (its door under its arch)
    this.box(0,6,z+12.6,12.6,16.5,1,I('light'));this.box(0,6,z+13,9.6,14.4,1,I('dark'));this.box(0,6,z+13.1,.6,14.4,1.1,I('dark',.6));
    for(const s of [-1,1])this.box(s*1.7,12.6,z+13.8,.9,1.7,.7,I('guard'));
    this.candles('crypt')
  }
  remains(){
    const I=GraveModel3D.ink,B=I('bone'),b=I('bone',.84);
    this.face(I('cloak'),[[-12,.5,3],[-4,.7,5],[7,.4,3],[6,.6,-3],[-3,.8,-5],[-11,.5,-3]]);this.box(-3,.2,-2,12,.9,2.4,I('cloak',.8));
    this.beam([-10,1.5,0],[3.5,1.5,0],1,b);
    for(let i=0;i<5;i++){const x=-9+i*2.6;for(const s of [-1,1]){this.beam([x,1.6,0],[x+.3,3.8,2.3*s],.7,B);this.beam([x+.3,3.8,2.3*s],[x+.5,1,3.6*s],.65,b)}}
    for(const [x,z,X,Z] of [[-11,1,-18,3],[-11,-1,-17.5,-3],[2,3.6,6.5,6.4]]){this.beam([x,1,z],[X,1,Z],.95,B);for(const [u,v] of [[x,z],[X,Z]])this.lathe(u,.3,v,[[0,.8],[.8,1],[1.5,.6]],[b],5)}
    this.lathe(7,.3,-1,[[0,1.7],[1.3,2.5],[3.2,2.7],[4.6,1.8],[5.1,.6]],[B,I('bone',.93)],8);this.box(9.2,.3,-1,1.9,1.6,2.8,b);
    for(const s of [-1,1])this.box(9.35,2.4,-1+s*1.05,.7,1.2,1.05,I('dark'));
    this.beam([-16,.7,9],[3,.7,8.4],1.5,I('blade'));this.beam([3,.9,4.4],[3.2,.9,12.4],1.5,I('guard'));this.beam([3.2,.9,8.4],[8.6,.9,8.2],1.4,I('grip'));this.box(9.2,.1,8.2,2,1.7,2,I('guard'))
  }
  // A cairn's cloth tied to the hilt, its folds in shape f of its wave: white, its colour its instance's.
  cloth(f){
    const at=i=>{const q=i/8;return [i*1.5,Math.sin(f*Math.PI/2-i*.9)*q*1.7-q*1.4,Math.cos(f*Math.PI/2-i*.9)*q*1.3]};
    for(let i=0;i<8;i++){const [x,y,z]=at(i),[X,Y,Z]=at(i+1),h=4-(i>5?1.2:0),H=4-(i>4?1.2:0);this.face(i%3===2?0xcacaca:0xf6f6f6,[[x,y,z],[X,Y,Z],[X,Y+H,Z],[x,y+h,z]])}
  }
  drape(){this.box(0,0,0,9,.8,.9,0x9a9a9a);this.box(0,-11,0,8,11,.35,0xf2f2f2);for(const s of [-1,0,1])this.face(0xe2e2e2,[[s*2.67-1.33,-11,.1],[s*2.67+1.33,-11,.1],[s*2.67,-13,.1]].reverse())}
  flame(){this.lathe(0,0,0,[[0,.35],[.9,.85],[2.2,.5],[3.3,.05]],[0xffb347,0xfff2a8,0xffb347],6)}
  // Your family's wall, a stretch of it along x or z, and its gate: two posts, a beam, a board with the name.
  wall(){
    const I=GraveModel3D.ink,k=this.v%2?'stone':'stone2';
    this.lathe(0,-1,0,[[0,3.9],[3,3.8],[5.4,3.1]],[I(k),I('stone'),I(k,1.08)],6);
    this.lathe(0,4,0,[[0,3],[2.2,2.7],[3.2,1.4]],[I('light'),I(k,1.12)],6);if(this.v>2)this.lathe(0,6.6,0,[[0,2.4],[.8,1.2]],[I('moss')],6)
  }
  gate(){
    const I=GraveModel3D.ink;
    for(const x of [-10,10]){this.box(x,-1,0,2.6,21,2.6,I('wood'));this.beam([x*.92,13.6,0],[x*.5,19,0],1.3,I('wood',.86))}
    this.box(0,19,0,26,2.4,3,I('wood',1.12));this.box(0,22.2,0,15,6.2,1.4,I('wood2'));for(const s of [-1,1])this.box(s*5,21.2,0,.8,1.4,.8,I('iron'));
    for(let i=0;i<2;i++)for(const s of [-1,1])this.box(0,26-i*2.2,s*.8,10-i*3,.9,.3,I('light',.8))
  }
}

class Graves3D extends PropInstances3D{
  constructor(V){super(V);this.tint=new THREE.Color();this.glow=Fire3D.emissive(V.veilU,1)}
  build(key){const [name,v]=key.split(':'),m=new GraveModel3D(+v||0);m[name==='stone'?'stoneMark':name](+v||0);return{geo:m.geometry(),mat:name==='flame'?this.glow:this.solid}}
  dyed(key,x,y,z,k,a,col){const c=this.tint.set(col);this.add(key,x,y,z,k,a,k,c.r,c.g,c.b)}
  // (grave o, on its ground up high, t seconds: its model, its candles' flames, its cloth in colour col)
  stand(o,up,t,col){
    const X=GRAVES3D,k=WORLD_VIEW.build,{x,y:z,kind}=o,s=o.seed|0;
    this.add(kind+':'+s%X.looks,x,up,z,k);
    (X.candles[kind]||[]).forEach(([u,h,v],i)=>{const f=reducedMotion()?1:1+.16*Math.sin(t*9+i*2+s)+.1*Math.sin(t*13.7+i*5);this.add('flame',x+u*k,up+(h-.4)*k,z+v*k,k,0,k*f)});
    if(kind==='cairn')this.dyed('cloth:'+(reducedMotion()?0:Math.floor(t*X.beat+s)%X.wave),x+X.cloth[0]*k,up+X.cloth[1]*k,z,k,0,col);
    if(kind==='crypt')this.dyed('drape',x,up+25.6*k,z+7.4*k,k,0,col)
  }
  // (your family's wall from (x, z) to (X, Z), a stone every step px, each on its own ground; its gate)
  wall(x,z,X,Z,step=3.4){const n=Math.max(1,Math.round(Math.hypot(X-x,Z-z)/step)),k=WORLD_VIEW.build;for(let i=0;i<=n;i++){const u=x+(X-x)*i/n,v=z+(Z-z)*i/n,r=hs(Math.round(u),Math.round(v),838);this.add('wall:'+Math.floor(r*4),u,up3(u,v),v,k*(.9+r*.2),r*6.28,k,.9+r*.16)}}
  gate(x,z){this.add('gate',x,up3(x,z),z,WORLD_VIEW.build)}
}
