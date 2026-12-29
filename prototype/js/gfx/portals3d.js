'use strict';

// Plan coordinates are the same half-tile pixels as DefenceArt, before map or town scaling.
class Portal3D{
  /* (front, a main gate's (no postern's): the way out of it, its culture's own arch and stones (SETTLE_ART.door.looks, its last
     frame's) and the holder's colours, for passage's grand front; the owner, 2026-12-28: "Is this the main gate?") */
  static gate(g,c,x0,x1,broken,shut,S){
    const across=g.side==='E'||g.side==='W',span=(across?g.h:g.w)*TILE;
    return {gate:true,across,span,x0,x1,height:c.wall.z+c.row.rise,arch:c.row.arch,broken:!!broken,shut:!!shut,
      timber:c.row.arch?.[2]==='sq',crown:c.wall.crown,para:c.wall.para,thick:c.wall.thick,
      front:g.postern||!S?null:{out:g.side==='N'||g.side==='W'?-1:1,look:Portal3D.look(S.cul),col:S.col,dev:S.dev}}
  }
  static look(cul){
    const X=SETTLE_ART.door,L=X.looks[(X.frames[cul]||X.frames.vale).at(-1)],[a,b,c]=L.stone.map(rgbOf);
    return {arch:L.arch,rune:!!L.rune,tone:{rim:a,base:b,key:L.keyst||L.rune?rgbOf(L.keyst||L.rune):a,soffit:c}}
  }
  static octagon(o){
    return {arch:'round',doors:o.ways.map(([x,y])=>{
      const n=Math.hypot(x,y);return [o.a*x/n,o.a*y/n,x/n,y/n,o.row.z]
    })}
  }
  static tower(c,ring,gate,L,cul){
    const T=c.T,r=T/2+c.out,z=c.wall.z,b=PX.DEFENCE.body[c.row.look],doors=[],used=new Set();
    const look=c.v||DefenceArt.doorLook(cul,!!DefenceArt.timber[c.mat],()=>.5);
    const add=(x,y,dx,dy,level)=>{
      if(b.round){dx=(x-T/2)/r;dy=(y-T/2)/r}
      doors.push([x,y,dx,dy,level])
    };
    for(const d of c.doors){
      const x=d.x0+SETTLE_ART.door.size[0]/2,diag=d.diag!=null,dx=diag?(d.side==='E'?1:-1):0,n=Math.hypot(dx,1);
      const y=b.round?T/2+Math.sqrt(r*r-(x-T/2)**2):d.foot(x-.5);
      if(y==null)continue;
      add(x,y,dx/n,1/n,d.z);
      if(!diag&&d.to==='walk')used.add(d.side)
    }
    // The way in from the court at the foot of a gate's tower (world/wallstairs.js).
    if(L.tile&&!L.of&&!c.doors.some(d=>d.to==='ground'))for(const d of WallStairs.of(L).doors){
      if(d.q!==c.q)continue;
      const [dx,dy]=WALL_DIRS[d.side];
      add(T/2+dx*r,T/2+dy*r,dx,dy,0)
    }
    // Rear faces and round towers have no visible door in the north-facing sprite.
    if(c.wall.lv&&(!b.inset||c.hut)){
      const n=T/TILE,way=(x,y)=>ring(x,y)&&!gate(x,y)&&!L.zone?.[y*L.S+x];
      for(const [k,dx,dy] of [['N',0,-1],['S',0,1],['W',-1,0],['E',1,0]]){
        if(used.has(k))continue;
        const cells=[];
        for(let j=0;j<n;j++)if(way(c.x+(dx?dx<0?-1:n:j),c.y+(dy?dy<0?-1:n:j)))cells.push(j);
        if(!cells.length)continue;
        const mid=(cells[0]+cells.at(-1)+1)*TILE/2;
        let reach=b.round?Math.sqrt(r*r-(mid-T/2)**2):r-(b.inset||0);
        if(dx&&!b.round&&mid>T/2)reach-=Math.max(0,mid-(T+c.out-c.cut[dx>0?1:0]));
        add(dx?T/2+dx*reach:mid,dy?dy>0&&c.hut?c.hut:T/2+dy*reach:mid,dx,dy,z)
      }
      // The roof over a gate is a higher walk, between the flanking towers.
      for(const g of L.gates||[]){
        const horizontal=g.side==='N'||g.side==='S';
        const dx=horizontal?(c.x+n===g.x?1:c.x===g.x+g.w?-1:0):0;
        const dy=horizontal?0:c.y+n===g.y?1:c.y===g.y+g.h?-1:0;
        if(!dx&&!dy)continue;
        const start=dx?g.y:g.x,end=start+(dx?g.h:g.w),at=dx?c.y:c.x;
        if(at>=end||at+n<=start)continue;
        const part=L.def.at(g.x,g.y),row=L.def.row(part);
        if(!row?.arch||row.look!=='house')continue;
        const level=L.def.wallRow(part).z+row.rise;
        if(c.z-(b.head||0)-level<SETTLE_ART.door.size[1]*.65)continue;
        const mid=(Math.max(start,at)+Math.min(end,at+n)-2*at)*TILE/2;
        const reach=b.round?Math.sqrt(r*r-(mid-T/2)**2):r-(b.inset||0);
        add(dx?T/2+dx*reach:mid,dy?T/2+dy*reach:mid,dx,dy,level)
      }
      for(const j of c.joins){
        if(c.doors.some(d=>d.diag===j.d.k))continue;
        const u=j.ci%2?1:-1,v=j.ci>1?-1:1;
        doors.push([T/2+u*(r-TILE/2),T/2+v*(r-TILE/2),u/Math.SQRT2,v/Math.SQRT2,z])
      }
    }
    return {doors,arch:look.arch,timber:!!look.timber,state:look.state,ceiling:c.z-(b.head||0)-SETTLE_ART.door.frame}
  }
  static overlay(q){return q.part==='floor'||q.part==='veil'||q.part==='leaf'||q.part==='crest'}
  static faces(R,faces){
    const d=R.detail;
    if(!d)return faces;
    const p=new Portal3D();
    if(d.slit)return p.slit(faces,d.slit);
    if(d.gate){
      const body=faces.find(f=>f.part==='g'&&f.cls==='wall');
      if(!body||!d.arch)return faces;
      p.passage(d,body.mat);
      // The gatehouse keeps its paved deck, laid just over the passage's stone.
      const deck=faces.filter(f=>f.part==='g'&&f.cls==='top').map(f=>({...f,source:f,P:f.P.map(([x,y,z])=>[x,y,z+.04])}));
      // Side gates need the battlements along the passage mouths as well.
      faces=(d.across?[]:faces.filter(f=>f.part!=='g')).concat(deck)
    }else for(const [x,y,dx,dy,z] of d.doors)p.door(x,y,dx,dy,z,d);
    return faces.concat(p.out)
  }
  constructor(){this.out=[]}
  // A convex face with its own texel frame, packed alongside the existing masonry.
  face(points,mat){
    const P=points.map(a=>this.point(...a)),O=P[0],edge=(p,q)=>p.map((v,i)=>v-q[i]);
    const unit=a=>{const s=Math.hypot(...a);return a.map(v=>v/s)};
    const e=unit(edge(P[1],O)),b=edge(P.at(-1),O),[x,y,z]=e;
    const tn=unit([y*b[2]-z*b[1],z*b[0]-x*b[2],x*b[1]-y*b[0]]);
    // Keep the masonry courses level across the sloping wedges above the arch.
    const vertical=Math.abs(tn[2])<1e-6;
    const eu=vertical?[-tn[1],tn[0],0]:e;
    const ev=vertical?[0,0,1]:[tn[1]*z-tn[2]*y,tn[2]*x-tn[0]*z,tn[0]*y-tn[1]*x];
    const extent=a=>{
      const s=P.map(p=>edge(p,O).reduce((sum,q,i)=>sum+q*a[i],0));return Math.max(...s)-Math.min(...s)
    };
    // round: one pattern runs across a gate's pieces, so none has corner stones of its own (they filled it with stripes).
    const origin=vertical?[O[0],O[1],0]:O;
    this.out.push({P,O:origin,eu,ev,tn,n:tn,su:1,cls:'wall',mat,tone:this.tone?.[mat],sd:7,fw:extent(eu),fh:extent(ev),round:true,portal:true})
  }
  // Cut only the exposed course. The four strips keep its original masonry coordinates.
  slit(faces,top){
    const bottom=top-5;
    const f=faces.find(f=>f.name==='rw.S'&&f.P[0][2]<=bottom&&f.P[2][2]>=top);
    if(!f)return faces;
    const [[left,y,base],,[right,,cap]]=f.P,mid=TILE/2;
    const half=1.15,a=mid-half,b=mid+half;
    const strip=(l,r,z,h)=>{
      if(h>z&&r>l)this.out.push({...f,source:f,P:[[l,y,z],[r,y,z],[r,y,h],[l,y,h]]})
    };
    strip(left,a,base,cap);strip(b,right,base,cap);
    strip(a,b,base,bottom);strip(a,b,top,cap);
    this.point=(x,d,z)=>[x,y-d,z];
    const rim=(w,d,l,h)=>[[mid-w,d,l],[mid+w,d,l],[mid+w,d,h],[mid-w,d,h]];
    const outer=rim(half,0,bottom,top),inner=rim(.62,.65,bottom+.38,top-.38);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      this.face([outer[i],outer[j],inner[j],inner[i]],i===0?'base':'soffit')
    }
    this.face(inner,'shade');
    return faces.filter(q=>q!==f).concat(this.out)
  }
  // Extrude a wall profile along the road or out from the tower.
  solid(profile,a,b,mat,edge=mat){
    const row=d=>profile.map(([x,h])=>[x,d,h]),front=row(b),back=row(a);
    this.face(front,mat);this.face(back.slice().reverse(),mat);
    for(let i=0;i<front.length;i++){
      const j=(i+1)%front.length;
      this.face([back[i],back[j],front[j],front[i]],i===0?edge:mat)
    }
  }
  box(x,X,a,b,z,Z,mat){
    if(X>x&&Z>z)this.solid([[x,z],[X,z],[X,Z],[x,Z]],a,b,mat)
  }
  arch(r,h,style){
    const fn=DefenceArt.arches[style]||DefenceArt.arches.round,n=style==='flat'?1:10;
    return Array.from({length:n+1},(_,i)=>{const x=r*(2*i/n-1);return [x,fn(x,r,h)]})
  }
  frame(curve,a,b,t,wood){
    const mat=wood?'timber':'rim',r=curve.at(-1)[0],foot=curve[0][1];
    for(const s of [-1,1]){
      const x=s>0?r:-r-t;
      this.box(x,x+t,a,b,0,foot,mat);
      this.box(x-.3,x+t+.3,a-.2,b+.2,0,1.7,wood?mat:'base');
      this.box(x-.3,x+t+.3,a-.2,b+.2,foot-1.5,foot,wood?'iron':mat)
    }
    const outer=curve.map(([x,z])=>[x*(1+t/r),z+t*(curve.length===2?1:Math.sqrt(Math.max(0,1-x*x/(r*r))))]);
    for(let i=1;i<curve.length;i++){
      const key=curve.length>2&&Math.abs(i-curve.length/2)<1;
      this.solid([curve[i-1],curve[i],outer[i],outer[i-1]],a,b,key?'key':wood?mat:i%2?'rim':'base')
    }
  }
  passage(d,mat){
    const {span,height:H,x0,x1,across,broken,shut,timber}=d;
    const a=across?x0:x0-3,b=across?x1:x1+2;
    this.point=across?(u,v,z)=>[v,u,z]:(u,v,z)=>[u,v,z];
    const n=span%(2*TILE)?1:span/(2*TILE),step=span/n;
    const r=Math.min(d.arch[0]/2,step/2-2),h=Math.min(H-3,d.arch[1]),F=d.front,curve=this.arch(r,h,timber?'flat':F?F.look.arch:'round');
    if(F&&!timber)this.tone=F.look.tone;
    let left=-3;
    for(let i=0;i<n;i++){
      const c=(i+.5)*step;
      this.box(left,c-r,a,b,0,H,mat);left=c+r;
      for(let j=1;j<curve.length;j++){
        const [x,z]=curve[j-1],[X,Z]=curve[j];
        this.solid([[c+x,z],[c+X,Z],[c+X,H],[c+x,H]],a,b,mat,'soffit')
      }
      const at=this.point;this.point=(u,v,z)=>at(u+c,v,z);
      this.frame(curve,a-1.3,a+.15,2,timber);this.frame(curve,b-.15,b+1.3,2,timber);
      if(F)this.front(d,F,curve,F.out<0?a:b,H,h);
      if(!broken){
        const mid=(a+b)/2;
        if(timber){
          if(shut){
            this.box(-r,r,mid-1,mid+1,0,h,'plank');
            for(const f of [.24,.72])this.box(-r,r,mid-1.2,mid+1.2,h*f,h*f+1.4,'iron')
          }
        }else{
          const bottom=shut?0:Math.max(h*.65,h-6,Math.min(h-1.5,DEFENCES.rider)),bars=Math.max(3,Math.round(r/2)*2+1);
          for(let k=0;k<bars;k++){
            const x=(k/(bars-1)*2-1)*(r-1);
            this.box(x-.55,x+.55,mid-.6,mid+.6,bottom,h+.4,'iron')
          }
          for(let z=bottom+1.8;z<h;z+=5)this.box(-r,r,mid-.85,mid+.85,z,z+1,'steel')
        }
      }
      this.point=at
    }
    this.box(left,span+3,a,b,0,H,mat);
    if(across){
      const [w,h,gap,jag=0]=d.crown,length=span+6,count=Math.max(1,Math.floor((length+gap)/(w+gap)));
      const start=(span-count*w-(count-1)*gap)/2;
      for(const f of [a,b-d.thick]){
        this.box(-3,span+3,f,f+d.thick,H,H+d.para,mat);
        for(let i=0;i<count;i++){
          const x=start+i*(w+gap);
          this.box(x,x+w,f,f+d.thick,H+d.para,H+d.para+h-(i%2)*jag,mat)
        }
      }
      // No tower stands south of a side gate: its deck ends there in a parapet over the lower walk.
      const e=span+3,c=a+d.thick,D=b-d.thick,m=Math.max(1,Math.floor((D-c-gap)/(w+gap))),o=(c+D-m*w-(m-1)*gap)/2;
      this.box(e-d.thick,e,c,D,H,H+d.para,mat);
      for(let i=0;i<m;i++)this.box(e-d.thick,e,o+i*(w+gap),o+i*(w+gap)+w,H+d.para,H+d.para+h-(i%2)*jag,mat)
    }
  }
  /* A main gate's front, over its frame on its way out (at: that mouth): a hood of its stones round the arch (a timber gate's: a second
     lintel), runes on it (the dwarves'), and the holder's banner from the parapet down over it. */
  front(d,F,curve,at,H,h){
    const o=F.out,wood=d.timber,r=curve.at(-1)[0],flat=curve.length===2,run=(z,Z)=>o<0?[at-Z,at-z]:[at+z,at+Z],[a,b]=run(0,1.9),X=Portal3D.FRONT,[t0,t1]=X.hood;
    const ring=t=>curve.map(([x,z])=>[x*(1+t/r),z+t*(flat?1:Math.sqrt(Math.max(0,1-x*x/(r*r))))]),p=ring(t0),q=ring(t1);
    for(let i=1;i<curve.length;i++)this.solid([p[i-1],p[i],q[i],q[i-1]],a,b,wood?'timber':i%2?'base':'rim');
    if(F.look.rune&&!wood)for(let i=-3;i<=3;i++)this.box(i*4-.7,i*4+.7,...run(1.9,2.2),h+t0+.3,h+t1-.4,'key');
    if(!F.col)return;
    const [w,long,point]=X.banner,top=H+(d.para||2)-1,foot=Math.max(h+t1+.5,top-long),[y]=run(2.4,2.4),u=w/2;
    this.box(-u-1.2,u+1.2,...run(1.9,2.9),top-.6,top+.6,'iron');
    const P=[[-u,foot+point],[0,foot],[u,foot+point],[u,top],[-u,top]].map(([x,z])=>[x,y,z]);
    this.face(o<0?P.reverse():P,'cloth');
    const f=this.out.at(-1),mid=this.point(0,y,0),k=d.across?1:0;
    f.paint=(s,v)=>Portal3D.cloth(F,(f.O[k]+s*f.eu[k]-mid[k])*(d.across?-o:o),top-v,w,top-foot)
  }
  static FRONT={hood:[2,4.2],banner:[12,20,3]};
  // (the holder's cloth x px off its middle and y px under its top, w wide and h long: his colour, darker at its edges, his device on it)
  static cloth({col,dev},x,y,w,h){
    const D=BANNER_DEV[dev],s=(w-2)/5,i=Math.floor(x/s+2.5),j=Math.floor((y-(h-5*s)*.4)/s),c=D&&D[j]?.[i];
    if(c&&c!=='.')return [...rgbOf(devInk(col).D[c==='x'?1:0]),255];
    const B=PX.ramp(col);return [...rgbOf(B[Math.abs(x)>w/2-1?2:Math.floor(x+20)%5?1:0]),255]
  }
  door(x,y,dx,dy,z,d){
    this.point=(u,v,h)=>[x+dy*u+dx*v,y-dx*u+dy*v,z+h];
    const [w,H]=SETTLE_ART.door.size,h=Math.min(H,(d.ceiling??Infinity)-z),r=Math.min(w/2,h*.42);
    if(h<4)return;
    const curve=this.arch(r,h,d.arch);
    this.frame(curve,-2,1.8,SETTLE_ART.door.frame,d.timber);
    this.box(-r-1,r+1,0,2.6,0,.65,'base');
    for(let i=1;i<curve.length;i++){
      const [a,b]=curve[i-1],[c,e]=curve[i];
      this.face([[a,.42,0],[c,.42,0],[c,.42,e],[a,.42,b]],d.state==='shut'?'plank':'shade')
    }
    if(d.state==='shut'){
      for(const f of SETTLE_ART.door.band)this.box(-r,r,.45,.85,h*f,h*f+.85,'iron')
    }else for(const s of [-1,1])this.box(s*r-1,s*r+1,.45,1.1,0,curve[0][1],'timber')
  }
  static color(f,u,v){
    if(f.paint)return f.paint(u,v);// (a broken wall's: walldamage3d.js)
    const palette=Portal3D.palette;
    const rgb=f.tone||palette[f.mat];
    if(!rgb){
      const pos=i=>f.O[i]+u*f.eu[i]+v*f.ev[i];
      return PX.faceTexel({seed:7},f,pos(0)+pos(1),pos(2))
    }
    const k=(f.mat==='rim'&&Math.floor(v)%5===4?.76:1)*(.93+.13*hs(Math.floor(u),Math.floor(v),13));
    return [...rgb.map(c=>Math.round(k*c)),255]
  }
  static palette={rim:[176,163,136],base:[134,126,115],key:[214,202,169],timber:[118,79,47],shade:[27,23,28],
      soffit:[87,80,76],iron:[54,55,65],steel:[103,105,117]};
}
