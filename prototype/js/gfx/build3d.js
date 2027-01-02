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
  open:{deep:1,pane:['glass','dark','moon','crystal'],door:/Door|Barn|Hatch|^Gate|^Rune$/,frame:['stone','sylvanStone','timber','log','bark','bone','iron'],fill:.5,min:3,low:2.5},
  // a forge's mouth (its painted fire's kinds; fire: its flame's letters, in: all that is in the mouth; min: the least width cut, texels): how deep the hearth goes in
  // and how much of its wall is left behind it, how much narrower its back is (a share), the table it stands on (how far out of the
  // wall, past the mouth) and the iron hood over it (how far out, how high); how warm the fire lights its stones
  hearth:{min:4,kinds:/^Forge|^Glow/,fire:/[oOfF]/,in:/[#ioOfF]/,deep:4.5,left:1,splay:.12,table:{out:1.5,past:.8},hood:{out:1,h:1.6,past:.5},warm:1},
  // a window's sill and a door's lintel (how far out, how thick, how far past the opening each side), a door's step
  sill:{out:.55,h:.5,past:.5},lintel:{out:.45,h:.6,past:.6},step:{out:1.3,h:.45,past:.4},
  /* A door as it is made (the owner, 2026-12-28, of a keep's: "Can you make the door frame more realistic? Currently it's only
     black border. Also avoid using one-colored things like this"): its painted frame is cut out with its leaf and built. deep: how
     far its leaf is set back; stone: the walls (their names) that have a surround of their own dressed stone, else grey (at: on
     these too); jamb: a frame's width (the least, the most of the opening), how far out; quoin: a jamb's blocks, how high, every other
     one so much wider; head: an arch's voussoirs, its rise (of the opening's width), its keystone so much higher; post: a timber
     frame's, its head beam past it, thicker, further out; leaf: a board's width, a pair of leaves from this wide, its iron straps
     (how far up it, how high), its colours (these materials: any other leaf stays as painted), barn doors' braces */
  door:{deep:1,own:/stone|granite|sand/i,masonry:['adobe','brick'],jamb:{w:.85,share:.16,out:.34},quoin:{h:1.5,more:.55},head:{n:7,rise:.17,h:1.35,key:.4},lintel:['karnGranite','karnSand'],
    post:{w:.95,out:.4,past:.75,h:1.15,more:.22,mat:'plank'},leaf:{board:1.05,pair:4.4,strap:[[.2,.72],.42],of:['door','plank','valeBlue','leagueTeal','ashgorOx']},brace:/Barn|Cargo/,plain:/Elf|Fur|Leaf/},
  // a window's casement over its painted timber one: its bars' width, how far out, their wood
  casement:{w:.6,out:.22,mat:'plank'},
  // the grain of a small part (finer texels: rounds3d.js FINE): of wood its streaks along it, of stone its specks and blotches, of the
  // rest a little; its upper edge lighter, its lower darker; none on these
  grain:{thin:5,lift:{timber:1},wood:/plank|timber|log|bark|door|elfwood|Blue|Teal|ashgorOx|ashgorBlack/,streak:.3,run:7,stone:/stone|granite|sand|adobe|brick/i,speck:.16,blotch:.16,rest:.1,edge:[.16,.2],not:/glass|ember|dark|fire|crystal|moon|leaf|gold/},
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
    B.out=B.out.map(Build3D.fine);
    return B.out.sort((a,b)=>(b.fh||0)-(a.fh||0))
  }
  // (a thin part of the model's own, a post, a rail, a beam: finer texels and its grain, as a made one's)
  static fine=f=>{const K=BUILD3D.grain;if(f.den||f.dec?.length||f.cloth||f.round||f.warm||!f.eu||!f.ev||!['wall','top'].includes(f.cls)||!K.wood.test(f.mat))return f;
    const U=f.P.map(P=>Build3D.uv(f,P)),w=i=>Math.max(...U.map(u=>u[i]))-Math.min(...U.map(u=>u[i])),a=w(0),b=w(1);return Math.min(a,b)<=K.thin&&a*b<=Round3D.FINE.area?{...f,den:Round3D.FINE.den,fw:a,fh:b}:f};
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
    const H={u0:d.u0+a,v0:d.v0+d.h-1-Bm,u1:d.u0+A+1,v1:d.v0+d.h-Bm+hh-1,door};
    // (its painted frame with it: made, door)
    if(door&&!BUILD3D.door.plain.test(d.kind)){const E=Build3D.edge(d);H.made={u0:Math.min(H.u0,E[0]),v0:H.v0,u1:Math.max(H.u1,E[1]),v1:Math.max(H.v1,E[2])}}
    return H
  }
  // (a door's outline in its wall's texels, its step left out: its sides, its top)
  static edge(d){let a=1e9,b=1e9,A=0;d.rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='.'&&c!=='p'){a=Math.min(a,i);A=Math.max(A,i+1);b=Math.min(b,j)}}));return[d.u0+a,d.u0+A,d.v0+d.h-b]}
  // (what a door's leaf is made of: its paint's commonest of these; null: as painted)
  static leafOf(d){const n={},K=BUILD3D.door.leaf.of;for(const r of d.rows)for(const c of r){const m=c!=='.'&&PX.decalMat(c);if(K.includes(m))n[m]=(n[m]||0)+1}
    return Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||null  }
  // (a door's little window, lit at night: its panes' box in its wall's texels; null: none)
  static pane(d){let a=1e9,b=1e9,A=-1,Bm=-1;d.rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(PX.decalMat(c)==='glass'){a=Math.min(a,i);A=Math.max(A,i+1);b=Math.min(b,j);Bm=Math.max(Bm,j+1)}}));
    return A<0?null:[d.u0+a,d.u0+A,d.v0+d.h-Bm,d.v0+d.h-b]}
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
      const fits=o=>o.u0>=R.U0+1&&o.u1<=R.U1-1&&o.v0>=R.V0-.01&&o.v1<=R.V1-1;if(H.made&&fits(H.made))H={...H,...H.made};else H.made=null;
      if(!fits(H))continue;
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
      for(const o of holes){
        const r=(o.made?K.door:K.open).deep*k,sx=N[0]*r,sy=N[1]*r*D;
        const back=P=>[P[0]-sx,P[1]-sy,P[2]],c=[[o.u0,o.v0],[o.u1,o.v0],[o.u1,o.v1],[o.u0,o.v1]].map(([u,v])=>R.at(u,v));
        if(o.forge){this.hearth(f,c.map(P=>this.tr(P)),N,a0[2]);continue}
        this.on(this.tr(c[0]),this.tr(c[1]),N);const L=Math.hypot(this.tr(c[1])[0]-this.tr(c[0])[0],this.tr(c[1])[1]-this.tr(c[0])[1]),top=this.h(c[3][2])-this.h(c[0][2]);
        // (a door a man can step up to (DOORS3D.rise) is hung, on a hollow behind it: its leaves' faces marked as theirs (hung), each cut to its own leaf)
        const leaf=o.made&&Build3D.leafOf(o.d),hung=o.door&&DOORS3D.rise.kinds.test(o.d.kind)&&R.at(R.U0,R.V0)[2]<=DOORS3D.rise.foot*k&&o.v0-R.V0<=DOORS3D.rise.up*k?this.hang(f,o,N,L,r,top,wood):null,part=(u0,u1,g)=>{for(const l of hung?hung.leaves:[null]){const a=l?Math.max(u0,o.u0+(o.u1-o.u0)*l.x0/L):u0,b=l?Math.min(u1,o.u0+(o.u1-o.u0)*l.x1/L):u1;if(b>a+.01)this.out.push({...g(a,b),hung:l})}};
        part(o.u0,o.u1,(a,b)=>({...f,O:back(f.O),P:[[a,o.v0],[b,o.v0],[b,o.v1],[a,o.v1]].map(([u,v])=>back(R.at(u,v))),...(leaf?{dec:[],mat:'timber'}:{dec:[o.d]}),prio:0,hb:o.v1,open:o}));// (a made leaf's boards stand before it, round its pane)
        const pane=leaf&&Build3D.pane(o.d);if(pane){const [u0,u1,v0,v1]=pane,s=(r-.04*k)/r;part(u0,u1,(a,b)=>({...f,name:f.name+'.pane',O:[f.O[0]-sx*s,f.O[1]-sy*s,f.O[2]],P:[[a,v0],[b,v0],[b,v1],[a,v1]].map(([u,v])=>{const p=R.at(u,v);return[p[0]-sx*s,p[1]-sy*s,p[2]]}),dec:[o.d],prio:0}))}
        // (its reveal: the two sides and its floor; its head is not seen from above)
        for(const x of [0,L])this.face([[x,-r,0],[x,0,0],[x,0,top],[x,-r,top]],o.door?trim:f.mat,x?1:2);
        this.face([[0,-r,0],[L,-r,0],[L,0,0],[0,0,0]],o.door?rock:trim,0);
        if(o.door){const S=K.step,T=K.lintel,drop=this.h(c[0][2])-a0[2];if(o.v0-R.V0<=K.open.low*k)this.proud(-S.past*k,L+S.past*k,S.out*k,-drop,drop>.1?0:S.h*k,rock);
          if(o.made)this.door(o.d,L,top,r,wood,f.mat,leaf,pane&&[(pane[0]-o.u0)/(o.u1-o.u0)*L,(pane[1]-o.u0)/(o.u1-o.u0)*L,(pane[2]-o.v0)/(o.v1-o.v0)*top,(pane[3]-o.v0)/(o.v1-o.v0)*top],hung);else if(!K.hood.kinds.test(o.d.kind))this.proud(-T.past*k,L+T.past*k,T.out*k,top,top+T.h*k,trim,1,true)}
        else{const S=K.sill,C=K.casement;this.proud(-S.past*k,L+S.past*k,S.out*k,-S.h*k,0,trim,0,true);
          if(Build3D.framed(o.d)){const w=C.w*k,q=C.out*k;this.proud(-w,0,q,0,top,C.mat,1);this.proud(L,L+w,q,0,top,C.mat,1);this.proud(-w,L+w,q*1.4,top,top+w,C.mat,0,true)}}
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
  // (how much of its opening, L wide, a made door's frame takes at each side)
  jamb(L,wood,mat){const K=BUILD3D.door;return wood&&!K.masonry.includes(mat)?Math.min(K.post.w*this.k,L*K.jamb.share):Math.min(K.jamb.w*this.k,L*K.jamb.share)}
  /* A door hung to open (gfx/doors3d.js): its opening o in wall f, L wide, top high, its leaves r deep in it. {leaves: [{x0, x1: its
     own share of the opening, door: {foot, out: its foot's middle and a point out from it, most: how far it turns, hide: a curtain},
     hinge, far: its two edges' feet}]}, a room behind it, dark with depth, no deeper than its building has; null: no room for its leaves */
  hang(f,o,N,L,r,top,wood){
    const K=DOORS3D,H=K.hollow,k=this.k,F=BUILD3D.door.leaf;if(!K.on)return null;
    const way=p=>p[0]*N[0]+p[1]*N[1],own=this.faces.filter(g=>g.part===f.part&&g.cls==='wall').flatMap(g=>g.P.map(p=>way(this.tr(p)))),a=o.made?this.jamb(L,wood,f.mat)*.9:0,b=L-a,two=b-a>=F.pair*k,w=two?(b-a)/2:b-a,
      hide=H.hide.test(o.d.kind),deep=Math.min((hide?H.least*1.6*k:w)+H.more*k,Math.max(...own)-Math.min(...own)-r-H.left*k);if(!(deep>=H.least*k))return null;
    const R=r+deep,lay=(x,q)=>Round3D.lay(this.point(x,q,0)),door={foot:lay(L/2,-r),out:lay(L/2,1),hide,most:Math.min(K.swing,Math.asin(Math.min(1,(deep-.15*k)/w)))},g=.07*k;
    const inn=(P,m,sh,G)=>{this.face(P,m,sh);Object.assign(this.out.at(-1),{gloom:G,lee:N})};
    inn([[0,-R,0],[L,-R,0],[L,-R,top],[0,-R,top]],f.mat,2,[H.side[1],H.side[1]]);
    for(const x of [0,L])inn([[x,-r,0],[x,-R,0],[x,-R,top],[x,-r,top]],f.mat,1,H.side);
    inn([[0,-r,top],[0,-R,top],[L,-R,top],[L,-r,top]],'timber',2,H.side);inn([[0,-r,.05*k],[0,-R,.05*k],[L,-R,.05*k],[L,-r,.05*k]],'plank',0,H.floor);
    return{leaves:(two?[[a,L/2,a,L/2],[L/2,b,b,L/2]]:[[a,b,a,b]]).map(([x0,x1,h,e])=>({x0,x1,door,hinge:lay(h,-r),far:lay(e,-r)}))}
  }
  // (a window whose painted frame is of timber)
  static framed=d=>d.rows.some(r=>[...r].some(c=>PX.decalMat(c)==='timber'));
  /* A door in its opening (L wide, H high, r deep; d: its decal, mat: its wall's, wood: a timber or a plastered one, leaf: what its
     boards are of; null: its leaf is painted; pane: its little window, [x0, x1, z0, z1], or null): in stone a surround of dressed blocks, long and short, under a shallow arch or (the
     dwarves') one great lintel; in timber two posts under a beam. Its leaf of boards, a pair in a wide one, strapped with iron.
     hung: its leaves (hang): every part of one its own, to turn with it */
  door(d,L,H,r,wood,mat,leaf,pane,hung){
    const K=BUILD3D.door,k=this.k,J=K.jamb,w=Math.min(J.w*k,L*J.share),rune=d.rows.slice(0,3).some(s=>[...s].some(c=>PX.decalMat(c)==='gold'));let top=H,jw=this.jamb(L,wood,mat);
    // (a piece of the frame from x0 to x1: its front, its ends, its top, and its side in the opening back to the leaf)
    const piece=(x0,x1,q,z0,z1,m,sh,inner)=>{this.proud(x0,x1,q,z0,z1,m,sh);this.face([[inner,-r,z0],[inner,q,z0],[inner,q,z1],[inner,-r,z1]],m,sh+1)};
    if(wood&&!K.masonry.includes(mat)){
      const P=K.post,h=P.h*k,q=P.out*k;top=H-h*.55;
      piece(-jw*.35,jw,q,0,top,P.mat,0,jw);piece(L-jw,L+jw*.35,q,0,top,P.mat,0,L-jw);
      this.proud(-P.past*k,L+P.past*k,q+P.more*k,top,top+h,P.mat,0,true);this.face([[jw,-r,top],[L-jw,-r,top],[L-jw,q,top],[jw,q,top]],P.mat,3)
    }else{
      const own=K.own.test(mat)?mat:'stone',q=J.out*k,flat=K.lintel.includes(mat),T=K.head,rise=flat?0:L*T.rise,th=T.h*k,n=Math.max(2,Math.round((H-rise)/(K.quoin.h*k))),dz=(H-rise)/n;top=H-(flat?th*.4:0);
      for(let i=0;i<n;i++){const o=(i%2)*K.quoin.more*k+w*.25,z0=i*dz,z1=Math.min(top,(i+1)*dz);piece(-o,w,q,z0,z1,own,i%2,w);piece(L-w,L+o,q,z0,z1,own,(i+1)%2,L-w)}
      if(flat){const o=K.quoin.more*k+w*.6;this.proud(-o,L+o,q*1.6,top,top+th*1.25,own,0,true);this.face([[w,-r,top],[L-w,-r,top],[L-w,q,top],[w,q,top]],own,3);
        if(rune)for(const x of [.32,.5,.68])this.face([[L*x-.22*k,q*1.7,top+th*.35],[L*x+.22*k,q*1.7,top+th*.35],[L*x+.22*k,q*1.7,top+th*.95],[L*x-.22*k,q*1.7,top+th*.95]],'gold')}
      else{
        // (its arch: over the opening's middle, springing from the jambs; each stone its front, its underside and its back)
        const R=(L*L/4+rise*rise)/(2*rise),cz=H-R,a=Math.asin(Math.min(1,L/2/R)),at=(t,s)=>[L/2+Math.sin(t)*s,cz+Math.cos(t)*s];
        for(let i=0;i<T.n;i++){const t0=-a+2*a*i/T.n,t1=-a+2*a*(i+1)/T.n,key=i===T.n>>1,s=R+th*(1+(key?T.key:0)),o=q*(key?1.7:1.15),[A,B,C,E]=[at(t0,R-w*.35),at(t1,R-w*.35),at(t1,s),at(t0,s)],p=([x,z],y)=>[x,y,z],sh=key?0:i%2;
          this.face([p(A,o),p(B,o),p(C,o),p(E,o)],own,sh);this.face([p(E,o),p(C,o),p(C,0),p(E,0)],own,sh);this.face([p(A,-r),p(B,-r),p(B,o),p(A,o)],own,3);
          if(key)for(const [g,h] of [[A,E],[B,C]])this.face([p(g,0),p(g,o),p(h,o),p(h,0)],own,2)}
      }
    }
    if(!leaf)return;
    const F=K.leaf,a=jw*.9,b=L-jw*.9,W=b-a,two=W>=F.pair*k,S=F.strap,iron=.16*k;let n=Math.max(3,Math.round(W/(F.board*k)));if(two&&n%2)n++;
    const x=i=>a+W*i/n,g=.07*k;let at=this.out.length;const own=i=>{for(;at<this.out.length;at++)this.out[at].hung=hung?.leaves[i]};// (what has been laid since: leaf i's)
    // (its boards, a dark joint between them, every one its own tone and a hair out of line with the next)
    for(let i=0;i<n;i++){const q=-r+(.12+.1*(i*7%3)/2)*k,m=[0,1,0,2,1,0,1][(i*3+n)%7]*.5|0,x0=x(i)+g,x1=x(i+1)-g,by=pane&&x0<pane[1]&&x1>pane[0],
        lay=(u,v,z0,z1)=>{if(v-u<.05*k||z1<=z0)return;this.face([[u,q,z0],[v,q,z0],[v,q,z1],[u,q,z1]],leaf,m);this.out.at(-1).tone=1-.07*((i*5+n)%4)};
      if(!by)lay(x0,x1,0,top);
      else{lay(x0,x1,0,pane[2]);lay(x0,x1,pane[3],top);lay(x0,pane[0],pane[2],pane[3]);lay(pane[1],x1,pane[2],pane[3])}own(two&&i>=n/2?1:0)}
    // (its little window's iron bar)
    if(pane){const u=(pane[0]+pane[1])/2,y=-r+.3*k;this.face([[u-iron/2,y,pane[2]],[u+iron/2,y,pane[2]],[u+iron/2,y,pane[3]],[u-iron/2,y,pane[3]]],'iron',1);own(two&&u>L/2+g?1:0)}
    const y=-r+.34*k,leaves=two?[[a,L/2-g],[L/2+g,b]]:[[a,b]];
    for(const [i,[c,e]] of leaves.entries()){
      for(const z of S[0]){const z0=top*z,z1=z0+S[1]*k;this.face([[c,y,z0],[e,y,z0],[e,y,z1],[c,y,z1]],'iron',1);this.face([[c,-r,z1],[e,-r,z1],[e,y,z1],[c,y,z1]],'iron')}
      if(K.brace.test(d.kind)){const s=c===a;this.beam([s?c:e,y,top*S[0][0]],[s?e:c,y,top*S[0][1]],.55*k,'plank')}
      // (its ring, on the side away from its hinges)
      const u=c===a?e-.75*k:c+.75*k,z=top*.47,h=.2*k;this.face([[u-h,y+iron,z-h],[u+h,y+iron,z-h],[u+h,y+iron,z+h],[u-h,y+iron,z+h]],'gold',1);own(i)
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
      if(f.den>1){Build3D.grain(r,D,S);continue}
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
  // A small part's grain (r: its box in the sheet D, S wide; BUILD3D.grain), by its place, so no two are alike.
  static grain(r,D,S){
    const K=BUILD3D.grain,f=r.f,w=r.w,h=r.h,mat=f.mat;if(K.not.test(mat))return;
    const wood=K.wood.test(mat),stone=!wood&&K.stone.test(mat),along=f.fw>=f.fh,s=Math.round(f.P[0][0]*7+f.P[0][1]*13+f.P[0][2]*29),n=(a,b)=>{const x=Math.sin(a*12.9898+b*78.233+s*.713)*43758.5453;return x-Math.floor(x)-.5},t=f.tone||1,
      own=wood&&PX.modelTones(mat)?.[Math.max(0,Math.min(3,1+(f.sh|0)-(K.lift[mat]||0)))];// (its own tone, not a board's joints a dot wide)
    for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){
      const u=Math.max(0,Math.min(w-1,i)),v=Math.max(0,Math.min(h-1,j)),[a,c]=along?[u,v]:[v,u],o=((r.ay+j)*S+r.ax+i)*4;
      let g=t+(wood?K.streak*n(c,Math.floor((a+c*3)/K.run))*.7+K.streak*.3*n(a,c+9):stone?K.speck*n(u,v)+K.blotch*n(u>>2,(v>>2)+5):K.rest*n(u,v));if(f.gloom)g*=f.gloom[0]+(f.gloom[1]-f.gloom[0])*(u+.5)/w;
      if(h>=3)g+=v===h-1?K.edge[0]:v===0?-K.edge[1]:0;
      for(let q=0;q<3;q++)D[o+q]=Math.max(0,Math.min(255,(own?own[q]:D[o+q])*g))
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
