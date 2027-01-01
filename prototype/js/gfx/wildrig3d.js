'use strict';
/* ---------- the wild game and the livestock in 3D (WILD3D): each hoofed one made for the four-legged rig (beastrig3d.js BeastRig3D) from
   the few numbers its picture is made of (engine/wildlife.js: its body, its legs, its head), so it is as big and as long as its
   picture; the hen and the marsh fowl on two legs (BirdRig3D). Their coats are the pictures' own (beast3d.js beastLook) ---------- */
/* a kind, px of a figure: hip, sho, where its hind and its fore legs stand along it; back, its height at each; belly, its belly's; r its
   haunch and its chest, how far each goes past its legs; wide, how broad for its depth; leg, hind and fore, thick at the top and the
   foot; hock, how far back that bends; head [ahead of its forelegs, up, long, deep, its muzzle long, deep]; pale, its belly and low along its sides; nose, face,
   shin, hoof: colours of their own; tail [long, thick, its tuft]; ears [high, wide, laid back, long: a hare's, broad to the end]; horns as BEASTS3D's, but from its head's
   crown [up, forward, across]; hump [behind its forelegs, long, high]; pied: dark patches */
const WILD3D={
  w_deer:{hip:6,sho:13,back:[9.4,10.2],belly:6,r:[3.2,3.4],leg:[1.9,.85],hock:2,head:[4,15,4,3,2,1.8],pale:'#ece4d2',nose:'#7a4e2e',tail:[1.8,1.2,'#ece4d2'],ears:[1.9,1.1,.5]},
  w_stag:{hip:6,sho:14,back:[10.4,11.4],belly:6,r:[3.4,3.8],leg:[2.1,.95],hock:2,head:[4,16,4,3.2,2,1.9],pale:'#e4d8c0',nose:'#6a4428',tail:[1.6,1.2,'#ece4d2'],ears:[1.7,1.1,.9],
    horns:[{c:'#d9c294',w:[1.2,.5],pts:[[0,-.2,.5],[2.2,-1.4,1.7],[4.4,-1.5,2.5],[6.4,-.4,2.6]]},{c:'#d9c294',w:[.8,.35],pts:[[1.2,-.9,1.2],[2.2,1.2,1.7]]},{c:'#d9c294',w:[.8,.35],near:1,pts:[[3,-1.5,2.1],[4.4,.5,2.9]]},{c:'#d9c294',w:[.8,.35],near:1,pts:[[4.6,-1.5,2.5],[5.8,-3,3.1]]}]},
  w_reindeer:{hip:6,sho:14,back:[9.4,10.4],belly:5,r:[3.6,4],leg:[2.2,1.1],hock:2,head:[4.4,14,4.2,3.3,2,2],pale:'#e4dccb',nose:'#5a4e44',tail:[1.4,1.2,'#ece4d2'],ears:[1.4,1,1],
    horns:[{c:'#d6c9ab',w:[1.2,.5],pts:[[0,-.4,.5],[2,-2.6,1.8],[4.4,-3.2,2.8],[6.6,-1.6,3]]},{c:'#d6c9ab',w:[.85,.4],pts:[[.4,-.4,.6],[1.2,1.8,.8],[2.2,2.6,.6]]},{c:'#d6c9ab',w:[.85,.4],near:1,pts:[[3.4,-3,2.4],[4.8,-4.6,2.8]]}]},
  w_gazelle:{hip:6,sho:12,back:[8.3,8.4],belly:5,r:[2.8,2.8],leg:[1.4,.75],hock:2,head:[3,12.2,3.2,2.7,1.8,1.6],pale:'#f4ecdc',nose:'#b88850',tail:[1.8,.8,'#2e2620'],ears:[1.6,.9,.6],
    horns:[{c:'#3e342c',w:[.6,.2],pts:[[0,-.3,.4],[1.8,-1.1,.8],[3.6,-1.4,.9]]}]},
  w_ibex:{hip:6,sho:12,back:[8.3,9.3],belly:4,r:[3.4,3.6],leg:[2,1.1],hock:1,head:[3,11.4,3.4,3,1.9,1.9],tail:[1,1],ears:[1,1,1.2],beard:1.8,
    horns:[{c:'#6a5c46',w:[1.2,.35],pts:[[-.1,-.1,.6],[1.7,-1.4,1],[1.9,-3.4,1.4],[.5,-5,1.6]]}]},
  w_goat:{hip:5,sho:11,back:[7.3,8.3],belly:4,r:[3,3.2],leg:[1.8,1],hock:1,head:[3,10.4,3.2,2.9,1.8,1.8],tail:[1,1],ears:[.8,1.2,1.1],beard:1.4,horns:[{c:'#4a4036',w:[.8,.3],pts:[[-.1,-.1,.5],[1.4,-1.2,.8],[1.7,-2.6,1.1]]}]},
  w_sheep:{hip:6,sho:12,back:[7.6,8.4],belly:3,r:[3.8,3.6],wide:1.05,leg:[1.4,1.1],hock:.4,head:[3.4,7.6,3,3,1.8,1.9],face:'#3e3632',shin:'#3e3632',tail:[1.6,1.5],ears:[.5,1.4,.8],eye:'#d8c890'},
  w_cow:{hip:7,sho:17,back:[10.6,10.6],belly:4.8,r:[4.4,4.6],wide:.95,leg:[2.6,1.5],hock:1,head:[3.8,9.6,4.2,4,2.2,3],nose:'#d8a8a0',tail:[6.4,.8,'#2e2620'],ears:[.8,1.8,1.2],pied:'#3a2a20',horns:[{c:'#ddd2b8',w:[.8,.25],pts:[[-.3,-.5,1.2],[.2,-.4,2.5],[1.5,.1,2.7]]}]},
  w_buffalo:{hip:7,sho:17,back:[10.6,10.8],belly:4.8,r:[4.4,4.8],wide:1,leg:[2.7,1.6],hock:1,head:[3.8,9.4,4.3,4,2.2,3.1],nose:'#3e3a3c',tail:[6,.8,'#2e2620'],ears:[.6,1.8,1.3],hoof:'#262224',horns:[{c:'#c8bca0',w:[1.3,.3],pts:[[-.4,-.4,1.1],[-.2,-1.2,3.4],[.4,-2.8,4.6],[1.6,-4,4]]}]},
  w_pig:{hip:6,sho:12,back:[6.5,6.6],belly:2.4,r:[3.4,3.4],wide:1.05,leg:[1.9,1.3],hock:.4,head:[3.6,5.4,3.8,3.8,2,2.4],nose:'#e8b8b0',hoof:'#6a4a44',tail:[1.4,.5],ears:[1.3,1.4,-.7]},
  w_camel:{hip:7,sho:16,back:[12,12.4],belly:7,r:[3.8,4],wide:.95,leg:[2.7,1.3],hock:1,head:[9,15.4,4,3,2.6,2.1],tail:[4.6,.7,'#5a4430'],ears:[1,.8,1],hoof:'#5a4430',hump:[4,7,4.4]},
  w_rabbit:{hip:3,sho:6,back:[4.6,3.6],belly:.9,r:[2.2,1.6],leg:[1.3,.75],hock:.5,head:[1.6,4.2,2.5,2.4,.8,1.1],tail:[.6,1.3,'#f4f0e8'],ears:[2.5,1.25,1.05,true]},
  w_hare:{hip:3,sho:7,back:[5.2,4.4],belly:1.1,r:[2.4,1.8],leg:[1.4,.8],hock:.6,head:[1.7,5.2,2.6,2.5,.9,1.2],tail:[.6,1.3,'#ffffff'],ears:[3,1.35,1.05,true],hoof:'#8a8a90'}
};
// (a kind's shape as the four-legged rig takes it)
function wildShape(S){
  const m=(S.hip+S.sho)/2,h=S.hip-m,f=S.sho-m,[a,b]=S.back,e=S.belly,A=(a+e)/2,B=(b+e)/2,da=a-e,db=b-e,w=S.wide||.8,wa=da*w,wb=db*w,[hx,hy,hl,hh,sl,sh]=S.head,z=f+hx,[w0,w1]=S.leg,small=da<4.2,
    x=Math.max(.7,Math.min(wa,wb)*.3),top=[hy+hh*.42,z-hl*.12],tn=S.tail,[eh,ew,eb,el]=S.ears,hoof=S.hoof||'#3a302a',tb=[A+da*.28,h-S.r[0]*.92],lay=small?'paw':'hoof',
    neck=[[B+db*.12,f+S.r[1]*.25,wb*.68,db*.8],[(B+db*.2+hy)/2,(f+S.r[1]*.6+z-hl*.4)/2+.2,(wb*.5+hh)/2*.8,(db*.6+hh)/2*.86],[hy-hh*.05,z-hl*.28,hh*.72,hh*.82]],
    leg=(zz,up,mid,lz)=>({x,up:[up,zz],mid:[mid,lz],low:[Math.min(.95,e*.3),zz],upper:[[up+w0*.5,zz,w0*1.05,w0*1.5],[(up+mid)/2,(zz+lz)/2,w0*.9,w0],[mid,lz,w1*1.15,w1*1.25]],lower:[[mid+.15,lz,w1*1.1,w1*1.2],[Math.min(.9,e*.3),zz,w1,w1]],end:lay});
  return{coat:'#a0683a',hide:[.8,1.15,S.pale||2],hoofC:hoof,pawC:hoof,legC:S.shin||1.3,shinC:S.shin||1.6,blow:'gore',
    trunk:[[A+da*.12,h-S.r[0],wa*.4,da*.4],[A,h-S.r[0]*.7,wa*.86,da*.84],[A,h,wa,da],...(S.hump?[]:[[(A+B)/2-(da+db)*.01,0,(wa+wb)*.48,(da+db)*.49]]),[B,f,wb,db],[B+.1,f+S.r[1]*.62,wb*.78,db*.82],[B+.3,f+S.r[1],wb*.4,db*.46]].sort((p,q)=>p[1]-q[1]),
    neck:{at:[neck[0][0],neck[0][1]],ink:[.8,1.05,S.pale||1.6],rows:neck},
    head:{at:[hy,z-hl*.3],ink:S.face||[.8,1.1,1.6],nose:2,noseC:S.nose||S.face||null,rows:[[hy+hh*.12,z-hl*.5,hh*.55,hh*.62],[hy+hh*.06,z-hl*.08,hh*.86,hh*.98],[hy-hh*.06,z+hl*.34,(hh+sh)*.38,(hh+sh)*.44],[hy-hh*.22,z+hl*.42+sl*.8,sh*.72,sh*.8]]},
    tail:{at:tb,rows:[[tb[0],tb[1]+.2,tn[1]*.8,tn[1]*.8],[tb[0]-tn[0]*.5,tb[1]-Math.min(1,tn[0]*.5),tn[1],tn[1]],[tb[0]-tn[0],tb[1]-Math.min(1.1,tn[0]*.55),tn[2]&&tn[0]>3?tn[1]*1.9:tn[1]*.6,tn[2]&&tn[0]>3?tn[1]*1.9:tn[1]*.6]],tipC:tn[2]},
    fore:leg(f,e+db*.28,e*.52+.3,f+.05),hind:leg(h,e+da*.34,e*.56+.3,h-S.hock*.55-.15),
    ears:[top[0],top[1]-hl*.2,hh*.3,eh,ew],earBack:eb,earLong:el,eye:[hy+hh*.16,z+hl*.16,hh*.4],eyeC:S.eye||'#1e1814',beard:S.beard,pied:S.pied,pale:S.pale,
    hump:S.hump&&[B+db*.42,f-S.hump[0],...S.hump.slice(1)],horns:(S.horns||[]).map(q=>({...q,pts:q.pts.map(([u,v,s])=>[top[0]+u,top[1]+v,s])}))}
}
for(const [k,S] of Object.entries(WILD3D))BEASTS3D[k]=beastWhole(wildShape(S));
/* a caravan's ox (world/caravans.js CARAVAN_ART: its coat, its horns; gfx/wagons3d.js puts it in its yoke): heavier than a cow, a
   hump at its withers, its head carried low */
BEASTS3D.ox=beastWhole({...wildShape({hip:7,sho:18,back:[12,12.6],belly:4.8,r:[4.8,5],wide:.98,leg:[3,1.8],hock:1,head:[4.2,9.6,4.6,4.4,2.4,3.3],pale:'#d4c8ae',nose:'#cab49c',tail:[7,.8,'#3e302a'],ears:[.8,2,1.3],hoof:'#3e302a',hump:[1.6,5.4,2.6],
  horns:[{c:'#ece4cc',w:[1.1,.3],pts:[[-.4,-.6,1.4],[.2,-.4,3],[2,.4,3.4],[3.2,1.2,2.9]]}]}),coat:'#b8a486'});

/* the birds: body [up, long, broad, deep], its neck's root and its head [up, forward], how thick; comb, beak, leg; tail [up, back, wide];
   step, from as a beast's */
Object.assign(BEASTS3D,{
  w_hen:{rig:'bird',coat:'#c87a3a',root:[4,0],body:[4,7,4,4.6],neck:[5,2],head:[7.6,3.4,2.4],leg:'#d8a838',beak:'#e0b040',comb:'#d03a30',tail:[7.4,-4.4,2.2],step:[5,7,10],from:[14,30]},
  w_fowl:{rig:'bird',coat:'#6a7a5a',root:[3.4,0],body:[3.4,8,4.4,3.9],neck:[4,2.8],head:[6.6,4.2,2.2],face:'#2e5a3a',ring:'#f4f0e8',leg:'#d88a30',beak:'#d8b040',tail:[4.8,-5.2,2],step:[5,7,10],from:[14,30]}
});
class BirdRig3D extends BeastBody{
  get falls(){return ['side','back','slump']}
  build(K){
    const at=(p,y,z,x=0)=>this.joint(p,x,y,z),r=this.hip=at(null,...K.root),[y,l,w,d]=K.body,[ny,nz]=K.neck,[hy,hz,hd]=K.head,[ty,tz,tw]=K.tail,T=t=>this.tone(t),f=K.face?PX.ramp(K.face)[1]:T(1);
    this.head=at(r,ny,nz);this.tail=at(r,y+.4,-l*.36);
    this.legs=[-1,1].map(s=>{const j=at(r,y-d*.3,-.2,s*w*.24);this.rope(j,K.leg,[[y-d*.3,-.2,s*w*.24],[.5,-.3,s*w*.24]],.75,.55);for(const q of [-.8,0,.8])this.rope(j,K.leg,[[.35,-.5,s*w*.24],[.15,1.1,s*w*.24+q]],.5,.25);return j});
    this.tube(r,[T(.7),T(1.1),T(1.9)],[[y+.7,-l*.5,w*.35,d*.35],[y+.2,-l*.32,w*.85,d*.8],[y-.1,0,w,d],[y,l*.3,w*.85,d*.85],[y+.4,l*.48,w*.4,d*.45]],0,[8,6,4]);
    for(const s of [-1,1])this.near(()=>this.tube(r,[T(1.2),T(1.7),T(2.2)],[[y+.5,l*.26,.7,d*.4],[y+.3,-l*.05,.8,d*.6],[y+.7,-l*.42,.3,.4]],s*w*.46,[6,4,4]));
    this.tube(this.head,[T(.9),T(1),T(1.4)],[[ny-.4,nz-.3,w*.5,d*.55],[(ny+hy)/2,(nz+hz)/2,hd*.75,hd*.75],[hy-.5,hz-.2,hd*.8,hd*.8]],0,[6,6,4]);this.tube(this.head,f,[[hy,hz-hd*.55,hd*.5,hd*.5],[hy+.1,hz,hd*.95,hd],[hy-.1,hz+hd*.5,hd*.45,hd*.5]],0,[6,6,4]);
    if(K.ring)this.tube(this.head,K.ring,[[(ny+hy)/2-.1,(nz+hz)/2-.1,hd*.95,hd*.95],[(ny+hy)/2+.4,(nz+hz)/2+.15,hd*.95,hd*.95]],0,[6,6,4]);
    this.tile=0;
    this.rope(this.head,K.beak,[[hy-.1,hz+hd*.4,0],[hy-.4,hz+hd*.4+1.6,0]],.9,.25);this.near(()=>{for(const s of [-1,1])this.box(this.head,'#1e1814',s*hd*.46,hy+.3,hz+hd*.2,.25,.5,.5)});
    if(K.comb){this.slab(this.head,K.comb,[[hy+hd*.3,hz-hd*.4],[hy+hd*.95,hz-hd*.3],[hy+hd*.7,hz],[hy+hd,hz+hd*.25],[hy+hd*.3,hz+hd*.4]],-.2,.2,0,0,true);this.near(()=>this.box(this.head,K.comb,0,hy-hd*.65,hz+hd*.4,.5,.9,.5))}
    this.tile=UnitAtlas.feathers;
    this.tube(this.tail,[T(2.2),T(1.6),T(2.4)],[[y+.3,-l*.3,w*.5,d*.5],[(y+ty)/2+.5,(tz-l*.4)/2-.3,tw*.8,d*.45],[ty,tz,tw*.35,1]],0,[6,4,4]);
    if(this.L.band)this.tube(this.head,pal(this.L.band)[1],[[ny+.3,nz+.2,w*.62,d*.62],[ny+.9,nz+.5,w*.56,d*.56]],0,[6,6,4])
  }
  // (struck: a hop, tipped the blow's way on its legs)
  hurt(a,x,z){const h=this.hip;h.position.x+=.8*x*a;h.position.y+=.6*a;h.position.z+=.8*z*a;h.rotation.set(.3*z*a,0,-.3*x*a);for(const l of this.legs)l.rotation.set(-.3*z*a,0,.3*x*a);this.head.rotation.x=-.3*a}
  act(clip,t){
    const [what,how]=clip.split(':'),K=this.K,h=this.hip,turn=2*Math.PI*t,s=Math.sin(turn),E=(a,b)=>beastEase(t,a,b),y0=h.userData.y;h.position.set(0,y0,h.userData.z);h.rotation.set(0,0,0);this.head.rotation.set(0,0,0);this.tail.rotation.set(0,0,0);for(const l of this.legs)l.rotation.set(0,0,0);
    if(what==='walk'||what==='trot'||what==='run'||what==='rear'||what==='leap'){const a=what==='walk'?.5:.75;this.legs[0].rotation.x=-a*s;this.legs[1].rotation.x=a*s;h.position.y=y0-.12+.12*Math.cos(2*turn);h.rotation.x=what==='walk'?0:.16;this.head.rotation.x=-h.rotation.x+.14*Math.sin(2*turn)}
    else if(what==='graze'||what==='bow'){const k=what==='bow'?E(0,1):1;h.rotation.x=.3*k;this.legs.forEach(l=>l.rotation.x=-.3*k);this.head.rotation.x=1.15*k+(k<1?0:.22*s)}
    else if(what==='rest'||what==='sink'){const k=what==='sink'?E(0,1):1;h.position.y=y0+(K.body[3]/2+.1-y0)*k;for(const l of this.legs)l.rotation.x=1.45*k;this.head.rotation.x=.12+.04*s}
    else if(what==='hit'||what==='reel')this.thrown(what,how,t);
    else if(what==='atk'||what==='breath'){const u=E(0,.3)-E(.3,.5),g=E(.3,.5)-E(.62,1);this.head.rotation.x=-.35*u+.9*g;h.rotation.x=.2*g;this.legs.forEach(l=>l.rotation.x=-.2*g)}
    else if(what==='fall'){const v=E(0,.85)**2,f=how.endsWith('~')?-1:1,w=how.replace('~','');h.position.y=y0+(K.body[w==='side'?2:3]/2+.2-y0)*v;if(w==='slump'){for(const l of this.legs)l.rotation.x=1.45*v;this.head.rotation.x=.75*v}else{h.rotation.z=(w==='back'?2.8:1.5)*v*f;this.legs.forEach((l,i)=>l.rotation.x=(i?.5:-.2)*v);this.head.rotation.x=.5*v;this.lift(this.head,[this.head])}this.lift(this.tail,[this.tail])}
    else{this.head.rotation.x=.05*s;this.head.rotation.y=.35*Math.sin(turn+1)}
  }
}
BEAST_RIGS.bird=BirdRig3D;
