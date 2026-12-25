'use strict';
// Cloth in the 3D view (the owner, 2026-12-25: "Also make fabric strucutures or material actually look like fabric."): Cloth3D
// (gfx/cloth3d.js) hangs a model's cloth. A slope sags between its eave and its ridge, a cone's panel between its ribs, a wall hangs
// in folds, a valance is cut in teeth. Every piece keeps its face's texels and the edges it shares; its texels are softened and woven.
Kit.suite(({ok,info})=>{
  const t=T,K=t.CLOTH3D,C=t.Cloth3D,uv=t.Build3D.uv,lv=t.PX.campLv('#d8ccb0','#b03a2a',0),k=2,e=1e-6;
  const model=o=>t.PX.buildingModel(Object.assign({seed:1,env:'grass',detail:k},o)),live=m=>m.px.F.filter(f=>!f.ghost&&f.P&&f.P.length>=3);
  const tent=type=>model({type:'camp_'+type,seed:0,env:'temperate',lv});
  // (how far a point is out of its face: under it less than nought)
  const off=(f,p)=>(p[0]-f.O[0])*f.n[0]+(p[1]-f.O[1])*f.n[1]+(p[2]-f.O[2])*f.n[2],box=f=>{const T0=f.P.map(p=>uv(f,p)),u=T0.map(q=>q[0]),v=T0.map(q=>q[1]);return[Math.min(...u),Math.max(...u),Math.min(...v),Math.max(...v)]};
  const area=(f,P)=>{const Q=P.map(p=>uv(f,p));let a=0;for(let i=0;i<Q.length;i++){const b=Q[(i+1)%Q.length];a+=Q[i][0]*b[1]-b[0]*Q[i][1]}return Math.abs(a)/2};
  const same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<e,pts=L=>L.flatMap(q=>q.P);
  // (what every hung face keeps: its corners, its texels (no point leaves its box, the pieces cover it once), its material)
  const keeps=(f,L)=>{const B=box(f),P=pts(L);return f.P.every(c=>P.some(p=>same(p,c)))&&P.every(p=>{const q=uv(f,p);return q[0]>B[0]-e&&q[0]<B[1]+e&&q[1]>B[2]-e&&q[1]<B[3]+e})&&
    L.every(q=>q.cloth===1&&q.mat===f.mat&&q.O===f.O&&q.eu===f.eu&&q.ev===f.ev&&q.P.every(p=>p.every(isFinite)))};

  // a ridge tent's slope
  {const m=tent('ridge'),F=live(m),roof=F.find(f=>f.cls==='roof'&&f.P.length===4&&C.is(f)),L=C.slope(roof,k),P=pts(L),B=box(roof),deep=Math.min(...P.map(p=>off(roof,p)));
   const edge=P.filter(p=>{const q=uv(roof,p);return Math.abs(q[1]-B[2])<e||Math.abs(q[1]-B[3])<e||Math.abs(q[0]-B[0])<e||Math.abs(q[0]-B[1])<e});
   ok(L&&L.length>=K.roof.rows*2&&keeps(roof,L),'a tent\'s slope is hung in '+(L&&L.length)+' pieces that keep its corners and its texels');
   ok(Math.abs(L.reduce((s,q)=>s+area(roof,q.P),0)-area(roof,roof.P))<.01,'the pieces cover the slope once');
   ok(edge.length>8&&edge.every(p=>Math.abs(off(roof,p))<e),'it is fast along its eave, its ridge and its two ends ('+edge.length+' points)');
   ok(deep<-.5&&deep>=-K.roof.most*k-e&&P.every(p=>off(roof,p)<e),'between them it sags, '+(-deep).toFixed(2)+' px at its deepest, and nowhere stands proud');
   // (less along a seam than between two)
   const mid=B[2]+(B[3]-B[2])/2,at=u=>P.filter(p=>{const q=uv(roof,p);return Math.abs(q[0]-u)<.01&&Math.abs(q[1]-mid)<.6}).map(p=>-off(roof,p))[0];
   ok(at(K.roof.every)>0&&at(K.roof.every/2)>at(K.roof.every)*1.5,'it sags less along a seam ('+(at(K.roof.every)||0).toFixed(2)+') than between two ('+(at(K.roof.every/2)||0).toFixed(2)+')')}

  // a pavilion's hipped end: a panel of three corners, between two ribs
  {const m=tent('pavilion'),F=live(m),tri=F.find(f=>f.cls==='roof'&&f.P.length===3&&C.is(f)),L=C.panel(tri,k),P=pts(L),deep=Math.min(...P.map(p=>off(tri,p)));
   const side=(p,a,b)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),w=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],s=(w[0]*d[0]+w[1]*d[1]+w[2]*d[2])/l;return Math.hypot(w[0]-d[0]*s/l,w[1]-d[1]*s/l,w[2]-d[2]*s/l)};
   const tip=tri.P.reduce((b,p)=>p[2]>b[2]?p:b),base=tri.P.filter(p=>p!==tip),ribs=P.filter(p=>Math.min(side(p,tip,base[0]),side(p,tip,base[1]))<e);
   ok(L&&L.length===K.roof.panel*2&&keeps(tri,L),'a hipped end\'s panel is hung in '+(L&&L.length)+' pieces that keep its corners and its texels');
   ok(ribs.length>=6&&ribs.every(p=>Math.abs(off(tri,p))<e)&&deep<-.1&&P.every(p=>off(tri,p)<e),'it is fast along its two ribs and sags between them ('+(-deep).toFixed(2)+' px)')}

  // a bell tent's cone: the whole cone sags between its pole and its eave, and stays closed
  {const m=tent('bell'),F=live(m),tris=F.filter(f=>f.cls==='roof'&&f.P.length===3&&C.is(f)),H=tris.map(f=>C.panel(f,k)),P=H.flatMap(L=>L?pts(L):[]),key=p=>p.map(v=>v.toFixed(3)).join(),seen=new Map();
   H.forEach((L,i)=>{for(const s of new Set(pts(L||[]).map(key)))seen.set(s,(seen.get(s)||new Set()).add(i))});
   // (a rib's points are two panels' own, the tip every panel's, a panel's middle line its own)
   const by=[...seen.values()].map(s=>s.size),ribs=by.filter(n=>n===2).length,deep=Math.min(...tris.map((f,i)=>Math.min(...pts(H[i]).map(p=>off(f,p))))),top=Math.max(...tris.flatMap(f=>f.P.map(p=>p[2])));
   ok(tris.length>=12&&H.every(Boolean)&&ribs===tris.length*K.roof.panel&&by.filter(n=>n===tris.length).length===1,'a bell tent\'s cone of '+tris.length+' panels stays closed: every rib\'s '+K.roof.panel+' points are two panels\' own');
   ok(deep<-.8&&deep>-K.roof.most*k*1.3&&P.every(p=>p.every(isFinite)&&p[2]<=top+e)&&tris.every((f,i)=>f.P.every(c=>pts(H[i]).some(p=>same(p,c)))),'it sags between its pole and its eave ('+(-deep).toFixed(2)+' px), fast at both')}

  // a tent's wall: folds, deeper to the hem
  {const m=tent('marquee'),F=live(m),wall=F.filter(f=>f.cls==='wall'&&f.P.length===4&&C.is(f)&&!f.round).map(f=>({f,L:C.folds(f,k)})).find(o=>o.L&&o.L.length>4),f=wall&&wall.f,L=wall&&wall.L,P=L?pts(L):[],B=f?box(f):[];
   const zs=P.map(p=>p[2]),top=Math.max(...zs),foot=Math.min(...zs),head=P.filter(p=>Math.abs(p[2]-top)<.01),hem=P.filter(p=>Math.abs(p[2]-foot)<.05),ends=P.filter(p=>{const q=uv(f,p);return Math.abs(q[0]-B[0])<e||Math.abs(q[0]-B[1])<e});
   ok(L&&keeps(f,L),'a tent\'s wall is hung in '+(L&&L.length)+' pieces that keep its corners and its texels');
   ok(head.every(p=>Math.abs(off(f,p))<e)&&ends.every(p=>Math.abs(off(f,p))<e),'it is fast along its head and at its two corners');
   ok(hem.some(p=>off(f,p)>.2)&&hem.some(p=>off(f,p)<-.1)&&Math.max(...hem.map(p=>Math.abs(off(f,p))))<=K.wall.fold*k+e,'its hem lies in folds, out and in by turns ('+Math.max(...hem.map(p=>off(f,p))).toFixed(2)+', '+Math.min(...hem.map(p=>off(f,p))).toFixed(2)+')')}

  // an awning's valance: cut in teeth, flat, a whole tooth at each end
  {const m=model({culture:'vale',type:'stall'}),F=live(m),strip=F.filter(f=>f.cls==='wall'&&f.P.length===4&&C.is(f)).map(f=>({f,L:C.folds(f,k)})).find(o=>o.L),f=strip&&strip.f,L=strip&&strip.L,P=L?pts(L):[];
   const zs=[...new Set(P.map(p=>+p[2].toFixed(3)))].sort((a,b)=>a-b),teeth=L?L.length/2:0;
   ok(L&&L.length%2===0&&teeth>=2&&keeps(f,L)&&P.every(p=>Math.abs(off(f,p))<e),'an awning\'s valance is cut in '+teeth+' teeth, flat and of its own texels');
   ok(zs.length===3&&f.P.every(c=>P.some(p=>same(p,c))),'its head straight, its foot at two heights ('+zs.join(', ')+'), a whole tooth at each end');
   const tall=F.filter(f=>f.cls==='wall'&&C.is(f)&&f.P.length===4&&Math.min(...f.P.map(p=>p[2]))<1);
   ok(tall.every(f=>!(C.folds(f,k)||[]).some(q=>q.P.length===4&&new Set(q.P.map(p=>+p[2].toFixed(3))).size===3&&q.P.every(p=>Math.abs(off(f,p))<e))),'a wall that stands on the ground is never one')}

  // whole models: cloth hung, the rest untouched
  {const bad=[];let n=0,hung=0;
   for(const o of [...['ridge','bell','pavilion','pup','marquee','porch'].map(type=>({type:'camp_'+type,env:'temperate',lv})),{culture:'vale',type:'stall'},{culture:'ashgor',type:'yurt'},{type:'camp_wagon',env:'temperate',lv}])for(const seed of [0,5]){
     let m;try{m=model({...o,seed})}catch(err){continue}
     const F=live(m),R=C.faces(m,F),cloth=F.filter(C.is);n++;hung+=R.length-F.length;
     if(!cloth.length)bad.push(o.type+' no cloth');
     if(R.some(f=>f.P.some(p=>!p.every(isFinite))))bad.push(o.type+' no number');
     if(F.some(f=>!C.is(f)&&!R.includes(f))||R.some(f=>!f.cloth&&!F.includes(f)))bad.push(o.type+' other faces changed');
     if(R.filter(f=>f.cloth).length<cloth.length||R.some(f=>!!f.cloth!==C.is(f)))bad.push(o.type+' cloth lost');
     // (no piece reaches outside its model by more than a fold)
     const ext=(L,i)=>{const v=L.flatMap(f=>f.P.map(p=>p[i]));return[Math.min(...v),Math.max(...v)]};
     for(const i of [0,1,2]){const a=ext(F,i),b=ext(R,i);if(Math.abs(a[0]-b[0])>K.wall.fold*k+.01||Math.abs(a[1]-b[1])>K.wall.fold*k+.01)bad.push(o.type+' '+i+' '+[a,b].flat().map(v=>v.toFixed(1)))}
   }
   ok(n>=14&&!bad.length&&hung>300,'the camp\'s six tents, a stall, a yurt and a wagon: their cloth hung ('+hung+' more faces over '+n+' models), everything else as it was'+(bad.length?': '+bad.slice(0,4).join('; '):''));
   const m=model({culture:'vale',type:'cottage'}),F=live(m),R=C.faces(m,F);
   ok(R.length===F.length&&R.every((f,i)=>f===F[i]),'a cottage has no cloth: its faces come back as they went in');
   const T0=tent('ridge'),F0=live(T0);K.on=false;try{ok(C.faces(T0,F0)===F0,'off (CLOTH3D.on), a tent is left as it was')}finally{K.on=true}}

  // its texels: a seam is a soft shade, the cloth woven; an awning's stripes stay sharp
  {const S=16,sheet=mat=>{const D=new Uint8ClampedArray(S*8*4),r={f:{mat},ax:1,ay:1,w:10,h:4,u0:0,v0:0};
     for(let j=-1;j<=4;j++)for(let i=-1;i<=10;i++){const o=((1+j)*S+1+i)*4,v=Math.max(0,Math.min(9,i))===4?60:200;D[o]=D[o+1]=D[o+2]=v;D[o+3]=255}
     C.soften(r,D,S);return(i,j)=>D[((1+j)*S+1+i)*4]},a=sheet('canvas'),b=sheet('awning'),w=K.weave;
   ok(a(4,1)>100&&a(4,1)<170&&a(3,1)<190&&a(5,1)<190&&a(1,1)>190,'a seam one texel wide is a soft shade over three ('+[a(3,1),a(4,1),a(5,1)].join(', ')+' of 200, 60, 200)');
   ok(Math.abs(a(0,1)/a(1,1)-1)>w&&Math.abs(a(0,1)-a(0,2))>1&&a(0,1)===a(2,1),'the cloth is woven: each texel a little lighter or darker than the next ('+a(0,1)+', '+a(1,1)+')');
   ok(a(-1,1)===a(0,1)&&a(10,1)===a(9,1)&&a(2,-1)===a(2,0)&&a(2,4)===a(2,3),'the texels round its box are its edge\'s own');
   ok(b(4,1)<70&&b(3,1)>190,'an awning\'s stripes stay sharp ('+[b(3,1),b(4,1),b(5,1)].join(', ')+')')}
});
