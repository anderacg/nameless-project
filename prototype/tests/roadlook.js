'use strict';
// How a road is drawn (gfx/worldways.js dropRoadSpurs, wayRoad; data/world.js WORLD_WAYS.road; the owner, 2026-12-24: "Recheck road
// textures"). A road's line that ran a tile out and back left a round knob of stones on it, ringed by its kerb: such steps are
// dropped, a true corner and a long way out and back kept. A road's surface: the same every time it is painted; no kerb round a
// run's end; puddles on a dirt road only, and only where the land is wet; no wheel ruts (the owner: "the road should not
// have that cart tracks"): over its whole length no line along it darker than the ground beside it.
Kit.suite(({ok,info})=>{
 const t=T,RR=t.WORLD_WAYS.road,D=t.dropRoadSpurs,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 ok(eq(D([0,0,16,0,32,0,32,16,32,0,48,0],20),[0,0,16,0,32,0,48,0]),'a tile out and back is dropped, the road runs on');
 ok(eq(D([0,0,16,0,16,16,32,16],20),[0,0,16,0,16,16,32,16])&&eq(D([0,0,40,0,40,60,40,0,80,0],20),[0,0,40,0,40,60,40,0,80,0]),'a corner stays, and a way of its own out and back');
 // (every road of this world, as drawn: no step back on itself; one shorter than half its width lies under it, unseen)
 {Kit.begin('soldier',1);const WY=t.waysOf(t.WorldArt.ensure()),A=WY.RA,n=A.length/6;let back=0;const at=[];for(let k=1;k<n;k++){const o=k*6;if(!(WY.RL[k]>0))continue;const ax=A[o-4]-A[o-6],ay=A[o-3]-A[o-5],bx=A[o+2]-A[o],by=A[o+3]-A[o+1],l=Math.hypot(ax,ay)*Math.hypot(bx,by);if(l>0&&ax*bx+ay*by<-.7*l&&Math.min(Math.hypot(ax,ay),Math.hypot(bx,by))>A[o+4]){back++;at.push([...A.slice(o-12,o+18)].map(v=>+v.toFixed(1)).join(' '))}}
  ok(n>1000&&!back,'the world\'s roads as drawn: '+n+' pieces, '+back+' doubling back'+(at.length?': '+at.slice(0,3).join('; '):''))}
 const hw=RR.hw[1],sm=()=>({c:new Float64Array(3)}),land=[90,130,70],lum=c=>c[0]*.3+c[1]*.59+c[2]*.11,px=(x,y,sd,mat,pv,cap,pud)=>{const s=sm();const c=t.wayRoad(s,x,y,sd,hw,y,1,land,1,mat,pv,cap,pud);return c&&[c[0],c[1],c[2]]};
 let bad=0,diff=0;const row=mat=>{const M=[];for(let sd=-hw+1;sd<hw;sd++){let s=0,n=0;for(let y=0;y<400;y++){const c=px(300+sd,y,sd,mat,0,false,false);if(!c)continue;if(!c.every(Number.isFinite))bad++;else{s+=lum(c);n++}if(!eq(c,px(300+sd,y,sd,mat,0,false,false)))diff++}M.push(n?s/n:0)}return M};
 const rows=[0,1,2].map(row);ok(!bad&&!diff,'worn, dirt and gravel: a colour at every px, the same painted twice ('+bad+', '+diff+')');
 {let rut=[];rows.forEach((M,m)=>{const k=M.length,mid=Math.floor(k*.25);for(let i=mid;i<k-mid;i++){const near=(M[Math.max(0,i-3)]+M[Math.min(k-1,i+3)])/2;if(near-M[i]>9)rut.push(m+':'+i+' '+(near-M[i]).toFixed(1))}});ok(!rut.length,'no ruts: no line along it stands out dark ('+rut.join(', ')+')')}
 {let dry=0,wet=0;for(let y=0;y<900;y++)for(let sd=-8;sd<=8;sd+=2){const a=px(700+sd,y,sd,1,0,false,true),b=px(700+sd,y,sd,1,0,false,false);if(!eq(a,b))wet++;if(!eq(px(700+sd,y,sd,2,0,false,true),px(700+sd,y,sd,2,0,false,false)))dry++}ok(wet>0&&!dry,'puddles on a dirt road ('+wet+' px), none on gravel ('+dry+')')}
 // ---- paving (the owner, 2027-01-02: "fix the square look terrain, textures"): round stones, half sunk where stone gives way to earth
 {const S=t.pavingStone;ok(S(.5,.5,1)>S(.9,.5,1)&&S(.9,.5,1)>0&&!S(.03,.03,1)&&!S(.97,.06,1),'a stone is round: darker to its rim, its cell\'s corners left to the joint');
  let big=0,small=0;for(let y=.02;y<1;y+=.04)for(let x=.02;x<1;x+=.04){if(S(x,y,1))big++;if(S(x,y,.05))small++}ok(small>0&&small<big*.5,'barely laid it is a pebble in the earth ('+small+' of '+big+')');
  const one=sm(),p=(y,sd)=>{t.wayRoad(one,300+sd,y,sd,hw,y,1,land,1,2,1,false,false);return one.paved};let n=0,m=0;for(let y=0;y<200;y++)for(let sd=-4;sd<=4;sd++){m++;if(p(y,sd))n++}ok(n>m*.85,'a street is paved all over, no grass through it ('+Math.round(100*n/m)+'%)')}
});
