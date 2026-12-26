'use strict';
/* A building's real parts in the 3D view (the owner, 2026-12-23: "Can you redesign the 3d building to have a proper structures and
   portions. As well as textures and shaders?"). The model is the 2D picture's: flat walls with doors and windows painted on them.
   Here, over a model's faces (buildings3d.js modelMesh, after Round3D): each door and window on a flat wall is cut into it and set
   back, its reveal and a sill or a step and a lintel standing out; a forge's painted fire is hollowed out into a hearth; a house stands on a stone plinth; a pitched roof has its ridge;
   a chimney is slimmer and capped. Then its sheet (relief): joints and courses lit from above, shade at a wall's foot and under its
   eaves. The model, its 2D pictures and its footing are as they were. Lengths in map px as a lot's building is laid (a px of
   the model at its coarsest) */
const BUILD3D={
  on:true,
  // an opening: how deep it is set back; a window is its panes' box (these materials), a door (kinds) all but its frame's
  // (these); the least share of that box they fill, its least size (texels); a door this near the wall's foot has a step
  open:{deep:1,pane:['glass','dark','moon','crystal'],door:/Door|Barn|Hatch/,frame:['stone','sylvanStone','timber','log','bark','bone','iron'],fill:.5,min:3,low:2.5},
  // a forge's mouth (its painted fire's kinds; fire: its flame's letters, in: all that is in the mouth; min: the least width cut, texels): how deep the hearth goes in
  // and how much of its wall is left behind it, how much narrower its back is (a share), the table it stands on (how far out of the
  // wall, past the mouth) and the iron hood over it (how far out, how high); how warm the fire lights its stones
  hearth:{min:4,kinds:/^Forge|^Glow/,fire:/[oOfF]/,in:/[#ioOfF]/,deep:4.5,left:1,splay:.12,table:{out:1.5,past:.8},hood:{out:1,h:1.6,past:.5},warm:1},
  // a window's sill and a door's lintel (how far out, how thick, how far past the opening each side), a door's step
  sill:{out:.55,h:.5,past:.5},lintel:{out:.45,h:.6,past:.6},step:{out:1.3,h:.45,past:.4},
  // over the elves' openings (kinds) a pointed hood, not a lintel: two ribs (how thick, how high their point by the opening's width)
  hood:{kinds:/Elf/,w:.7,rise:.62,mat:'sylvanStone'},
  // walls whose sills, steps and plinths are of their own stone, not grey
  own:['sylvanStone'],
  // their material by the wall's: timber on wooden walls (these), stone on the rest
  wood:['plank','log','timber','bark','elfwood','daub','whitewash'],
  // a house's plinth: its height, how far it stands out, the shortest and the lowest wall that has one; not under these
  plinth:{h:1.3,out:.3,min:7,tall:6,not:['canvas','hide','linen','leaf','canopy','awning','thatch']},
  // a ridge: its thickness, how far it sits over the roof; of the roof's own material on these, a pole on those
  ridge:{w:1,up:.15,own:['tile','slate','shingle'],pole:['thatch','hide']},
  // a chimney: its width's share kept, its cap's height and how far it stands out
  chimney:{slim:.72,cap:.5,out:.3},
  // a framed wall's corner posts: their width, how far they stand out
  post:{w:1,out:.22},
  // the sheet (texels): an edge beside a joint this much lighter (under it) or darker (over it), at its side likewise (a joint: a
  // texel under this share of its neighbour's light); a wall's foot this much darker, fading over this many texels, under its
  // eaves and under an opening's head likewise
  relief:{edge:.1,side:.05,joint:.82,foot:.2,footH:5,eave:.26,eaveH:5,head:.3,headH:2},
  // the light on it (Build3D lit). sky: what faces down and what faces up x these (the sky's cool light from above). glass: a
  // pane's share of the sky's colour, more at a low angle (rim), the sun's glint on it (its sharpness, its strength). wet: rain
  // darkens it this much and lays this much sheen on what faces up. snow: it lies on what faces up more than lie[0] (all of it
  // from lie[1]), its colour; the weather's kinds that wet it and that snow on it; the seconds it takes to come and go
  lit:{sky:[.9,1.06],glass:{sky:[.56,.7,.86],share:.3,rim:.45,sharp:28,glint:.9},wet:{dark:.24,sheen:.22},
    snow:{lie:[.3,.62],col:[.93,.95,1]},kinds:{wet:{rain:.7,storm:1},snow:{snow:.7,blizzard:1}},ease:25,
    // (a holding's walls, worn (the owner, 2026-12-26: "Also wall textures"): their stone lighter and darker by patches (their size, how much),
    //  the rain's runs down them ([wide, long, how much]), damp from the ground up ([how much, how high], its colour))
    wear:{patch:15,tone:.26,run:[1.6,16,.16],damp:[.8,3.2],col:[.62,.68,.56]}}
};
// (the weather on the buildings: x how wet, y how snowed on, where you look)
const BUILD3D_U={bWx:{value:null}};
class Build3D extends Round3D{
  // (faces: the model's as they are to be laid; h: a model height's as it stands. Its lengths by the model's own fineness, so a
  //  model laid larger has larger parts)
  static faces(m,faces,h){
    if(!BUILD3D.on)return faces;
    const B=new Build3D(m,[]);B.h=h;B.k=m.detail||1;B.out=[];B.faces=faces;
    const roofed=new Set(faces.filter(f=>f.cls==='roof'&&f.part).map(f=>f.part));
    for(let f of faces){
      if(Build3D.chimney(f)){B.out.push(...B.slim(f,faces));continue}
      if(!Build3D.plain(f)){B.out.push(f);continue}
      const R=Build3D.rect(f);if(!R){B.out.push(f);continue}
      if(roofed.has(f.part))f={...f,eave:1};
      B.wall(f,R)
    }
    B.ridges(faces);
    return B.out.sort((a,b)=>(b.fh||0)-(a.fh||0))
  }
  static plain=f=>f.cls==='wall'&&!f.round&&!f.gable&&!f.tall&&!f.sm&&f.P.length===4&&!!f.eu&&!!f.ev;
  static chimney=f=>!f.tall&&f.cap&&(f.cls==='wall'||f.cls==='top')&&/chimney|^ch/.test(f.part||'');
  static uv(f,P){const d=[P[0]-f.O[0],P[1]-f.O[1],P[2]-f.O[2]];return[(d[0]*f.eu[0]+d[1]*f.eu[1]+d[2]*f.eu[2])*f.su+(f.uo||0),d[0]*f.ev[0]+d[1]*f.ev[1]+d[2]*f.ev[2]]}
  // (a wall's box of texels and the point at each: null where its corners are not square to them)
  static rect(f){
    const T=f.P.map(P=>Build3D.uv(f,P)),us=T.map(t=>t[0]),vs=T.map(t=>t[1]),U0=Math.min(...us),U1=Math.max(...us),V0=Math.min(...vs),V1=Math.max(...vs),e=.01;
    if(U1-U0<1||V1-V0<1||T.some(t=>Math.min(t[0]-U0,U1-t[0])>e||Math.min(t[1]-V0,V1-t[1])>e))return null;
    const at=(a,b)=>f.P[T.findIndex(t=>Math.abs(t[0]-a)<e&&Math.abs(t[1]-b)<e)],A=at(U0,V0),Bp=at(U1,V0),Dp=at(U0,V1);
    if(!A||!Bp||!Dp)return null;
    return{U0,U1,V0,V1,at:(u,v)=>A.map((c,i)=>c+(Bp[i]-c)*(u-U0)/(U1-U0)+(Dp[i]-c)*(v-V0)/(V1-V0))}
  }
  // (the part of decal d that is set back, in its wall's texels [u0, v0, u1, v1]: null, it stays paint)
  static hole(d){
    if(BUILD3D.hearth.kinds.test(d.kind))return Build3D.mouth(d);
    const K=BUILD3D.open,door=K.door.test(d.kind);let a=1e9,b=1e9,A=-1,Bm=-1,n=0;
    const inn=ch=>{if(ch==='.')return false;const mat=PX.decalMat(ch);return door?!K.frame.includes(mat):K.pane.includes(mat)};
    for(let r=0;r<d.h;r++)for(let c=0;c<d.w;c++)if(inn(d.rows[r][c])){a=Math.min(a,c);A=Math.max(A,c);b=Math.min(b,r);Bm=Math.max(Bm,r)}
    if(A<0)return null;
    for(let r=b;r<=Bm;r++)for(let c=a;c<=A;c++)if(inn(d.rows[r][c]))n++;
    const w=A-a+1,hh=Bm-b+1;if(w<K.min||hh<K.min||n<K.fill*w*hh)return null;
    return{u0:d.u0+a,v0:d.v0+d.h-1-Bm,u1:d.u0+A+1,v1:d.v0+d.h-Bm+hh-1,door}
  }
  // (a forge's mouth in its decal d: from its lowest flame up to its hood)
  static mouth(d){
    const K=BUILD3D.hearth,rows=d.rows.map(r=>[...r].map((c,i)=>K.in.test(c)?i:-1).filter(i=>i>=0)),low=d.rows.findLastIndex(r=>K.fire.test(r)),top=rows.findIndex(r=>r.length);
    if(low<0)return null;const us=rows.slice(top,low+1).flat(),a=Math.min(...us),b=Math.max(...us)+1;
    return{u0:d.u0+a,v0:d.v0+d.h-1-low,u1:d.u0+b,v1:d.v0+d.h-top,forge:true}
  }
  tr(P){const D=PX.MODEL_CAMERA.depth;return[P[0],P[1]/D,this.h(P[2])]}
  // (a wall's way out on the true plan, one long)
  static way(f){const D=PX.MODEL_CAMERA.depth,x=f.out?f.out[0]:0,y=f.out?f.out[1]/D:1,l=Math.hypot(x,y)||1;return[x/l,y/l]}
  // (the frame of what stands on a wall: x along it from a toward b, q out of it, w up from a; N: its way out)
  on(a,b,N){const e=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...e)||1;e[0]/=l;e[1]/=l;const s=N[0]*e[1]-N[1]*e[0]>0?1:-1,n=[e[1]*s,-e[0]*s];
    this.point=(x,q,w)=>[a[0]+e[0]*x+n[0]*q,a[1]+e[1]*x+n[1]*q,a[2]+w];return l}
  // (a slab standing q out of the wall: its front, top and ends; under: its underside too)
  proud(x0,x1,q,z0,z1,mat,sh=0,under=false){
    this.face([[x0,q,z0],[x1,q,z0],[x1,q,z1],[x0,q,z1]],mat,sh);this.face([[x0,0,z1],[x1,0,z1],[x1,q,z1],[x0,q,z1]],mat,sh);
    for(const x of [x0,x1])this.face([[x,0,z0],[x,q,z0],[x,q,z1],[x,0,z1]],mat,sh+1);
    if(under)this.face([[x0,0,z0],[x1,0,z0],[x1,q,z0],[x0,q,z0]],mat,sh+2)
  }
  // A wall: cut round its openings, each set back with its reveal, sill or step and lintel; its plinth.
  wall(f,R){
    const K=BUILD3D,k=this.k,D=PX.MODEL_CAMERA.depth,N=Build3D.way(f),holes=[];
    // (a forge painted wider than a narrow wing's wall: its mouth as wide as the wall has room for)
    for(const d of f.dec||[]){let H=Build3D.hole(d);if(!H)continue;if(H.forge){H={...H,u0:Math.max(H.u0,R.U0+1),u1:Math.min(H.u1,R.U1-1),v1:Math.min(H.v1,R.V1-1)};if(H.u1-H.u0<K.hearth.min)continue}
      if(H.u0<R.U0+1||H.u1>R.U1-1||H.v0<R.V0-.01||H.v1>R.V1-1)continue;
      if(!holes.some(o=>H.u0<o.u1&&o.u0<H.u1&&H.v0<o.v1&&o.v0<H.v1))holes.push({...H,d})}
    const wood=K.wood.includes(f.mat),rock=K.own.includes(f.mat)?f.mat:'stone',trim=wood?'timber':rock,a0=this.tr(R.at(R.U0,R.V0)),b0=this.tr(R.at(R.U1,R.V0)),ext={vb:[R.V0,R.V1],low:R.at(R.U0,R.V0)[2]<1.5};
    if(!holes.length)this.out.push({...f,...ext});
    else{
      // (the wall left round them: the grid of their edges, its cells joined in rows, rows alike joined up)
      const us=[...new Set([R.U0,R.U1,...holes.flatMap(o=>[o.u0,o.u1])])].sort((a,b)=>a-b),vs=[...new Set([R.V0,R.V1,...holes.flatMap(o=>[o.v0,o.v1])])].sort((a,b)=>a-b),
        cut=(i,j)=>{const u=(us[i]+us[i+1])/2,v=(vs[j]+vs[j+1])/2;return holes.some(o=>u>o.u0&&u<o.u1&&v>o.v0&&v<o.v1)},open=new Map(),
        put=(a,b,c,d)=>this.out.push({...f,...ext,P:[R.at(a,c),R.at(b,c),R.at(b,d),R.at(a,d)]});
      for(let j=0;j<=vs.length-1;j++){const runs=new Set();
        if(j<vs.length-1)for(let i=0;i<us.length-1;){if(cut(i,j)){i++;continue}let e=i;while(e<us.length-1&&!cut(e,j))e++;runs.add(i+','+e);i=e}
        for(const [key,j0] of [...open]){if(runs.has(key))continue;const [i,e]=key.split(',').map(Number);put(us[i],us[e],vs[j0],vs[j]);open.delete(key)}
        for(const key of runs)if(!open.has(key))open.set(key,j)}
      const r=K.open.deep*k,sx=N[0]*r,sy=N[1]*r*D;
      for(const o of holes){
        const back=P=>[P[0]-sx,P[1]-sy,P[2]],c=[[o.u0,o.v0],[o.u1,o.v0],[o.u1,o.v1],[o.u0,o.v1]].map(([u,v])=>R.at(u,v));
        if(o.forge){this.hearth(f,c.map(P=>this.tr(P)),N,a0[2]);continue}
        this.out.push({...f,O:back(f.O),P:c.map(back),dec:[o.d],prio:0,hb:o.v1});
        this.on(this.tr(c[0]),this.tr(c[1]),N);const L=Math.hypot(this.tr(c[1])[0]-this.tr(c[0])[0],this.tr(c[1])[1]-this.tr(c[0])[1]),top=this.h(c[3][2])-this.h(c[0][2]);
        // (its reveal: the two sides and its floor; its head is not seen from above)
        for(const x of [0,L])this.face([[x,-r,0],[x,0,0],[x,0,top],[x,-r,top]],o.door?trim:f.mat,x?1:2);
        this.face([[0,-r,0],[L,-r,0],[L,0,0],[0,0,0]],o.door?rock:trim,0);
        if(o.door){const S=K.step,T=K.lintel,drop=this.h(c[0][2])-a0[2];if(o.v0-R.V0<=K.open.low*k)this.proud(-S.past*k,L+S.past*k,S.out*k,-drop,drop>.1?0:S.h*k,rock);
          if(!K.hood.kinds.test(o.d.kind))this.proud(-T.past*k,L+T.past*k,T.out*k,top,top+T.h*k,trim,1,true)}
        else{const S=K.sill;this.proud(-S.past*k,L+S.past*k,S.out*k,-S.h*k,0,trim,0,true)}
        if(K.hood.kinds.test(o.d.kind))this.hood(L,top)
      }
    }
    const P=K.plinth,L=this.on(a0,b0,N),top=this.h(R.at(R.U0,R.V1)[2])-a0[2];
    // (a framed wall's corner posts)
    if(f.frame&&!f.fine&&L>4*K.post.w*k)for(const x of [0,L-K.post.w*k])this.proud(x,x+K.post.w*k,K.post.out*k,0,top,'timber',1);
    // (its plinth)
    if(f.dw!=null&&!f.fine&&L>=P.min*k&&R.V1-R.V0>=P.tall*k&&R.at(R.U0,R.V0)[2]<1.5&&!P.not.some(n=>f.mat.includes(n))){
      const o=P.out*k,doors=holes.filter(h=>h.door&&h.v0-R.V0<=K.open.low*k).map(h=>[(h.u0-R.U0)/(R.U1-R.U0)*L,(h.u1-R.U0)/(R.U1-R.U0)*L]).sort((a,b)=>a[0]-b[0]);let x=-o;
      for(const [d0,d1] of [...doors,[L+o,L+o]]){if(d0-x>.5*k)this.proud(x,d0,o,0,P.h*k,rock,wood?0:1);x=d1}
    }
  }
  // Two ribs of stone that meet in a point over an opening L wide, its head at z.
  hood(L,z){const K=BUILD3D.hood,w=K.w*this.k,q=w*.4,h=L*K.rise,s=z-h*.35;for(const [a,b] of [[-w*.7,L*.18],[L+w*.7,L*.82]]){this.beam([a,q,s-w*.3],[b,q,s+h*.75],w,K.mat);this.beam([b,q,s+h*.75],[L/2,q,s+h*1.35],w,K.mat)}}
  /* A forge's hearth (c: its mouth's corners in wall f, N the way out of it, z the wall's foot): hollow, its stones lit by its fire, a
     bed of coals on a table of stone standing out under it, an iron hood over it. The fire itself burns on the bed (its ember face:
     hearthsOf): gfx/hearths.js */
  hearth(f,c,N,z){
    const K=BUILD3D.hearth,k=this.k,L=this.on(c[0],c[1],N),H=c[3][2]-c[0][2],way=p=>p[0]*N[0]+p[1]*N[1],own=this.faces.filter(g=>g.part===f.part&&g.cls==='wall').flatMap(g=>g.P.map(p=>way(this.tr(p)))),
      r=Math.max(.5*k,Math.min(K.deep*k,Math.max(...own)-Math.min(...own)-K.left*k)),s=L*K.splay,warm=(P,sh)=>{this.face(P,'stone',sh);this.out.at(-1).warm=K.warm},T=K.table,o=Math.min(T.out*k,r),W=K.hood,p=T.past*k,h=W.past*k,m=Math.min(L*.08,.6*k);
    warm([[s,-r,0],[L-s,-r,0],[L-s,-r,H],[s,-r,H]],2);warm([[0,0,0],[s,-r,0],[s,-r,H],[0,0,H]],2);warm([[L-s,-r,0],[L,0,0],[L,0,H],[L-s,-r,H]],2);
    this.face([[0,0,H],[L,0,H],[L-s,-r,H],[s,-r,H]],'iron',3);this.face([[0,0,0],[L,0,0],[L-s,-r,0],[s,-r,0]],'stone',1);
    // (its table, and its bed of coals from the back of the hollow out onto it)
    this.proud(-p,L+p,o,z-c[0][2],0,'stone',0);
    const e=.12*k;this.face([[s+m,-r*.92,e],[L-s-m,-r*.92,e],[L-m*2,o*.55,e],[m*2,o*.55,e]],'ember');Object.assign(this.out.at(-1),{cls:'top',room:H});
    // (its hood: a sloping sheet of iron, its ends, its lip)
    const w=W.out*k,u=W.h*k,l=.35*k,a=-h,b=L+h;
    this.face([[a,w,H+l],[b,w,H+l],[b-u*.4,0,H+u+l],[a+u*.4,0,H+u+l]],'iron');this.face([[a,w,H],[b,w,H],[b,w,H+l],[a,w,H+l]],'iron',1);
    for(const [x,y] of [[a,a+u*.4],[b,b-u*.4]])this.face([[x,0,H],[x,w,H],[x,w,H+l],[y,0,H+u+l]],'iron',2)
  }
  /* Where the fires of a model burn (faces: as laid; at: where a point of one is in its mesh): each bed of embers seen from above (a
     forge's, a brazier's, a fire pit's). Each {x, y, z: its middle, w, d: half its length and its width, ax, az: the way it is
     long, room: how high a flame has over it}, the largest first */
  static hearthsOf(faces,at){
    return faces.filter(f=>f.mat==='ember'&&f.cls!=='wall').map(f=>{
      const P=f.P.map(p=>at(p,f)),c=[0,1,2].map(i=>P.reduce((s,p)=>s+p[i],0)/P.length),room=f.room?at([0,0,f.P[0][2]+f.room],f)[1]-c[1]:1/0;
      if(P.length!==4){const r=Math.max(...P.map(p=>Math.hypot(p[0]-c[0],p[2]-c[2])));return{x:c[0],y:c[1],z:c[2],w:r,d:r,ax:1,az:0,room}}
      // (a four-sided bed: its two ways, the middles of its sides to those over against them)
      const way=(a,b,c,d)=>[0,2].map(i=>(P[b][i]-P[a][i]+P[c][i]-P[d][i])/2),[e,g]=[way(0,1,2,3),way(1,2,3,0)].sort((a,b)=>Math.hypot(...b)-Math.hypot(...a)),l=Math.hypot(...e)||1;
      return{x:c[0],y:c[1],z:c[2],w:l/2,d:Math.hypot(...g)/2,ax:e[0]/l,az:e[1]/l,room}
    }).sort((a,b)=>b.w*b.d-a.w*a.d)
  }
  /* A sheet's relief and shade (buildings3d.js facesMesh: rects its faces' boxes of texels, D its px, S its width, H its height):
     each texel beside a joint lit as an edge is from above, a wall darker at its foot and under its eaves, an opening under its
     head. A window's glass is left as it is. */
  static relief(rects,D,S,H){
    const K=BUILD3D.relief;if(!BUILD3D.on)return;
    for(const r of rects){
      const f=r.f,w=r.w,h=r.h;if(r.ay+h+1>H||f.mat==='dark')continue;
      if(f.cloth)Cloth3D.soften(r,D,S);// (cloth: soft and woven, its seams no joints: gfx/cloth3d.js)
      const L=new Float32Array(w*h),at=(i,j)=>L[Math.max(0,Math.min(h-1,j))*w+Math.max(0,Math.min(w-1,i))];
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=((r.ay+j)*S+r.ax+i)*4;L[j*w+i]=D[o]*.3+D[o+1]*.59+D[o+2]*.11}
      for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){
        const ci=Math.max(0,Math.min(w-1,i)),cj=Math.max(0,Math.min(h-1,j));if(r.g&&r.g[cj*w+ci])continue;
        const l=L[cj*w+ci],e=l*K.joint,v=r.v0+cj+.5;let g=1;
        if(l>24&&!f.cloth){g+=at(ci,cj+1)<e?K.edge:at(ci,cj-1)<e?-K.edge:0;g+=at(ci-1,cj)<e?K.side:at(ci+1,cj)<e?-K.side:0}
        if(f.vb){if(f.low)g-=K.foot*Math.max(0,1-(v-f.vb[0])/K.footH);if(f.eave)g-=K.eave*Math.max(0,1-(f.vb[1]-v)/K.eaveH)}
        if(f.hb)g-=K.head*Math.max(0,Math.min(1,(v-f.hb+K.headH)/K.headH));
        // (a tent's way in, darker the deeper along it: gfx/flaps3d.js)
        if(f.gloom)g*=f.gloom[0]+(f.gloom[1]-f.gloom[0])*(ci+.5)/w;
        if(g===1&&!f.warm)continue;const o=((r.ay+j)*S+r.ax+i)*4;
        // (a hearth's stones in its fire's light, less the higher)
        if(f.warm){const q=f.warm*(1-cj/h);D[o]=D[o]*(1+.9*q)+70*q;D[o+1]=D[o+1]*(1+.35*q)+22*q;D[o+2]*=1-.25*q}
        for(let c=0;c<3;c++)D[o+c]=Math.max(0,Math.min(255,D[o+c]*g))
      }
    }
  }
  /* The light on a building: material m (veiled: view3d.js) with the sky's light from above, the sky and the sun's glint in its
     glass (its windows: the picture its lit windows are read from), rain's dark and sheen and snow lying on what faces up (lie: how
     much lies on it whatever the weather). One program for all of them. */
  static lit(m,lie=0,worn=0){
    if(!BUILD3D.on||m.isMeshBasicMaterial)return m;
    const K=BUILD3D.lit,was=m.onBeforeCompile,key=m.customProgramCacheKey(),f=v=>v.toFixed(3),v3=c=>'vec3('+c.map(f).join(',')+')',U=BUILD3D_U;
    if(!U.bWx.value)U.bWx.value=new THREE.Vector2(0,0);
    m.onBeforeCompile=s=>{was(s);Object.assign(s.uniforms,U,{bLie:{value:lie},bWorn:{value:worn}});
      s.vertexShader='varying vec3 vBn;varying float vBy;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvBn=normalize(mat3(modelMatrix)*normal);vBy=position.y;');
      s.fragmentShader='uniform vec2 bWx;uniform float bLie,bWorn;varying vec3 vBn;varying float vBy;float bUp_,bGl_;\nfloat bHash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n'+
        'float bSoft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bHash(i),bHash(i+vec2(1.,0.)),f.x),mix(bHash(i+vec2(0.,1.)),bHash(i+1.),f.x),f.y);}\n'+s.fragmentShader
        .replace('#include <map_fragment>','#include <map_fragment>\nbUp_=gl_FrontFacing?vBn.y:-vBn.y;bGl_=0.;\n#ifdef USE_EMISSIVEMAP\nbGl_=step(.5,texture2D(emissiveMap,vEmissiveMapUv).r);\n#endif\n'+
          'diffuseColor.rgb*=mix('+f(K.sky[0])+','+f(K.sky[1])+',bUp_*.5+.5)*(1.-'+f(K.wet.dark)+'*bWx.x*(1.-bGl_));\n'+
          // (a wall's wear (lit: worn; BUILD3D.lit.wear): it runs on over the whole ring, by its place in the world)
          'if(bWorn>0.){vec3 bp_=floor(vLampW*2.)*.5;float ba_=abs(vBn.x)>abs(vBn.z)?bp_.z:bp_.x,bh_=floor(vBy*2.)*.5,bv_=1.-smoothstep(.3,.7,abs(bUp_));\n'+
          'float bt_=bSoft(vec2(ba_+bp_.x*.3,bh_+bp_.z*.3)/'+f(K.wear.patch)+')-.5,br_=smoothstep(.62,.95,bSoft(vec2(ba_/'+f(K.wear.run[0])+',bh_/'+f(K.wear.run[1])+')))*bv_,bd_=bv_*exp(-max(bh_,0.)/'+f(K.wear.damp[1])+')*(.6+.8*bSoft(vec2(ba_/5.,1.)));\n'+
          'diffuseColor.rgb*=1.+bWorn*('+f(K.wear.tone)+'*bt_-'+f(K.wear.run[2])+'*br_);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*'+v3(K.wear.col)+',min(1.,bWorn*'+f(K.wear.damp[0])+'*bd_));}\n'+
          'float bSn_=max(bLie,bWx.y)*smoothstep('+f(K.snow.lie[0])+','+f(K.snow.lie[1])+',bUp_);bSn_=step(bHash(floor(vLampW.xz*2.))*.9+.1,bSn_)*(1.-bGl_);\n'+
          'diffuseColor.rgb=mix(diffuseColor.rgb,'+v3(K.snow.col)+'*(.84+.3*dot(diffuseColor.rgb,vec3(.3,.59,.11))),bSn_);')
        .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nvec3 bV_=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);float bF_=pow(1.-abs(dot(normal,bV_)),3.);\n'+
          'vec3 bSky_='+v3(K.glass.sky)+'*(reflectedLight.indirectDiffuse+reflectedLight.directDiffuse)*RECIPROCAL_PI;\n'+
          'float bG_=bGl_*('+f(K.glass.share)+'+'+f(K.glass.rim)+'*bF_);reflectedLight.directDiffuse*=1.-bG_;reflectedLight.indirectDiffuse*=1.-bG_;reflectedLight.indirectDiffuse+=bSky_*bG_*PI;\n'+
          'reflectedLight.indirectDiffuse+=bSky_*PI*'+f(K.wet.sheen)+'*bWx.x*(1.-bSn_)*max(bUp_,0.)*(.35+bF_);\n'+
          '#if NUM_DIR_LIGHTS > 0\nreflectedLight.directDiffuse+=bGl_*directionalLights[0].color*'+f(K.glass.glint)+'*pow(max(dot(normal,normalize(directionalLights[0].direction+bV_)),0.),'+f(K.glass.sharp)+');\n#endif\n')};
    m.customProgramCacheKey=()=>key+'-build';return m
  }
  // (the weather where you look, eased: World3D frame; mix: Weather.sample's shares there)
  static tick(now,mix){
    const K=BUILD3D.lit,U=BUILD3D_U.bWx.value;if(!U)return;
    const dt=Math.min(1,Math.max(0,(now-(Build3D.last||now))/1000)),e=Math.min(1,dt/K.ease),of=T=>Object.entries(T).reduce((s,[k,v])=>s+v*(mix[WEATHER_KINDS.indexOf(k)]||0),0);
    Build3D.last=now;U.x+=(Math.min(1,of(K.kinds.wet))-U.x)*e;U.y+=(Math.min(1,of(K.kinds.snow))-U.y)*e
  }
  // A chimney's faces drawn in about its middle, and its cap.
  slim(f,faces){
    const K=BUILD3D.chimney,all=faces.filter(g=>g.part===f.part&&Build3D.chimney(g)).flatMap(g=>g.P),c=[0,1].map(i=>(Math.min(...all.map(p=>p[i]))+Math.max(...all.map(p=>p[i])))/2),
      g={...f,P:f.P.map(p=>[c[0]+(p[0]-c[0])*K.slim,c[1]+(p[1]-c[1])*K.slim,p[2]])};
    if(f.cls==='wall'&&f.P.length===4){const R=Build3D.rect(g),D=PX.MODEL_CAMERA.depth;
      if(R){const L=this.on(this.tr(R.at(R.U0,R.V0)),this.tr(R.at(R.U1,R.V0)),Build3D.way(f)),top=this.h(R.at(R.U0,R.V1)[2])-this.h(R.at(R.U0,R.V0)[2]),o=K.out*this.k;
        this.proud(-o,L+o,o,top-K.cap*this.k,top,f.mat,0,true)}}
    return[g]
  }
  // A pitched roof's ridge: where its slopes meet at their top.
  ridges(faces){
    const K=BUILD3D.ridge,by=new Map();
    for(const f of faces){if(f.cls!=='roof'||f.tall||!f.rf||!['gable','hip'].includes(f.rf.form))continue;let g=by.get(f.part);if(!g)by.set(f.part,g=[]);g.push(f)}
    this.point=(x,y,z)=>[x,y,z];
    for(const g of by.values()){const mat=g[0].mat,as=K.own.some(n=>mat.includes(n))?mat:K.pole.some(n=>mat.includes(n))?'timber':null;if(!as)continue;
      const top=Math.max(...g.flatMap(f=>f.P.map(p=>p[2]))),seen=new Set();
      for(const f of g)f.P.forEach((p,i)=>{const q=f.P[(i+1)%f.P.length];if(top-p[2]>.01||top-q[2]>.01||Math.hypot(q[0]-p[0],q[1]-p[1])<2)return;
        const key=[p,q].map(v=>v.map(c=>Math.round(c*4)).join()).sort().join('|');if(seen.has(key))return;seen.add(key);
        const a=this.tr(p),b=this.tr(q);a[2]+=K.up*this.k;b[2]+=K.up*this.k;this.beam(a,b,K.w*this.k,as)})}
  }
}
