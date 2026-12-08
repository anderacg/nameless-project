'use strict';
// The mountains (doc/MOUNTAINS_DESIGN.md §2.1, step 1; worldgen.js GEN_MOUNT, genMassif, genMassifTidy): on Normal seeds 7 and 3 and
// a Rugged one, the massif stands on the ranges' own ground as a share of the land; it is rock (no road, ford or holding on it,
// none within GEN_MOUNT.clear of a holding or hamlet); every holding and camp reachable from every capital; a pass at least every 60
// tiles of each range (the generator's own check), and passes stand open through it; no walkable pocket it cut off; Rugged has more
// of it than Normal. With GEN_MOUNT.on false, no massif: the rock what cliffs alone make. It makes its own worlds.
window.RUN=()=>{const o=[],ok=(c,m)=>o.push((c?'PASS ':'FAIL ')+m),info=m=>o.push('INFO '+m),t=T,GM=t.GEN_MOUNT,was=GM.on;
try{
 const gen=s=>{const S=t.genWorldSteps(s);let r;for(const st of S){const it=st.run();let v;while(!(v=it.next()).done);r=v.value}return r};
 // (a world's measures: its land, its rock, the massif (the generator's mask, m.lab.MS: 1 the massif), its tiles)
 const measure=r=>{const m=r.map,W=m.w,H=m.h,N=W*H,K=m.kind,MS=m.lab.MS;let land=0,rock=0,mass=0;const M=new Uint8Array(N);
  for(let i=0;i<N;i++){if(K[i]===t.T_WATER)continue;land++;if(K[i]!==t.T_MOUNT)continue;rock++;if(MS&&MS[i]===1){mass++;M[i]=1}}return{m,W,H,N,K,land,rock,mass,M}};
 const worlds=[['Normal 7',{preset:'normal',seed:'7'}],['Normal 3',{preset:'normal',seed:'3'}],['Rugged 7',{preset:'normal',seed:'7',mountains:'rugged'}]],R={};
 GM.on=true;for(const [k,s] of worlds)R[k]=gen(s);
 for(const [name] of worlds){const r=R[name],q=measure(r),{m,W,H,K,M}=q,Hd=r.holdings,ti=h=>h.ty*W+h.tx;
  info(name+': land '+q.land+', rock '+q.rock+', massif '+q.mass+' ('+(q.mass/q.land*100).toFixed(1)+'%), tries elev '+r.tries.elev+'; relaxed: '+(r.relaxed.join('; ')||'nothing'));
  ok(q.mass>=q.land*.015&&q.mass<=q.land*.09,name+': the massif holds '+(q.mass/q.land*100).toFixed(1)+'% of the land (1.5% to 9%)');
  ok(!r.relaxed.some(x=>/^elev/.test(x)),name+': every range has a pass at least every 60 tiles (the generator’s check passed, '+r.tries.elev+' tries)');
  ok(t.genPassCheck({map:m,work:{spines:m.lab.spines}})===null,name+': the pass check holds on the finished world');
  // (a pass: its spine's cross-section through it holds no rock)
  {let n=0,open=0;for(const s of m.lab.spines)for(const p of s.passes){n++;const P=s.pts,j=P.indexOf(p),a=P[Math.max(0,j-2)],b=P[Math.min(P.length-1,j+2)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,ux=-dy/l,uy=dx/l;let shut=false;
    for(let u=-s.w*.7;u<=s.w*.7&&!shut;u+=1){const x=Math.round(p[0]+ux*u),y=Math.round(p[1]+uy*u);shut=x>=0&&y>=0&&x<W&&y<H&&K[y*W+x]===t.T_MOUNT}if(!shut)open++}
   ok(n>0&&open===n,name+': each of the '+n+' passes stands open across its range ('+open+' open)')}
  {const bad=[];for(let i=0;i<q.N;i++)if(M[i]&&(K[i]===t.T_ROAD||K[i]===t.T_FORD))bad.push(i%W+','+((i/W)|0));for(const rd of m.roads||[])for(const v of (rd.gen?rd.gen.path:rd.path)||[])if(K[v]===t.T_MOUNT)bad.push(rd.a+'-'+rd.b);
   ok(!bad.length,name+': no road or ford on the rock'+(bad.length?': '+bad.slice(0,4).join(' '):''))}
  {const near=[];for(const h of Hd){let d=99;for(let b=-GM.clear;b<=GM.clear;b++)for(let a=-GM.clear;a<=GM.clear;a++){const x=h.tx+a,y=h.ty+b;if(x>=0&&y>=0&&x<W&&y<H&&M[y*W+x])d=Math.min(d,Math.max(Math.abs(a),Math.abs(b)))}if(d<=GM.clear)near.push(h.name+' '+d)}
   ok(!near.length,name+': no holding or hamlet within '+GM.clear+' tiles of the massif'+(near.length?': '+near.join(', '):''))}
  {const caps=Hd.filter(h=>h.realm&&h.kind==='city'),miss=[];for(const c of caps){const Rd=t.placeReach(m,ti(c),false);for(const p of [...Hd,...r.camps])if(!Rd[p.ty*W+p.tx])miss.push(c.name+'>'+(p.name||p.tx+','+p.ty))}
   ok(caps.length&&!miss.length,name+': every holding and camp reachable from every capital'+(miss.length?': '+miss.slice(0,4).join(', '):''))}
  // (no pocket: of the land the massif parts (rivers crossed), every part but the greatest under GEN_MOUNT.hole... none left at all)
  {const Rv=m.river,walk=i=>K[i]!==t.T_MOUNT&&(K[i]!==t.T_WATER||(Rv[i]&3)>0),A=t.genLabel(W,H,i=>walk(i)||M[i]===1),B=t.genLabel(W,H,walk),best=new Map(),cut=new Map();
   for(let i=0;i<q.N;i++){const b=B.L[i];if(b<0)continue;const a=A.L[i],c=best.get(a);if(c===undefined||B.size[b]>B.size[c])best.set(a,b)}
   for(let i=0;i<q.N;i++){const b=B.L[i];if(b<0||best.get(A.L[i])===b)continue;cut.set(b,B.size[b])}
   ok(!cut.size,name+': no walkable pocket cut off by the massif'+(cut.size?': '+[...cut.values()].slice(0,6).join(', ')+' tiles':''))}}
 {const n=measure(R['Normal 7']).mass,g=measure(R['Rugged 7']).mass;ok(g>n,'Rugged makes more massif than Normal ('+g+' to '+n+' tiles)')}
 // ---- the switch: off, no massif (the rock cliffs alone make, under 1.5% of the land) and the generator as it was
 GM.on=false;{const r=gen({preset:'normal',seed:'7'}),q=measure(r),a=measure(R['Normal 7']);
  ok(q.rock<q.land*.015&&q.rock<a.rock/2,'GEN_MOUNT.on false: no massif ('+q.rock+' rock tiles, '+(q.rock/q.land*100).toFixed(1)+'% of the land; on: '+a.rock+')')}
}catch(e){o.push('EXC '+e.message+' '+(e.stack||'').split('\n').slice(1,4).join(' | '))}
GM.on=was;const d=document.createElement('pre');d.id='OUT';d.textContent=o.join('\n');document.body.appendChild(d)};
