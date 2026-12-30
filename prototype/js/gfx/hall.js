'use strict';
/* ---------- a keep's hall, its things (battle/interior.js INTERIOR.hall, InteriorLayout furnish; the owner, 2026-12-30: "Go commander
   mode", the fight inside the keep): the long tables and their benches, the high seat, barrels, a rack of arms, the barricade's
   tables thrown on their sides, a hearth's stones, the banners on the walls. Each drawn two ways from the same
   numbers (INTERIOR.hall table, bench, seat): HallArt, its picture in the 2D view (an obstacle's look, sprites.js obstacleLook: what
   stands free is drawn in the depth order); Hall3D, its model in the 3D view (scenes3d.js Field3D base: into the field's one batch
   of props). Drawing only: where each stands and what it blocks are the layout's. Never a die ---------- */
const HALL_WOOD={top:[0x9c7242,0x8f683a,0xa67c48,0x936c3e],leg:[0x5a3c22,0x6a482a,0x4e341e],dark:[0x4a2f1c,0x5c3a22,0x3e2716],iron:[0x383437,0x4a4548],steel:[0xb8bcc4,0xd4d8de],
  stone:[0x7c766c,0x8e887c,0x6a655c,0x9a9486],gold:0xd29844,pewter:0xb9b6ad,bread:0xc9a25e,cushion:0x8a2630,ash:0x2a2622};
class HallArt{
  // (an obstacle's look, as PX.battleObstacle gives one: s its picture and its foot in it (ax, ay), g its shade on the floor, box)
  static look(o){const f=o.fur;if(!f)return this.none||(this.none={s:mkc(1,1,()=>{}),g:mkc(1,1,()=>{}),ax:0,ay:0,gx:0,gy:0,box:[0,0,0,0]});return f.look||(f.look=this.make(f))}
  static make(f){const [w,h,ax,ay,fn]=this[f.k](f);return{s:mkc(w,h,g=>fn(g,ax,ay)),g:mkc(w,6,g=>{g.fillStyle='rgba(0,0,0,.26)';g.fillRect(1,1,w-2,4)}),ax,ay,gx:ax,gy:4-(h-ay),box:[0,0,w,h]}}
  static hex(n){return '#'+n.toString(16).padStart(6,'0')}
  // (a long table, seen from the south: along the hall its benches before and behind it; across it, before the high seat, bare)
  static table(f){const W=HALL_WOOD,c=HallArt.hex,T=W.top.map(c),[L,D]=INTERIOR.hall.table;
    if(f.turn)return[D+2,L+12,(D>>1)+1,L/2+9,(g,x,y)=>{rect(g,c(W.leg[0]),x-4,y+L/2-8,2,8);rect(g,c(W.leg[0]),x+2,y+L/2-8,2,8);for(let k=0;k<D;k++)rect(g,T[(k>>1)%4],x-5+k,y-L/2-8,1,L);rect(g,c(W.dark[0]),x-5,y+L/2-8,D,2);
      rect(g,c(W.pewter),x-2,y-12,3,2);rect(g,c(W.bread),x-1,y+2,4,3);rect(g,c(W.gold),x+1,y-20,2,2)}];
    return[L+2,26,L/2+1,16,(g,x,y)=>{const h=L/2;rect(g,c(W.dark[0]),x-h,y-15,L,1);rect(g,c(W.leg[1]),x-h,y-14,L,2);rect(g,c(W.leg[2]),x-h+3,y-12,2,2);rect(g,c(W.leg[2]),x+h-5,y-12,2,2);
      rect(g,c(W.leg[0]),x-h+4,y-3,2,7);rect(g,c(W.leg[0]),x+h-6,y-3,2,7);for(let k=0;k<D;k++)rect(g,T[(k>>1)%4],x-h,y-13+k,L,1);for(let k=1;k<4;k++)rect(g,c(W.top[1]),x-h+k*11,y-13,1,D);rect(g,c(W.dark[0]),x-h,y-3,L,2);
      rect(g,c(W.pewter),x-13+Math.round(f.v*6),y-10,3,2);rect(g,c(W.bread),x+4,y-9,5,3);rect(g,c(W.pewter),x+14,y-7,2,2);rect(g,c(W.gold),x-4,y-11,2,2);
      rect(g,c(W.top[2]),x-h,y+2,L,3);rect(g,c(W.leg[0]),x-h,y+5,L,2);rect(g,c(W.leg[2]),x-h+3,y+7,2,2);rect(g,c(W.leg[2]),x+h-5,y+7,2,2)}]}
  // (the lord's high seat, its tall back to the far wall)
  static seat(){const W=HALL_WOOD,c=HallArt.hex;return[14,24,7,22,(g,x,y)=>{rect(g,c(W.dark[2]),x-5,y-21,10,15);rect(g,c(W.dark[0]),x-4,y-20,8,13);rect(g,c(W.gold),x-5,y-22,2,2);rect(g,c(W.gold),x+3,y-22,2,2);rect(g,c(W.gold),x-1,y-18,2,2);
    rect(g,c(W.cushion),x-4,y-8,8,3);rect(g,c(W.leg[1]),x-6,y-9,2,6);rect(g,c(W.leg[1]),x+4,y-9,2,6);rect(g,c(W.dark[1]),x-5,y-5,10,3);rect(g,c(W.dark[2]),x-5,y-2,2,3);rect(g,c(W.dark[2]),x+3,y-2,2,3)}]}
  static barrel(f){const W=HALL_WOOD,c=HallArt.hex;return[10,13,5,12,(g,x,y)=>{rect(g,c(W.leg[0]),x-4,y-11,8,11);rect(g,c(W.leg[1]),x-3,y-11,2,11);rect(g,c(W.top[1]),x,y-11,2,11);rect(g,c(W.iron[0]),x-4,y-9,8,1);rect(g,c(W.iron[0]),x-4,y-3,8,1);rect(g,c(f.v<.5?W.top[0]:W.dark[1]),x-3,y-12,6,2)}]}
  static rack(){const W=HALL_WOOD,c=HallArt.hex;return[18,19,9,18,(g,x,y)=>{rect(g,c(W.leg[0]),x-8,y-13,2,13);rect(g,c(W.leg[0]),x+6,y-13,2,13);rect(g,c(W.leg[1]),x-8,y-11,16,2);rect(g,c(W.leg[1]),x-8,y-4,16,1);
    for(let k=0;k<4;k++){const u=x-5+k*3;rect(g,c(W.top[k%4]),u,y-15,1,15);rect(g,c(W.steel[k&1]),u,y-18,1,3)}}]}
  // (a table thrown on its side across the way, one of the barricade's: its top standing, its legs toward the hall)
  static bar(f){const W=HALL_WOOD,c=HallArt.hex,v=f.v;
    if(f.turn)return[9,18,3,9,(g,x,y)=>{y+=8;rect(g,c(W.dark[0]),x-2,y-17,4,17);rect(g,c(W.top[v<.5?0:2]),x-1,y-17,2,16);rect(g,c(W.leg[0]),x+2,y-13,4,1);rect(g,c(W.leg[0]),x+2,y-4,4,1)}];
    return[16,12,8,7,(g,x,y)=>{y+=4;rect(g,c(W.dark[0]),x-8,y-11,16,11);for(let k=0;k<4;k++)rect(g,c(W.top[(k+(v<.5?0:1))%4]),x-8+k*4,y-11,4,10);rect(g,c(W.dark[1]),x-8,y-6,16,1);rect(g,c(W.iron[0]),x-7,y-10,1,1);rect(g,c(W.iron[0]),x+6,y-10,1,1)}]}
  // (a banner hung on a north wall's face: its cloth in its realm's colour col, its foot the floor at (x, y))
  static banner(g,x,y,col){const d=shade(col,.62),l=shade(col,1.3);rect(g,'#2a2420',x-4,y-10,9,1);rect(g,col,x-3,y-9,7,7);rect(g,d,x-3,y-9,1,7);rect(g,l,x,y-7,1,3);rect(g,l,x-1,y-6,3,1);rect(g,col,x-3,y-2,2,1);rect(g,col,x+2,y-2,2,1);rect(g,'#d29844',x-3,y-9,7,1)}
}
/* (the same things as models: each made of boards and blocks in the wood's own shades, never one colour (the owner, 2026-12-28:
   "avoid using one-colored things like this"), a man standing 16 beside them. add(b, o): piece o {k, x, y, turn, v, up, col} into
   the batch b (gfx/props3d.js PropBatch3D face, belt). u runs along the piece, v across it, h up; turn lays u along the field's y) */
class Hall3D{
  static add(b,o){const f=Hall3D[o.k];if(f)f(Hall3D.at(b,o),o)}
  // (the piece's own frame: p(u, v, h) a point of the field; box(u0, u1, v0, v1, h0, h1, cols): its four sides in cols by turns, its top the first)
  static at(b,o){const up=o.up||0,p=(u,v,h)=>o.turn?[o.x-v,up+h,o.y+u]:[o.x+u,up+h,o.y+v];
    const box=(u0,u1,v0,v1,h0,h1,cols,top=cols[0])=>{const R=h=>[p(u0,v0,h),p(u1,v0,h),p(u1,v1,h),p(u0,v1,h)];b.belt(R(h0),R(h1),cols);b.face(top,R(h1))};
    return{b,p,box}}
  static table({box},o){const W=HALL_WOOD,[L,D,H]=INTERIOR.hall.table,B=INTERIOR.hall.bench,h=L/2,n=4;
    for(let k=0;k<n;k++)box(-h,h,-D/2+k*D/n,-D/2+(k+1)*D/n,H-1.2,H,[W.top[(k+1)%4],W.leg[1]],W.top[k%4]);
    for(const u of [-h+6,h-6]){box(u-1,u+1,-D/2+1,D/2-1,0,H-1.2,W.leg);box(u-1.6,u+1.6,-D/2+.4,D/2-.4,0,.9,W.dark)}
    box(-h+6,h-6,-.6,.6,2.6,3.5,W.dark);
    box(-13+o.v*6,-11+o.v*6,-1.5,.5,H,H+2,[W.pewter,0x9a978e]);box(4,9,-2.5,1.5,H,H+.9,[W.bread,0xa8823f]);box(14,15.6,1,2.6,H,H+1.8,[W.pewter,0x9a978e]);box(-4.5,-3,-3,-1.5,H,H+2.2,[W.gold,0xa8762f]);
    if(o.turn)return;
    for(const s of [-1,1]){const v=s*B[3];box(-h,h,v-B[1]/2,v+B[1]/2,B[2]-.9,B[2],[W.top[2],W.leg[0]],W.top[s<0?1:3]);for(const u of [-h+5,h-5])box(u-.8,u+.8,v-B[1]/2+.3,v+B[1]/2-.3,0,B[2]-.9,W.leg)}}
  static seat({box},o){const W=HALL_WOOD,[S,D,H]=INTERIOR.hall.seat,w=S/2;
    box(2.4,3.6,-w,w,0,H,W.dark,W.dark[1]);box(2.2,3.8,-w-.5,-w+1,H,H+1.6,[W.gold,0xa8762f]);box(2.2,3.8,w-1,w+.5,H,H+1.6,[W.gold,0xa8762f]);box(2,2.5,-1,1,H-6,H-4,[W.gold,0xa8762f]);
    box(-D/2,2.4,-w,w,4,5.2,W.leg,W.leg[1]);box(-D/2+.5,2,-w+1,w-1,5.2,6,[W.cushion,0x6a1c26]);
    for(const s of [-1,1]){box(-D/2,2.4,s*w-.5,s*w+.5,5.2,8.6,W.dark);box(-D/2,-D/2+1.2,s*w-.6,s*w+.6,0,5.2,W.dark)}}
  static barrel({b,p},o){const W=HALL_WOOD,ring=(r,h)=>Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4;return p(Math.cos(a)*r,Math.sin(a)*r,h)}),S=[W.leg[0],W.top[1],W.leg[1],W.top[3]];
    const R=[[3.4,0],[3.5,.9],[4.2,4.6],[3.5,8.4],[3.4,9.2]].map(([r,h])=>ring(r,h));b.belt(R[0],R[1],W.iron);b.belt(R[1],R[2],S);b.belt(R[2],R[3],S);b.belt(R[3],R[4],W.iron);b.face(o.v<.5?W.top[0]:W.dark[1],R[4])}
  static rack({box}){const W=HALL_WOOD;for(const u of [-7,7])box(u-.7,u+.7,-.7,.7,0,13,W.leg);box(-7,7,-.5,.5,3.6,4.4,W.dark);box(-7,7,-.5,.5,10.4,11.2,W.dark);
    for(let k=0;k<4;k++){const u=-4.5+k*3;box(u-.3,u+.3,.6,1.2,0,15,[W.top[k%4],W.leg[k%3]]);box(u-.45,u+.45,.5,1.3,15,17.6,W.steel)}}
  // (the barricade's piece: a table's top standing on its edge across the way, its trestles behind it)
  static bar({box},o){const W=HALL_WOOD,n=4,k0=o.v<.5?0:1;for(let k=0;k<n;k++)box(-7+k*3.5,-3.5+k*3.5,-1,1,0,10,[W.top[(k+k0)%4],W.top[(k+k0+2)%4]],W.leg[1]);
    box(-7,7,.7,1.2,4.6,5.6,W.dark);for(const u of [-5,5])box(u-.8,u+.8,.7,6,8.4,9.6,W.leg);box(-6.5,6.5,1.6,5.6,0,4.4,W.leg,W.top[2]);// (a bench thrown down behind it)
    if(o.v>.5)box(-5+o.v*4,1+o.v*4,1.8,5.4,4.4,8.2,[W.top[1],W.dark[0]],W.top[3])}
  static hearth({b,p,box}){const W=HALL_WOOD,n=10;b.face(W.ash,Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return p(Math.cos(a)*7,Math.sin(a)*5.4,.2)}));
    for(let i=0;i<n;i++){const a=i/n*2*Math.PI,u=Math.cos(a)*8,v=Math.sin(a)*6.2,c=W.stone[i%4];box(u-1.7,u+1.7,v-1.4,v+1.4,0,2.4+(i%3)*.5,[c,W.stone[(i+2)%4]],W.stone[(i+1)%4])}
    box(-4.5,4.5,-1,1,.2,1.9,[0x3a2416,0x2a1a10],0x4a2e1a);box(-1,1,-3.8,3.8,1.2,2.8,[0x33200f,0x241509],0x402812)}
  // (hung from a rod out of the north wall: the cloth in its colour, a darker hem, a paler lozenge, two tails)
  static banner({b,p,box},o){const c=parseInt(o.col.slice(1),16),m=(k,f)=>Math.min(255,Math.round((c>>k&255)*f))<<k,sh=f=>m(16,f)|m(8,f)|m(0,f),z=3,top=21.5;
    box(-4.2,4.2,z-.35,z+.35,top,top+.7,HALL_WOOD.iron);box(-.4,.4,-1,z,top+.1,top+.6,HALL_WOOD.iron);
    b.face(c,[p(-3.5,z,top),p(3.5,z,top),p(3.5,z,11),p(-3.5,z,11)]);b.face(sh(.62),[p(-3.5,z+.02,top),p(3.5,z+.02,top),p(3.5,z+.02,top-1.6),p(-3.5,z+.02,top-1.6)]);
    b.face(sh(1.35),[p(0,z+.04,18.4),p(2,z+.04,16),p(0,z+.04,13.6),p(-2,z+.04,16)]);b.face(c,[p(-3.5,z,11),p(-.4,z,11),p(-1.9,z,8.4)]);b.face(sh(.8),[p(.4,z,11),p(3.5,z,11),p(1.9,z,8.4)])}
}
