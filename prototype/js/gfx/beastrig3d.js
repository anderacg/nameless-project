'use strict';
/* ---------- a beast's body in 3D (BeastRig3D): the horses and the other mounts, and every beast that goes on four legs, as low-poly
   pieces in flat colours on one set of joints (rig3d.js RigParts), its shape its kind's in one table (BEASTS3D). It stands, walks,
   trots, gallops, strikes, rears and dies in clips (BEAST_CLIPS), as people do (rig3d.js act), but its feet are set first, on the ground
   they tread, and its legs bent to reach them: none slides, none is through the ground. Faces +Z ---------- */
/* a kind: seat, a rider's hips on its back [up (null: by its back there), forward]; root, the middle of its trunk; trunk, neck, head, tail: rows of a piece
   (RigParts tube: [up, forward, across, deep]), the last three from their joint (at); fore and hind: a leg pair, x out from its
   middle, its joints up (shoulder, hip), mid (knee, hock) and low (fetlock), its two bones' rows, end what it stands on (hoof, paw);
   lie, side: how high its middle lies on its belly and on its side (left out: by its girth); ears [up, forward, across, high, wide],
   eye, mane. ink: a piece's colours [its back, side, belly], each a tone of its coat (0 to 3) or a colour of its own, hide the
   trunk's; head.nose: the row its muzzle begins at, in noseC. jaw: its lower one; fangs; horns: whatever stands on it (on: which
   joint, the head's), a path of points [up, forward, across], w thick at its root and its end, a pair unless one; stripes, crest
   (bristles down its back); wing: where a wing joins [up, forward, across], its two bones, how deep it is, its feathers or its skin.
   strike: close attack. blow: basic bite, gore or claw. step: a stride's length at a walk, a trot and a gallop (px of a figure; left out: by its
   legs), from: the pace it breaks into the last two (px of a figure a second) */
const BEASTS3D={
  horse:{horseTack:true,coat:'horse',seat:[null,-.9],root:[10,0],lie:4.1,side:3,step:[15,25,44],from:[30,58],
    trunk:[[11,-9.6,1.8,2.6],[10.6,-8.3,4.9,5.2],[10.4,-5.8,5.8,6.2],[10.1,-1.5,5.6,5.6],[10.1,2.8,5.6,6.1],[10.5,5.9,4.8,6],[10.9,7.9,2.8,4]],
    neck:{at:[11.8,5.2],rows:[[10.9,4.9,4.06,6.8],[13.9,6.77,3.56,5.48],[16.68,8.07,2.62,4.05],[18.9,9.3,2,2.9]]},
    head:{at:[18.4,9.4],rows:[[19.6,8.9,1.7,1.9],[18.4,10.3,2.6,3.7],[16.6,12.1,2,2.72],[15.13,13.55,1.54,1.87],[14.34,14.28,1.53,1.46]]},
    tail:{at:[12.7,-9],cut:2,rows:[[12.8,-8.9,1.1,1.1],[11.6,-10.4,1.5,1.5],[8.6,-11.1,1.8,1.7],[5.2,-11.2,.9,.8]]},
    fore:{x:1.6,up:[8.7,5.4],mid:[4.7,5.8],low:[1.15,5.6],upper:[[10,5.1,2,3.3],[7.4,5.4,1.8,2.3],[4.7,5.8,1.35,1.45]],lower:[[4.9,5.8,1.3,1.4],[2.7,5.8,.95,1],[1.05,5.6,1.1,1.2]],end:'hoof'},
    hind:{x:1.7,up:[10,-6.6],mid:[4.9,-8.7],low:[1.15,-8],upper:[[11,-6.4,2.4,5],[8.4,-6.6,2.3,4.1],[6.2,-8,1.6,2.3],[4.9,-8.7,1.3,1.7]],lower:[[5.1,-8.8,1.25,1.7],[3,-8.4,1,1.1],[1.05,-8,1.1,1.25]],end:'hoof'},
    ears:[19.5,8.9,.65,1.7],eye:[18.4,10.9,1.22],mane:true},
  // (a mountain ram, a dwarf's: its fleece, its horns curled round its cheeks)
  ram:{coat:'fleece',seat:[null,-.6],hide:[.5,1,2],
    trunk:[[7.2,-9.4,3.6,3.6],[7.2,-7.9,6.8,6.2],[7.2,-3.4,7.6,7.2],[7.2,1.8,7.6,7.2],[7.3,5.6,7,6.8],[7.6,7.8,4.6,5]],
    neck:{at:[8,6.6],ink:[.6,1,1.8],rows:[[7.8,6,5,5.6],[9,9,3.8,4.6]]},head:{at:[9,8.8],ink:['#b4977a','#9a7a5a','#7a5e46'],rows:[[9.9,8.6,3,3.2],[9.4,10.6,3.3,3.7],[8,12.8,2.5,2.7],[7,14.4,1.9,2]]},
    tail:{at:[8.4,-9],rows:[[8.6,-8.9,1.6,1.6],[7.4,-10,1.7,1.5],[6.4,-10.3,.7,.7]]},
    fore:{x:2.3,up:[6,4.9],mid:[3.2,4.9],low:[1.05,4.9],upper:[[6.6,4.9,2.6,3.4],[4.6,4.9,2.4,2.6],[3.2,4.9,1.8,1.9]],lower:[[3.5,4.9,1.8,1.9],[1,4.9,1.3,1.5]],end:'hoof'},
    hind:{x:2.4,up:[6.4,-5.6],mid:[3.2,-6.8],low:[1.05,-6],upper:[[7,-5.4,2.8,4.4],[5,-5.6,2.6,3.6],[3.2,-6.8,1.8,2.2]],lower:[[3.5,-6.8,1.8,2.1],[1,-6,1.3,1.5]],end:'hoof'},
    ears:[9.6,9.2,2,.4],eye:[9.7,11.3,1.55],horns:[{c:'#c8b48a',w:[1.9,.7],pts:[[10.9,9.8,1],[11.6,8.2,2.4],[10,6.8,3.4],[7.7,7.2,3.8],[6.6,9.2,3.9],[7.6,10.8,4]]}],blow:'gore'},
  wolf:{strike:'wolf',ruff:'wolf',coat:'#8a8e98',coats:[['#b9b9ae','#92958d','#696f6b','#414a48'],['#c6c4b8','#a2a297','#787c74','#4c524c'],['#a4a8a2','#7e847e','#585f5c','#363e3d']],hide:[2.4,.9,'#d6d0bc'],blow:'bite',
    trunk:[[8.8,-7.8,1.6,2.2],[8.7,-6.5,3.72,4.4],[8.4,-3,3.4,4.1],[8.2,1.4,4,4.9],[8.44,4.8,4.76,6.22],[8.7,7.2,3.52,4.92]],
    neck:{at:[9.4,5.8],ink:[2.2,1.1,'#cfccc0'],rows:[[8.66,4.2,4.2,5.52],[10.36,6.6,4.59,5.72],[11,8.9,3.16,3.61]]},head:{at:[10.8,8.4],ink:[1.8,.96,'#e5dfcf'],nose:3,noseC:'#211f24',rows:[[11.4,8.4,3.1,3.4],[11.6,10,4.12,4.12],[10.85,11.85,3.08,2.68],[10.56,14.04,1.84,1.48],[10.68,14.88,1.57,1.29]]},
    jaw:{at:[10.2,10.6],rows:[[9.78,10.8,2.38,1.03],[9.6,14.14,1.34,.64]]},fangs:[[10,14.3,.45,.9]],
    tail:{at:[9.2,-7.4],cut:2,ink:[2.2,1.45,.42],tipC:'#393941',rows:[[9.1,-7.2,1.65,1.9],[7.68,-9.14,2.66,2.92],[6.02,-11.26,2.26,2.54],[5.82,-14.34,.28,.31]]},
    fore:{x:1.35,up:[7.4,5.1],mid:[3.9,4.8],low:[.95,5.1],upper:[[8.2,4.8,2.18,3.32],[5.8,4.53,1.66,2.1],[3.9,4.8,1.1,1.2]],lower:[[4.1,4.8,1.05,1.15],[.9,5.1,.9,1]],end:'paw'},
    hind:{x:1.35,up:[8,-5.2],mid:[3.7,-7.2],low:[.95,-6.2],upper:[[8.9,-5.1,2.12,3.92],[6.2,-4.7,2.08,3.26],[3.7,-7.2,1.05,1.4]],lower:[[3.9,-7.3,1,1.3],[.9,-6.2,.9,1]],end:'paw'},
    legC:1.4,shinC:'#a9a79e',pawC:'#c4bfb2',ears:[12.64,9.6,1.25,2.24,1.64],earC:'#554f4a',eye:[11.86,11.46,1.52],brow:.72,eyeC:'#ffbc39'},
  boar:{strike:'boar',coat:'#5e4636',hide:[1.8,1,2.2],blow:'gore',
    trunk:[[5,-6.4,1.6,2],[4.9,-5.2,3.6,3.9],[5,-2.2,4.4,4.6],[5.79,1.2,5.56,6.12],[6.12,3.6,5.66,6.34],[5.61,5.2,4.08,4.86]],
    neck:{at:[5.8,3.8],ink:[1.8,1,2.2],rows:[[5.85,3.35,5.18,5.98],[5.24,5.8,3.71,4.48]]},head:{at:[5.4,5.2],nose:3,noseC:'#ad7762',rows:[[5.5,5,3.85,4.62],[4.9,6.8,3.58,3.62],[3.93,8.24,2.36,2.11],[3.68,9.54,1.91,1.62],[3.78,10.02,2.33,2.08]]},
    jaw:{at:[4,6],rows:[[3.4,6.4,1.8,.9],[2.3,9,1.2,.6]]},tail:{at:[5.8,-6.2],rows:[[5.9,-6.1,.6,.6],[4.6,-7.3,.5,.5],[3.6,-7.4,.6,.6]]},
    fore:{x:1.5,up:[4.3,3],mid:[2.4,2.9],low:[.8,3],upper:[[5,3,1.9,2.6],[2.4,2.9,1.2,1.3]],lower:[[2.6,2.9,1.1,1.2],[.8,3,.8,.9]],end:'hoof'},
    hind:{x:1.4,up:[4.4,-3.6],mid:[2.4,-4.5],low:[.8,-4],upper:[[5,-3.5,1.9,3.2],[2.4,-4.5,1.1,1.4]],lower:[[2.6,-4.5,1.1,1.3],[.8,-4,.8,.9]],end:'hoof'},
    ears:[6.72,5.62,1.44,1.61,1.47],earBack:.8,eye:[5.51,7.1,1.52],brow:.61,eyeC:'#ffa640',crest:{c:'#2c201c',h:1.56},
    horns:[{c:'#f6e5be',w:[1.34,.09],pts:[[3.14,7.88,.92],[3.02,9.02,2.08],[4.18,9.71,2.65],[5.94,9.26,2.46]]}]},
  bear:{strike:'bear',muzzle:'bear',coat:'#7a4a2c',hide:[.8,1.1,2.1],blow:'claw',
    trunk:[[8,-10.6,3,3.4],[8,-9,7,6.6],[8.2,-5,8.34,7.86],[8.4,0,8.6,8.2],[9.76,4.2,9.65,10.04],[8.62,7.6,7.67,7.74]],
    neck:{at:[8.6,6.8],rows:[[9.12,5.87,8.1,9.02],[8.77,8.87,6.64,7.3],[8.58,10.88,5.26,5.42]]},head:{at:[8.2,9.2],nose:3,noseC:'#251d1a',rows:[[8.8,9.07,5.54,5.48],[8.7,10.9,6.24,5.87],[7.9,12.68,4.26,3.98],[7.75,14.9,3.06,2.19],[7.91,15.68,2.54,1.71]]},
    jaw:{at:[7,11.4],rows:[[6.28,12,3.25,1.61],[6,15,2.03,.94]]},fangs:[[6.2,14.8,.6,.9]],tail:{at:[9.6,-10.4],rows:[[9.6,-10.3,1.6,1.6],[8.6,-11.5,.9,.9]]},
    fore:{x:2.5,up:[6.8,5.4],mid:[3.6,5],low:[1.1,5.3],upper:[[8,5.2,4.58,5.98],[5.6,4.71,3.72,4.19],[3.6,5,2.9,3.1]],lower:[[3.9,5,2.9,3.1],[1,5.3,2.7,2.9]],end:'paw',claws:1},
    hind:{x:2.4,up:[7,-6.4],mid:[3.5,-7.4],low:[1.1,-6.6],upper:[[8.4,-6.2,3.8,6],[5.8,-5.82,3.69,4.89],[3.5,-7.4,2.7,3.1]],lower:[[3.8,-7.4,2.7,3],[1,-6.6,2.5,2.8]],end:'paw',claws:1},
    legC:1.46,shinC:1.91,pawC:2.07,ears:[10.67,10.62,2.33,1.82,1.73],eye:[9.42,12.47,2.02],brow:.82,eyeC:'#7f4c29'},
  tiger:{strike:'tiger',muzzle:'tiger',coat:'#d4782e',hide:[.1,.7,'#ece2c8'],blow:'claw',
    trunk:[[8.2,-7.8,2,2.4],[8,-6.4,4.68,5.16],[7.8,-3,4.36,4.92],[7.8,1.5,5.24,5.78],[8,5,5.63,6.44],[8.4,7.2,3.4,4.4]],
    neck:{at:[8.8,5.8],ink:[.7,1,'#ece2c8'],rows:[[8.64,5.4,4.76,5.62],[9.8,8.2,3.86,4.36]]},head:{at:[9.8,8],ink:[.6,1,'#f0e8d6'],nose:3,noseC:'#39221f',rows:[[10.4,7.8,4.12,3.95],[10.4,9.4,5.29,4.98],[9.8,10.9,4.51,4.16],[9.29,12.57,2.88,2.12],[9.47,13.16,1.68,1.07]]},
    jaw:{at:[9,10],rows:[[8.4,10.4,2.4,.9],[7.9,12.8,1.4,.6]]},fangs:[[8.4,12.6,.6,1.1]],
    tail:{at:[8.6,-7.4],cut:2,ink:[1.2,1,.8],tipC:'#2a1e1a',rows:[[8.6,-7.2,1.2,1.2],[5.8,-10,1.1,1.1],[3.6,-12.6,1.1,1.1],[3.73,-15.1,1,1],[5.87,-16.5,.58,.58]]},
    fore:{x:1.6,up:[7.2,5],mid:[3.8,4.7],low:[1,5],upper:[[8.2,4.8,2.2,3.6],[5.8,4.41,1.93,2.46],[3.8,4.7,1.7,1.8]],lower:[[4,4.7,1.7,1.8],[.95,5,1.6,1.7]],end:'paw',claws:1},
    hind:{x:1.6,up:[7.6,-4.8],mid:[3.8,-6.8],low:[1,-5.8],upper:[[8.6,-4.7,2.3,4.4],[6,-4.21,2.26,3.48],[3.8,-6.8,1.4,1.8]],lower:[[4,-6.8,1.4,1.7],[.95,-5.8,1.4,1.6]],end:'paw',claws:1},
    legC:1,shinC:.9,pawC:'#e8dcc0',ears:[11.77,8.79,1.88,1.39,1.36],earC:'#38241d',eye:[10.58,11.23,1.93],brow:.77,eyeC:'#ffd754',stripes:{c:'#2a1e1a',at:[-6.04,-4.48,-2.96,-.94,.8,2.6,4.53]}},
  griffin:{strike:'griffin',coat:'#b8905a',seat:[null,-1.6],hide:[.6,1.1,2.2],blow:'claw',
    trunk:[[9.3,-8.2,1.8,2.2],[9,-6.9,3.7,4.3],[8.9,-3,4,4.4],[9,1,4.4,4.9],[9.4,4,4.6,5.8],[10,6.2,3.4,4.4]],
    neck:{at:[10.6,4.4],ink:['#f0ebe0','#e2dacb','#cdbfb4'],rows:[[10.3,4.2,4.4,6],[13.18,6.47,4.09,5.48],[15.2,8.6,2.72,3.52]]},head:{at:[15.4,8.8],ink:['#f4efe6','#e6decf','#d2c8b8'],nose:2,noseC:'#dc9631',rows:[[16.2,8.3,2.98,3.35],[16.5,10,3.82,3.92],[16,11.6,2.84,2.8],[16.07,13.38,1.74,1.84],[14.17,13.69,.18,.21]]},
    jaw:{at:[15.2,10.6],ink:'#b08a3c',rows:[[14.9,11,1.4,.7],[14.7,12.9,.7,.4]]},
    tail:{at:[9.8,-7.9],cut:2,ink:[1.6,1.6,1.4],tipC:'#4a3a30',rows:[[9.8,-7.8,.8,.8],[7.2,-10.6,.7,.7],[4.8,-11.8,.8,.8],[4.59,-13.65,1.67,1.76],[5.74,-15.49,.26,.29]]},
    fore:{x:1.5,up:[8,4.6],mid:[4.6,4.3],low:[1.1,4.7],upper:[[9.2,4.4,2,3],[6.6,4.4,1.7,2.2],[4.6,4.3,1.1,1.2]],lower:[[4.8,4.3,1,1.1],[1,4.7,.8,.9]],end:'talon',ink:'#c8a04a'},
    hind:{x:1.5,up:[8.4,-5],mid:[4.2,-7],low:[1,-6],upper:[[9.4,-4.9,2.2,4.2],[6.6,-5,2,3.2],[4.2,-7,1.2,1.6]],lower:[[4.4,-7,1.1,1.5],[.95,-6,1.1,1.2]],end:'paw'},
    legC:1.2,shinC:1.4,pawC:'#4a3a30',eye:[16.95,11.14,1.32],eyeC:'#bd6b18',brow:.73,
    horns:[{c:'#ede5d6',w:[1.72,.11],pts:[[17.45,9.74,.92],[18.82,6.34,1.68]]},
      {c:'#c5b49d',near:1,w:[1.52,.1],pts:[[16.08,9.94,1.06],[15.4,6.32,2.2]]},
      {on:'neck',c:'#efe5ce',near:1,w:[2.14,.12],pts:[[13.92,7.78,1.08],[10.44,7.26,2.24]]}],
    wing:{at:[11.2,3.4,1.9],arm:7.5,hand:10.5,deep:7.5,feathers:['#8a6a48','#7a5e44','#6a6058'],rest:[.64,.42,1.04,.14],beat:2}},
  dragon:{strike:'dragon',coat:'#9a3e36',hide:[1.6,1,'#d4b07a'],blow:'bite',
    trunk:[[15,-16,4,5],[14.8,-13.4,8,9],[14.6,-8.6,9.4,10.4],[14.8,-2,9.4,10],[15.2,5,10,11.2],[16,10,9,11],[17,13.4,5.6,7.8]],
    neck:{at:[18,10],throat:2,ink:[1.6,1,'#d4b07a'],rows:[[17.2,9,8,11],[21.81,12.21,6.79,8.67],[25.6,14.8,5.2,6.6],[29.54,15.68,4.24,5.28],[32.6,18.2,4,4.8]]},
    head:{at:[32.4,18],ink:[1.6,1,1.8],rows:[[34,17,5.46,5.38],[34.6,19.6,7.88,7.24],[34,22.6,6.55,5.5],[33.2,25.6,4.48,3.68],[32.82,28.4,3.82,2.93]]},
    jaw:{at:[31.6,19.6],rows:[[31.1,20,5.48,2.32],[30.8,24,4.04,1.76],[31,27.4,3.12,1.31]]},fangs:[[31.6,27.4,.9,1.4],[31.7,25.4,1.2,1.2]],
    tail:{at:[15,-15],cut:3,ink:['#d4b07a',1,1.6],rows:[[15,-14.8,6,6.4],[12.2,-18.4,5,5.2],[8.6,-21.8,3.8,3.8],[5.8,-25,2.6,2.6],[5.28,-32.6,.45,.52]]},
    fore:{x:4,up:[13.6,9.4],mid:[7.6,7],low:[2.4,9.8],upper:[[16,9.6,4.6,7],[11.6,8.6,4.2,5],[7.6,7,3.2,3.4]],lower:[[8,7,3,3.3],[2.2,9.8,2.2,2.4]],end:'talon'},
    hind:{x:4.2,up:[14,-9.6],mid:[7.4,-12.6],low:[2.4,-9.6],upper:[[16.4,-9.4,5,9],[11.6,-9.8,4.6,7],[7.4,-12.6,3,3.6]],lower:[[7.8,-12.8,2.8,3.4],[2.2,-9.6,2.3,2.5]],end:'talon'},
    legC:1.2,shinC:1.5,eye:[35.46,22.26,2.91],eyeC:'#ffd354',brow:1.38,
    horns:[{c:'#d8ccb0',w:[2.96,.12],pts:[[36.2,20.32,2],[38.52,16.44,3.82],[41.62,13.56,3.62]]},{c:'#c8bc9e',w:[2.28,.12],pts:[[34.24,19.82,2.66],[35.34,14.28,5.82]],near:1},
      ...[[32.16,15.7,'throat'],[28.72,13.72,'throat'],[25.1,11.58,'throat'],[20.6,11,'neck'],[20.4,7.6,'hip'],[20,3.4,'hip'],[19.6,-1,'hip'],[19.6,-5.4,'hip'],[19.6,-9.8,'hip'],[18.8,-13.8,'hip']].map(([y,z,on],i)=>({on,one:1,near:i&1,c:'#3a2a2a',w:[2.95,.12],pts:[[y-.9,z+.6,0],[y+2.4,z-2.24,0]]}))],
    wing:{at:[19.6,7,3.6],arm:15,hand:21,deep:17,skin:['#742f35','#502638','#823c29'],rest:[.91,.26,1.12,.15],beat:1.2}}
};
// (its trunk at z along it: its row there, and the height of its back)
const beastTrunk=(K,z)=>{const R=K.trunk;let i=0;while(i<R.length-2&&R[i+1][1]<z)i++;const a=R[i],b=R[i+1],t=(z-a[1])/(b[1]-a[1]),q=a.map((v,k)=>v+(b[k]-v)*t);q[4]=q[0]+q[3]/2;return q};
// (a kind made bigger or smaller: every measure of it by k, but how its pieces are counted)
const beastGrown=(K,k,o={})=>{const g=(v,n)=>typeof v==='number'?n==='cut'||n==='throat'||n==='nose'||n==='one'||n==='near'||n==='claws'||n==='beat'||n==='rest'||n==='ink'||n==='hide'||n==='legC'||n==='shinC'?v:v*k:Array.isArray(v)?v.map(e=>g(e,n)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([m,e])=>[m,g(e,m)])):v;return{...g(K),...o}};
Object.assign(BEASTS3D,{
  m_mule:beastGrown(BEASTS3D.horse,.92,{
    step:[14,22,36],
    flick:true,ears:[17.8,8.2,.86,3.8,1.07],earLong:true,earBack:.47,earC:'#493931',maneDepth:.4,
    head:{at:[16.9,8.6],nose:3,noseC:'#d8bf99',rows:[[18,8.2,1.8,1.9],[16.9,9.5,2.7,3.4],[15,11.2,2.2,2.7],[13.7,12.5,2,2.4],[12.8,13.4,1.65,1.8]]},
    tail:{at:[11.7,-8.3],cut:2,ink:[1,1.3,2],tipC:'#382a24',rows:[[11.7,-8.2,.8,.9],[10,-9.4,.64,.64],[7,-9.9,.57,.62],[5.6,-10.1,1.32,1.2],[4.5,-10,.45,.43]]}
  }),
  m_pony:beastGrown(BEASTS3D.horse,.81,{
    trunk:[[9,-7.8,1.6,2.2],[8.5,-6.7,4.6,4.4],[8.4,-4.7,5.5,5.5],[8,-1.2,5.4,5.1],[8.2,2.3,5.2,5.3],[8.5,4.8,4.5,5.2],[8.8,6.4,2.4,3.2]],
    maneC:'#e5b575',maneDepth:1.33,shinC:'#efd8bc',
    tail:{at:[10.3,-7.3],cut:2,coat:'#e5b575',rows:[[10.4,-7.2,1.4,1.4],[9.3,-8.5,1.9,2.1],[6.8,-9,2.2,2.3],[3.2,-9.3,1.15,1.4]]}
  }),
  m_destrier:beastGrown(BEASTS3D.horse,1.1,{
    trunk:[[12.2,-10.5,2.4,3.6],[11.8,-9,6,6.6],[11.4,-6.4,7.1,7.4],[11,-1.6,6.6,6.8],[11.3,3.1,7,7.6],[11.8,6.5,6.7,7.8],[12.2,8.7,3.8,5.4]],
    neck:{at:[13,5.7],rows:[[12.2,5.2,5.4,8.4],[16,7.2,4.5,6.9],[19.5,8.5,3.4,4.9],[20.8,10.3,2.5,3.2]]},
    fore:{x:2,up:[9.6,6],mid:[5.2,6.4],low:[1.3,6.2],upper:[[11,5.6,2.65,4.2],[8.1,6,2.35,3],[5.2,6.4,1.65,1.9]],lower:[[5.4,6.4,1.7,1.9],[3,6.4,1.32,1.41],[1.16,6.2,1.53,1.64]],end:'hoof'},
    hind:{x:2,up:[11,-7.3],mid:[5.4,-9.6],low:[1.3,-8.8],upper:[[12.2,-7,3,6],[9.2,-7.3,2.85,5],[6.8,-8.8,2,3],[5.4,-9.6,1.7,2.1]],lower:[[5.6,-9.7,1.6,2.1],[3.3,-9.2,1.28,1.5],[1.16,-8.8,1.5,1.66]],end:'hoof'}
  }),
  m_courser:beastGrown(BEASTS3D.horse,1.045,{
    step:[15.6,27,51],
    trunk:[[11.7,-10.1,1.6,2.6],[11.3,-8.7,4.7,5.2],[11.1,-6,5.3,5.8],[11,-1.6,4.8,4.7],[10.7,3,5.1,5.8],[11,6.2,4.6,6.2],[11.4,8.25,2.8,4]],
    neck:{at:[12.3,5.4],rows:[[11.4,5.1,3.6,6.3],[14.8,7.8,2.9,4.9],[18,9.3,2.15,3.5],[20,9.7,1.9,2.8]]},
    tail:{at:[13.3,-9.4],cut:2,rows:[[13.3,-9.3,1,1],[13.6,-11.6,1.35,1.6],[12,-14,1.8,1.85],[8.3,-15.9,.58,.65]]},
    maneDepth:.43,blaze:'#fff4d5',shinC:'#53382c'
  }),
  // The dromedary's seat is in front of the hump. Packs hang behind it.
  m_camel:{horseTack:true,coat:'#d8b070',seat:[null,.55],hump:[14.1,-3.85,8.6,4.64],packAt:-7.35,step:[17,28,47],
    trunk:[[12.4,-10.4,1.7,3.2],[12,-8.6,4.7,5.4],[11.7,-6.1,5.8,6.4],[11.4,-1.6,5.8,6.1],[11.5,3,5.7,6.3],[11.9,6,5,5.6],[12.1,8.4,3.5,4]],
    neck:{at:[12,6.6],rows:[[12.3,5.9,3.7,5.5],[12.1,8.7,3.1,4.2],[13.3,10.8,2.58,3.45],[16.6,11.8,2.34,3.14],[20,11.35,2.1,2.68],[22,11.8,1.96,2.55]]},
    head:{at:[21.8,11.8],nose:3,noseC:'#906339',rows:[[22.6,11.25,1.86,2.3],[22.1,12.75,2.5,3.35],[21.6,14.35,2,2.55],[21.46,15.5,2.07,2.45],[21.07,16.8,1.65,1.83]]},
    ears:[22.8,11.3,.83,1.12,.93],earBack:.65,eye:[22.48,13.34,1.29],beard:1.18,hoofC:'#5b412c',
    tail:{at:[13.9,-9.35],cut:2,tipC:'#614128',rows:[[14,-9.35,.8,.9],[12.1,-10.62,.73,.74],[8.2,-11.2,.52,.55],[6.6,-11.25,1.14,1.11],[5,-11.1,.31,.45]]},
    fore:{x:1.55,up:[10.1,5.8],mid:[5.45,6.1],low:[1.13,5.9],upper:[[11.6,5.7,2,3.7],[8.8,5.85,1.48,2.25],[5.4,6.1,1.28,1.46]],lower:[[5.6,6.1,1.23,1.45],[3,6,.89,.95],[1,5.9,1.06,1.11]],end:'pad'},
    hind:{x:1.62,up:[11.6,-7],mid:[5.6,-9.1],low:[1.13,-8.3],upper:[[12,-6.8,2.4,4.7],[9,-7,2,3.8],[7,-8.6,1.46,2.13],[5.6,-9.1,1.24,1.6]],lower:[[5.8,-9.2,1.23,1.47],[3,-8.8,.94,1.07],[1,-8.3,1.07,1.16]],end:'pad'}
  },
  // (the elves' stag, its antlers over a horse's body, as its picture)
  stag:{...BEASTS3D.horse,coat:'stag',blow:'gore',horns:[{c:'#d9b977',w:[.9,.5],pts:[[19.6,9.2,.7],[21.6,8.6,1.9],[23.6,9,2.7],[25.4,10.2,2.5]]},{c:'#d9b977',w:[.7,.3],near:1,pts:[[21,8.8,1.6],[22,10.6,2.2]]},{c:'#d9b977',w:[.7,.3],near:1,pts:[[23.4,9,2.6],[24.2,7.2,3.4]]}]},
  // (an orc's riding wolf and his warg, a wolf grown)
  alpha_wolf:beastGrown(BEASTS3D.wolf,1.25,{ruff:'alpha',eyeC:'#ffe18e'})
});
const BEAST_WOLF=beastGrown(BEASTS3D.wolf,1.3,{seat:[null,-1.4],lie:3.74}),BEAST_DRAKE=beastGrown(BEASTS3D.dragon,.52,{seat:[null,-.9]});
Object.assign(BEASTS3D,{
  mount_wolf:{...BEAST_WOLF,coat:'wolf',hide:[1.6,1,'#e4e0d6']},warg:{...BEAST_WOLF,strike:'warg',coat:'warg',ruff:'warg',hide:[1.95,1,'#938590'],shinC:'#443840',pawC:'#342a30',eyeC:'#ff6527',
    head:{...BEAST_WOLF.head,ink:[1.8,1.2,'#907e79'],rows:BEAST_WOLF.head.rows.map(([y,z,w,h])=>[y,z,1.16*w,1.08*h])},
    jaw:{...BEAST_WOLF.jaw,rows:[[12.66,14.04,3.86,1.67],[12.24,18.46,2.42,1.22]]},
    eye:[15.48,14.9,2.28],brow:1.06,fangs:[[13.62,17.3,1.27,1.93]]},
  drake:{...BEAST_DRAKE,eye:[18.42,11.54,1.78],
    wing:{...BEAST_DRAKE.wing,rest:[.72,.42,1.27,.11],skin:['#874b32','#714237','#874e3a']},
    horns:[{c:'#bb9872',w:[1.66,.09],pts:[[18.47,10.22,1.32],[19.03,7.22,2.34]]},...BEAST_DRAKE.horns.slice(2)],
    head:{...BEAST_DRAKE.head,rows:BEAST_DRAKE.head.rows.map(([y,z,w,d])=>[y,z,w*1.1,d*1.1])}}
});
// (a bog's strider: the drake's body, green, no wings)
BEASTS3D.strider={...BEASTS3D.drake,strike:null,coat:'#5a8a5a',wing:null,
  horns:[{c:'#a7bd69',w:[1.5,.12],pts:[[18.68,10.06,1.16],[20.89,8.24,1.98]]},...BEAST_DRAKE.horns.slice(2)]};
// (what a kind leaves out, by what it gives: its middle, how it lies, its strides by its legs)
const beastWhole=K=>{
  const m=K.trunk[K.trunk.length>>1],l=K.fore.up[0]-K.fore.low[0];K.root||=[m[0],0];K.lie||=m[3]/2+.2;if(K.seat&&K.seat[0]==null)K.seat=[beastTrunk(K,K.seat[1])[4]+1.2,K.seat[1]];K.side||=m[2]/2+.3;K.step||=[l*1.75,l*2.9,l*5.2];K.from||=[K.step[0]*2,K.step[1]*2.3];K.long=l;return K
};
for(const K of Object.values(BEASTS3D))if(K.trunk)beastWhole(K);
// (a beast's gait: how much of a stride a foot is down, how high it swings, each foot's share of the stride it is behind (fore left, right, hind left, right))
const BEAST_GAIT={walk:[.62,1.5,[.25,.75,0,.5]],trot:[.46,2.4,[.5,0,0,.5]],run:[.3,3.4,[.45,.57,0,.12]]};
// Motion multipliers for each mount. Stride distances stay in the body definitions.
const MOUNT_GAITS={
  horse:     {lift:1,bob:1,pitch:1,nod:1,tail:1,reach:.24},
  m_pony:    {lift:1.21,bob:1.15,pitch:.82,nod:1.26,tail:.8,reach:.17},
  m_mule:    {lift:.84,bob:.64,pitch:.78,nod:.68,tail:.52,reach:.14},
  m_destrier:{lift:1.12,bob:1.16,pitch:1.25,nod:1.12,tail:.88,reach:.19},
  m_courser: {lift:.87,bob:.78,pitch:.77,nod:.76,tail:.45,reach:.38,run:[.26,3.45,[.44,.57,0,.13]]},
  m_camel:   {lift:.87,bob:.68,pitch:.64,nod:.7,tail:.36,reach:.18,
    walk:[.63,1.55,[.94,.44,0,.5]],trot:[.49,2.2,[0,.5,0,.5]],run:[.32,3.1,[.41,.56,0,.14]]}
};
// (its clips, as rig3d.js RIG_CLIPS: how many pictures, whether it goes round. fall: the way it lies)
const BEAST_CLIPS={idle:[10,1],walk:[14,1],trot:[12,1],run:[14,1],hit:[10,0],reel:[10,0],rear:[8,0],graze:[10,1],rest:[6,1],bow:[6,0],sink:[6,0],atk:[12,0],breath:[12,0],leap:[1,0],fly:[12,1],flyfire:[6,1],fall:[10,0]};

/* struck (hit) and thrown back on its feet (reel), as a man is (motion3d.js MOTION3D.hit, reel; the owner, 2026-12-22: "Apply the hit
   reactions to beasts and mounts too"): thrown the way the blow went, its feet where they stand, and back as it stood. k: how hard;
   peak: how far through it it is thrown its most; ways: the blow's way in its own frame [to its left, forward]; lift: thrown harder
   than this, its feet come off the ground; shake: how far it is shaken aside, and how fast; sway: how far a blow from a side moves its trunk over its feet (of a horse's, rig px) */
const BEAST_HURT={hit:{k:.55,peak:.22},reel:{k:1,peak:.3},ways:{front:[0,-1],back:[0,1],left:[1,0],right:[-1,0]},lift:.6,sway:2.2,shake:[.5,17]};
// a beast's look, what its body is built from: its kind, its coat, its side's colour, its saddle or its barding
const beastKey=L=>[L.beast,L.coat,L.team,L.saddled?1:0,L.barded?JSON.stringify(L.bard||BARD_DEFAULT):0,L.v||0,L.band||0,L.chanfron?.metal||'',L.saddle||'',L.bags||''].join('|');

// (what every beast's rig has: its kind, its coat, its stances' name, its places in each)
class BeastBody extends RigParts{
  constructor(L,o={}){
    super(L,o);const K=this.K=this.kind(L),c=L.coat||K.coat;this.coat=Array.isArray(c)?c:L.ramp?PX.ramp(c):pal(c);this.tile=this.coatTile=UnitAtlas.coat(L,K);
    this.build(K,L);this.bounds();if(!o.bare)this.pack()
  }
  // (its numbers, by its look)
  kind(L){return BEASTS3D[L.beast]}
  // (the box round what each joint carries, from its place at rest: so nothing of it goes into the ground)
  bounds(){
    const P=this.points,J=this.joints,B=this.boxes=this.bones.map(()=>[9e9,9e9,9e9,-9e9,-9e9,-9e9]);
    for(let i=0;i<P.length;i+=3){const q=J[i/3*4],b=B[q],u=this.bones[q].userData,v=[P[i]-u.x,P[i+1]-u.y,P[i+2]-u.z];for(let k=0;k<3;k++){b[k]=Math.min(b[k],v[k]);b[k+3]=Math.max(b[k+3],v[k])}}
  }
  // (the lowest of some joints' pieces as they are now)
  low(list){
    this.hip.updateMatrixWorld(true);let y=9e9;for(const j of list){const b=this.boxes[j.userData.i],e=j.matrixWorld.elements;if(b[0]<=b[3])y=Math.min(y,e[13]+[0,1,2].reduce((a,k)=>a+Math.min(b[k]*e[k*4+1],b[k+3]*e[k*4+1]),0))}return y
  }
  // (a joint turned as little as it takes for what hangs from it to be out of the ground)
  lift(j,list){
    const x=j.rotation.x;let y=this.low(list),to=x;for(let n=1;n<26&&y<-1;n++)for(const d of [n*.07,-n*.07]){j.rotation.x=x+d;const v=this.low(list);if(v>y){y=v;to=x+d}if(v>-1)break}j.rotation.x=to
  }
  // (and a chain of them, from its root out)
  settle(...chain){chain.forEach((j,i)=>this.lift(j,chain.slice(i)))}
  tone(t){return rigTone(this.coat,t)}
  predatorEye(s,[y,z,x],scale,iris){
    const p=(u,v,h=0)=>[s*(x+scale*(h-.33*u-.66*v)),y+v*scale,z+u*scale];
    const socket=[p(-1,.42),p(-.18,.54),p(.87,-.2),p(-.34,-.53)];
    const slit=[p(-.68,.29,.045),p(-.16,.36,.045),p(.52,-.12,.045),p(-.23,-.31,.045)];
    this.skin(this.head,'#291822','#291822',socket);
    this.skin(this.head,iris,iris,slit)
  }
  // (a colour of its own, or a tone of its coat; a piece's three)
  ink(v){return typeof v==='number'?this.tone(v):v}
  inks(a,b){a=a??b;return Array.isArray(a)?a.map(v=>this.ink(v)):this.ink(a)}
  get stanceKey(){return 'beast '+this.L.beast}
  get clips(){return BEAST_CLIPS}
  // (struck or thrown back, t of it, the way the blow went (BEAST_HURT): out fast and back slower, shaken from side to side as it comes back, each kind taking it its own way (hurt))
  thrown(what,how,t){const H=BEAST_HURT,Q=H[what],[x,z]=H.ways[how]||H.ways.front,u=t<Q.peak?t/Q.peak:(1-t)/(1-Q.peak),[w,f]=H.shake;this.hurt(Q.k*(t<Q.peak?u*(2-u):u*u*(3-2*u)),x+(t>Q.peak?w*Math.sin((t-Q.peak)*f):0),z)}
  // (its places: its rider's seat or its middle, its head's top, how it pitches and rolls)
  marks(S,k){for(const b of [this.seat||this.hip,this.head||this.hip]){const e=b.matrixWorld.elements;S[k++]=e[12];S[k++]=e[13];S[k++]=e[14]}S[k++]=this.hip.rotation.x;S[k++]=this.hip.rotation.z;S[k]=this.hip.position.y-this.hip.userData.y}
}
// (from 0 to 1 between a and b of t, eased)
const beastEase=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};

const MOUNT_CLIPS={...BEAST_CLIPS,brake:[11,0]};
const HUNT_CLIPS={...BEAST_CLIPS,recover:[8,0]};
const PACK_CLIPS={...HUNT_CLIPS,brake:MOUNT_CLIPS.brake};
const WING_CLIPS={...MOUNT_CLIPS,launch:[9,0],flare:[9,0]};
class BeastRig3D extends BeastBody{
  get clips(){
    const K=this.K;
    if(K.ruff||K.muzzle)return K.seat?PACK_CLIPS:HUNT_CLIPS;
    return K.wing?WING_CLIPS:K.seat?MOUNT_CLIPS:BEAST_CLIPS
  }
  build(K,L){
    this.motion=MOUNT_GAITS[L.beast];
    this.feet=[0,1,2,3].map(()=>({y:0,z:0,toe:0,out:0}));
    this.armouredNeck=K.horseTack&&L.barded&&L.bard?.kind!=='cloth'&&this.detail>0;
    this.skeleton(K);this.flesh(K);
    if(L.barded)this.bard(K,L.bard||BARD_DEFAULT);else if(L.saddled)this.saddle(K);
    if(L.chanfron)this.chanfron(K,L.chanfron);
    if(L.saddle)this.ridingSeat(K,L.saddle);
    if(L.bags)this.panniers(K,L.bags);
    this.tile=UnitAtlas.linen;
    if(L.band)this.collar(K)
  }
  // (its trunk the first joint, every other one from it; its legs in BEAST_GAIT's order)
  skeleton(K){
    const [ry,rz]=K.root,at=(p,a,x=0)=>this.joint(p,x,a[0],a[1]),r=this.hip=at(null,[ry,rz]);
    this.legs=[];
    for(const P of [K.fore,K.hind])for(const s of [-1,1]){const up=at(r,P.up,s*P.x),mid=at(up,P.mid,s*P.x),low=at(mid,P.low,s*P.x);this.legs.push({s,P,up,mid,low,...BeastRig3D.bones(P)})}
    this.neck=at(r,K.neck.at);this.throat=K.neck.throat?at(this.neck,K.neck.rows[K.neck.throat]):null;this.head=at(this.throat||this.neck,K.head.at);this.jaw=at(this.head,K.jaw?.at||K.head.at);
    this.tail=at(r,K.tail.at);this.tip=at(this.tail,K.tail.rows[K.tail.cut||1]);this.seat=at(r,K.seat||[ry,rz]);
    if(K.flick||K.ruff||this.motion&&K.ears)this.ears=[-1,1].map(s=>at(this.head,K.ears,s*K.ears[2]));
    if(K.wing){const W=K.wing,[y,z,x]=W.at;this.wings=[-1,1].map(s=>{const arm=this.joint(r,s*x,y,z),hand=this.joint(arm,s*(x+W.arm),y,z+W.arm*.1);arm.rotation.order=hand.rotation.order='ZYX';return{s,arm,hand}})}
  }
  // (a leg's two bones: how long, how each stands in its body at rest (rad from straight down, + forward), the way its middle joint bends)
  static bones(P){const v=(a,b)=>[Math.hypot(b[0]-a[0],b[1]-a[1]),Math.atan2(b[1]-a[1],a[0]-b[0])],[l1,a1]=v(P.up,P.mid),[l2,a2]=v(P.mid,P.low);return{l1,a1,l2,a2,knee:Math.sign(a1-Math.atan2(P.low[1]-P.up[1],P.up[0]-P.low[0]))||1}}
  flesh(K){
    // A warhorse wears a solid neck defence. Keep its belly and rump beneath the cloth.
    const covered=this.armouredNeck;
    const trunk=covered?K.trunk.filter((r,i)=>i!==2&&i!==4):K.trunk;
    this.tile=this.L.beast==='griffin'?UnitAtlas.fur:this.coatTile;
    this.tube(this.hip,this.inks(K.hide,[.7,1.1,1.9]),trunk,0,covered?[8,6,4]:K.ruff?[8,6,6]:[8,8,6]);
    this.tile=this.coatTile;
    if(!covered)this.tube(this.neck,this.inks(K.neck.ink,[1,1.1,1.5]),this.throat?K.neck.rows.map((r,i)=>i<K.neck.throat?r:[...r,0,this.throat]):K.neck.rows);
    const H=K.head,n=H.nose,c=this.inks(H.ink,[.8,1.2,1.8]);this.tube(this.head,c,n?H.rows.slice(0,n+1):H.rows);
    this.tile=0;
    if(n)this.tube(this.head,K.noseC||H.noseC,H.rows.slice(n),0,[6,6,4]);
    this.tile=this.coatTile;
    if(K.jaw)this.tube(this.jaw,this.inks(K.jaw.ink,H.noseC||1.8),K.jaw.rows,0,[6,4,4]);
    for(const l of this.legs){
      const {P,s}=l,x=s*P.x;
      this.tube(l.up,this.ink(K.legC??1.25),P.upper,x,[6,4,4]);this.tube(l.mid,this.ink(P.ink??K.shinC??1.7),P.lower,x,[6,4,4]);this.foot(l,P,x)
    }
    this.crown(K);this.brush(K);this.grown(K);if(K.wing)this.plume(K.wing)
  }
  // (what it stands on: a hoof; a paw, its claws; a talon's toes, three before and one behind)
  foot(l,P,x){
    const [y,z]=P.low,b=l.low,[,,w,d]=P.lower.at(-1),K=this.K,bone='#d8d0bc';
    if(P.end==='pad'){
      this.form(b,K.hoofC,[[0,1.83,2.52,x,z+.42],[.48,1.89,2.57,x,z+.42],[y+.1,w,d,x,z]],.34);
      return
    }
    if(P.end==='hoof'){const k=w/1.1;this.form(b,K.hoofC||HORSE_ART.hoof,[[0,1.54*k,1.93*k,x,z+.33*k],[y+.1,1.14*k,1.34*k,x,z+.02]],.42);return}
    if(P.end==='paw'){
      const bear=K.muzzle==='bear',wide=w*(bear?1.23:1.34),reach=d*(bear?1.49:1.68);
      const sole=[0,wide,reach,x,z+reach*.2],ankle=[y+.12,w,d,x,z];
      const compact=this.detail===2||this.detail===1&&(this.L.saddled||K.muzzle==='tiger');
      const rows=compact?[sole,ankle]:[sole,[y*.48,wide*1.03,reach*.97,x,z+reach*.22],ankle];
      this.form(b,this.ink(K.pawC??2),rows,.42);
      if(P.claws)this.fine(()=>{for(const i of [-1,0,1])this.rope(b,bone,[[y*.43,z+reach*.61,x+i*w*.38],[.04,z+reach*(i?.75:.8),x+i*w*.42]],.35,.1)});return
    }
    const c=this.ink(P.ink??K.shinC??1.7),r=w*.95;
    for(const [a,q] of this.detail>1?[[0,1.5]]:[[-.58,1.47],[0,1.82],[.58,1.47],[Math.PI,.98]]){
      const toe=(t,h)=>[h,z+Math.cos(a)*r*t,x+Math.sin(a)*r*t];
      this.rope(b,c,[toe(0,y*.77),toe(q*.53,y*.41),toe(q,this.detail>1?.1:y*.27)],r*1.08,r*.57,3);
      this.near(()=>this.rope(b,bone,[toe(q-.16,y*.28),toe(q+.51,.04)],r*.63,.05,3))
    }
  }
  // (what stands on its head: its ears, its eyes; its mane down its neck)
  crown(K){
    const T=t=>this.tone(t),D=pal(K.maneC||'dark');
    if(K.muzzle){
      const [y,z,x,h,w]=K.ears,c=K.earC||T(1.85);
      for(const a of [-x,x]){
        this.form(this.head,c,[[y-.34,w*.72,w*.62,a,z],[y+h*.38,w,w*.72,a*1.03,z-.06],[y+h,w*.41,w*.35,a*1.05,z-.14]],.5)
      }
    }else if(K.ears){const [y,z,x,h,w=.75]=K.ears,c=K.earC?this.ink(K.earC):T(1.3);for(const s of [-1,1])this.form(this.ears?.[s<0?0:1]||this.head,c,K.earLong?[[y-.4,w*.6,.5,s*x,z],[y+h*.4,w,.55,s*(x+.15),z-h*.4*(K.earBack||0)*.8],[y+h*.8,w*.9,.5,s*(x+.3),z-h*.8*(K.earBack||0)*.8],[y+h,w*.35,.3,s*(x+.35),z-h*(K.earBack||0)*.8]]:[[y-.4,w,w*.8,s*x,z],[y+h*.4,w*.93,w*.67,s*(x+.1),z-.1],[y+h,.12,.12,s*(x+.05),z+.1-h*(K.earBack||0)*.8]],0)}
    if(K.beard){const [y,z,,d]=K.head.rows[2];this.near(()=>this.rope(this.head,T(1.8),[[y-d*.4,z,0],[y-d*.4-K.beard,z-.3,0]],.8,.15))}
    this.tile=0;
    if(K.eye)this.near(()=>{
      const [y,z,x]=K.eye,e=Math.max(1,x/1.7);
      for(const s of [-1,1]){
        if(K.brow)this.predatorEye(s,K.eye,K.brow,K.eyeC);
        else this.box(this.head,K.eyeC||'#1a1a20',s*x,y,z,.3*e,.55*e,.6*e)
      }
    });
    this.tile=this.coatTile;
    if(K.blaze&&!this.armouredNeck&&!this.L.chanfron){
      const at=(n,s)=>{const [y,z,,d]=K.head.rows[n];return [s*(.39-.08*n),y+d*.36+.06,z+d*.36+.06]};
      for(let i=1;i<4;i++)this.skin(this.head,K.blaze,K.blaze,[at(i-1,-1),at(i-1,1),at(i,1),at(i,-1)])
    }
    if(K.mane&&!this.armouredNeck){
      const N=K.neck.rows,back=N.map(([y,z,w,d],i)=>{const a=N[Math.max(0,i-1)],b=N[Math.min(N.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[y+(b[1]-a[1])/l*d/2,z-(b[0]-a[0])/l*d/2]});
      const depth=K.maneDepth||.75;
      this.slab(this.neck,rigTone(D,1.6),[...back.map(([y,z])=>[y+depth-.2,z-depth]),[K.ears[0]+.5,K.ears[1]-.2],[K.ears[0]-.6,K.ears[1]],...back.slice().reverse().map(([y,z])=>[y-1.2,z+1])],-.55,.55,0,0,true);
      this.slab(this.head,rigTone(D,1.4),[[K.ears[0]+.4,K.ears[1]-.3],[K.ears[0]+.1,K.ears[1]+1],[K.ears[0]-1.6,K.ears[1]+2.3],[K.ears[0]-1.2,K.ears[1]+.6]],-.5,.5,0,0,true)
    }
  }
  // (its horns, tusks and spines; its fangs, down from its upper jaw; its stripes; its bristles)
  grown(K){
    this.tile=0;
    for(const h of K.horns||[]){const f=()=>{for(const s of h.one?[1]:[-1,1])this.rope(h.on?this[h.on]:this.head,this.ink(h.c),h.pts.map(([y,z,x])=>[y,z,s*x]),h.w[0],h.w[1])};h.near?this.near(f):f()}
    if(K.fangs&&(!this.detail||this.detail===1&&(K.ruff||K.muzzle))){
      for(const [y,z,x,l] of K.fangs)for(const s of [-1,1])
        this.rope(this.head,'#efe8d8',[[y,z,s*x],[y-l,z-.1,s*x]],l*(this.detail?.55:.4),.08,this.detail?3:4)
    }
    this.tile=this.coatTile;
    if(K.ruff)this.wolfRuff(K);
    if(K.muzzle)this.muzzle(K);
    const R=K.trunk;
    // (a camel's hump; a pied cow's patches: over its rump, its shoulder and its brow)
    if(K.hump){const [y,z,l,h]=K.hump,w=beastTrunk(K,z)[2];this.form(this.hip,this.tone(1),[[y-1.4,w*.84,l*1.1,0,z],[y+h*.45,w*.6,l*.72,0,z],[y+h*.85,w*.34,l*.42,0,z],[y+h,w*.1,l*.14,0,z]],.4)}
    // (at: a place on its side s, u across and v up of its girth there, f along it; pale: a stripe low along its side, a deer's)
    const z0=R[1][1],l=R.at(-2)[1]-z0,at=(s,u,v,f)=>{const [y,,w,d]=beastTrunk(K,z0+l*f);return[s*(w/2*u+.12),y+d/2*v+(v>.9?.12:0),z0+l*f]},face=(s,c,a,b,d)=>s<0?this.tri(this.hip,c,a,b,d):this.tri(this.hip,c,a,d,b);
    if(K.pale)for(const s of [-1,1])R.slice(1,-2).forEach((r,i)=>{const q=f=>(f-z0)/l,f=q(r[1]),g=q(R[i+2][1]),p=[at(s,1,-.46,f),at(s,1,i?-.08:-.4,f),at(s,1,-.08,g),at(s,1,-.46,g)];face(s,K.pale,p[1],p[0],p[3]);face(s,K.pale,p[1],p[3],p[2])});
    if(K.pied&&!this.L.v){
      for(const [s,f,g,low] of [[-1,-.05,.3,-.5],[-1,.5,.78,.1],[1,.16,.42,.05],[1,.62,1.02,-.45]]){const T=[at(s,.42,1,f+.04),at(s,.42,1,g-.03)],M=[at(s,1,.4,f),at(s,1,.4,g)],B=[at(s,1,low,f+.05),at(s,1,low,g-.06)];for(const [a,b,c] of [[T[0],M[0],M[1]],[T[0],M[1],T[1]],[M[0],B[0],B[1]],[M[0],B[1],M[1]]])face(s,K.pied,a,b,c)}
      const r=K.head.rows[0],q=K.head.rows[1];this.tube(this.head,K.pied,[[r[0]+.2,r[1],r[2]*1.1,r[3]*1.1],[q[0]+.15,q[1]+.1,q[2]*1.05,q[3]*1.02]],0,[6,6,4])
    }
    if(K.stripes)this.tigerStripes(K);
    if(K.crest)this.boar(K)
  }
  wolfRuff(K){
    const k=K.head.at[0]/BEASTS3D.wolf.head.at[0],alpha=K.ruff==='alpha',warg=K.ruff==='warg';
    const fur=this.tone(warg?1.87:alpha?.26:.66),dark=this.tone(2.55);
    for(const s of [-1,1]){
      const tuft=(joint,c,w,...pts)=>this.rope(joint,c,pts.map(([y,z,x])=>[y*k,z*k,s*x*k]),w*k,.08,3);
      tuft(this.head,fur,2.98,[11.44,10.2,1.19],[10.4,8.09,warg?3.06:2.53]);
      if(alpha||warg)tuft(this.neck,alpha?fur:dark,4.21,[10.16,7.28,1.28],[10.74,4.1,3.28]);
      this.near(()=>{
        tuft(this.neck,fur,2.9,[9.69,7.34,1.32],[7.28,6.01,2.62]);
        tuft(this.head,dark,1.24,[12.54,10.28,1.11],[12.07,11.84,1.76])
      })
    }
    if(alpha||warg){
      this.rope(this.neck,alpha?fur:dark,[[11.15*k,7.16*k,0],[(warg?13.78:13.24)*k,4.3*k,0]],5.45*k,.08,3)
    }
  }
  muzzle(K){
    const cat=K.muzzle==='tiger',c=cat?'#fff0d5':PX.mix(this.tone(.42),'#dfb783',.6);
    const rows=cat?[[9.26,11.24,4.06,2.48],[8.89,13.05,2.6,1.46]]
      :[[7.46,12.38,4.56,3.7],[7.39,14.16,3.91,3.36],[7.37,15.18,2.96,2.38]];
    this.tube(this.head,c,rows,0,[6,6,4]);
    if(cat)this.near(()=>{
      for(const s of [-1,1])this.rope(this.head,c,[[9.55,10.66,1.58*s],[8.94,8.33,2.86*s]],2.46,.06,3)
    })
  }
  tigerStripes(K){
    const {at,c}=K.stripes,far=this.detail>1;
    at.forEach((z,i)=>{
      if(far&&i%2)return;
      const [y,,w,d]=beastTrunk(K,z),r=w/2+.09,h=d/2+.1;
      const g=far?.59:i%2?.29:.46,lean=(i%3-1)*.72;
      for(const s of [-1,1]){
        const u=[s*r*(far?.5:.42),y+h,z+lean*.4-g],v=[u[0],y+h,z+lean*.4+g];
        const p=[s*r,y+h*(far?.1:.45),z+lean-g*.64],q=[p[0],p[1],z+lean+g*.64],tip=[s*r,y-h*(i%2?.04:.46),z+lean-.36];
        if(s>0)this.inlay(s,c,[[-u[0],u[1],u[2]],[-v[0],v[1],v[2]],v,u]);
        this.inlay(s,c,[u,v,q,p]);
        this.inlay(s,c,[p,q,tip])
      }
    });
    this.near(()=>{for(const s of [-1,1]){
      this.rope(this.head,c,[[11.9,9.63,1.41*s],[10.66,9.67,2.76*s],[9.92,10.6,2.25*s]],.77,.07,3);
      this.rope(this.head,c,[[12.64,9.11,.55*s],[11.31,11.48,.76*s]],.92,.08,3)
    }})
  }
  boar(K){
    const {c,h}=K.crest;
    this.near(()=>{for(const s of [-1,1]){
      const p=(x,y)=>[s*x,y,10.13-(y-3.8)*.21];
      this.skin(this.head,c,c,[p(.22,3.86),p(.43,4.24),p(.68,3.88),p(.46,3.48)])
    }});
    const ridge=K.trunk.slice(1).map(([y,z,w,d],i)=>{
      const rise=h*[.15,.6,.94,.92,.28][i];
      return [y+d/2+rise*.16,z-.7,w*.51,2.24*rise]
    });
    this.tube(this.hip,[c,this.tone(2.26),this.tone(1.87)],ridge,0,[6,4,4])
  }
  // (its wings, spread flat to its sides as they are built: two bones, and behind them feathers, or a skin between its fingers)
  plume(W){
    this.tile=W.feathers?UnitAtlas.feathers:UnitAtlas.membrane;
    const [y,z,x]=W.at,a=W.arm,h=W.hand,d=W.deep,v=(this.L.v||0)%3,F=W.feathers,bone=F?PX.mix(F[v],'#1a1418',.25):this.tone(1.2),far=this.detail>1;
    for(const {s,arm,hand} of this.wings){
      const p=(u,w,q=0)=>[s*(x+u),y+q,z+w],at=(u,w,q=0)=>[y+q,z+w,s*(x+u)],w0=a*.1,R=[0,0],E=[a,w0],T=[a+h,w0-h*.24,h*.09],A=[a*.92,-d*.95,0];
      const skin=(j,c,c2,P)=>this.skin(j,s>0?c2:c,s>0?c:c2,P.map(q=>p(...q)));
      if(F){
        const top=F[v],lo=PX.mix(top,'#1a1418',.3),hi=PX.mix(top,'#e8d8b8',.25);
        skin([arm,arm,arm,hand],hi,lo,[E,R,[0,-d*.55],[a*.95,-d*.5]]);
        // (the long feathers: along the forearm, then fanned from the wrist)
        const n=far?2:3,m=far?3:6;
        for(let i=0;i<n;i++){const u=a*(i+.5)/n,q=a/n*.62;skin(arm,i&1?top:lo,lo,[[u-q,-d*.4],[u+q,-d*.4],[u+q*.8,-d*(.86+.05*i/n)],[u,-d*(1+.04*i/n)],[u-q*.8,-d*.86]])}
        for(let i=0;i<m;i++){
          const t=i/(m-1),g=.21+1.21*t,l=h*(1.09+.09*Math.sin(t*5)-.32*t);
          const c=Math.cos(g),e=-Math.sin(g),q=h*(far?.24:.143);
          const vane=(r,b)=>[a+c*l*r-e*q*b,w0+e*l*r+c*q*b,h*r*(.09-.17*t-.05*b)];
          skin(hand,i&1?lo:top,i&1?top:lo,[E,vane(.46,1),vane(.88,.61),vane(1,-.12),vane(.83,-.62),vane(.44,-1)])
        }
      }else{
        const c=W.skin[v],under=PX.mix(c,'#d4b07a',.12),B=[a+h*.36,-d*1.16,-d*.08],C=[a+h*.76,-d*.89,d*.025];
        skin([arm,arm,arm,arm,hand],c,under,[E,R,[0,-d*.62],[a*.45,-d*.62],A]);
        const spar=PX.mix(c,'#211824',.35),shade=PX.mix(under,bone,.34);
        for(const [u,v] of [[A,B],[B,C],[C,T]]){
          const fold=[.38*(u[0]+v[0])+.24*a,.38*(u[1]+v[1])+.24*w0,(u[2]+v[2])*.38-.12*d];
          skin(hand,c,under,[E,u,fold]);
          skin(hand,spar,shade,[E,fold,v])
        }
        this.near(()=>{for(const q of [A,B,C])this.rope(hand,bone,[at(...E),at(...q)],a*.055,a*.02);this.rope(arm,'#e4dcc4',[at(a,w0),at(a+.1*a,w0+a*.16)],a*.07,.1)})
      }
      this.rope(arm,bone,[at(0,0),at(a*.5,-a*.02),at(a,w0)],a*(F?.17:.13),a*(F?.13:.09));this.rope(hand,bone,[at(a,w0),at(a+h*.5,w0-h*.035,.08*h),at(...T)],a*(F?.12:.09),a*.03)
    }
  }
  // (one of yours: a band of the side's colour round its neck)
  collar(K){const [a,b]=K.neck.rows,m=(t,g)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+g,a[3]+(b[3]-a[3])*t+g],t=pal(this.L.band),h=Math.hypot(b[0]-a[0],b[1]-a[1]),q=Math.min(.24,.7/h);this.tube(this.neck,[t[0],t[1],t[2]],[m(.72-q,.5),m(.72+q,.5)])}
  // (its tail, its end on a joint of its own)
  brush(K){const R=K.tail.rows,c=K.tail.cut||1,C=K.tail.coat||K.mane?pal(K.tail.coat||'dark'):this.coat,t=K.tail.ink?this.inks(K.tail.ink):[rigTone(C,1.1),rigTone(C,1.5),rigTone(C,2)];this.tube(this.tail,t,R.slice(0,c+1),0,[6,6,4]);this.tube(this.tip,K.tail.tipC||t,R.slice(c),0,[6,6,4])}
  /* what a mount wears under its rider: a saddle on a cloth of the side's colour, a girth, a breast strap, a bridle and its reins */
  saddle(K){
    this.tile=UnitAtlas.linen;
    const [y,z]=K.seat,W=K.trunk.reduce((a,r)=>Math.max(a,r[2]),0),Tm=pal(this.L.team),L=PPAL.leather,b=this.hip,top=y-1.1;
    this.drape(b,[[z-2.9,top-.1,top-4.6,W+.3],[z+3,top-.05,top-4.6,W+.3]],rigTone(Tm,.9),rigTone(Tm,1.3),rigTone(Tm,2.2),null,.8);
    this.tile=UnitAtlas.hide;
    this.form(b,L[1],[[top-.25,3,4.4,0,z],[top+.35,2.6,4,0,z]],.3);
    if(!this.L.saddle){this.box(b,L[0],0,top+.7,z-2,2.5,1.1,.6);this.near(()=>this.box(b,L[0],0,top+.7,z+1.9,1.2,1,.6))}
    this.near(()=>{
      const end=z+2.13,low=top-beastTrunk(K,z)[3]-.47;
      this.drape(b,[[end-.54,top,low,W+.54],[end,top,low,W+.54]],L[2],L[2],L[2],null,1,false)
    });
    if(K.horseTack)this.bridle(K)
  }
  // Profile the open face guard along the animal's brow and nose. Keep the beak and jaw free.
  chanfron(K,S){
    this.tile=UnitAtlas.steel;
    const H=K.head.rows,b=this.head,M=bardRamp(S.metal||'#c4cad3'),trim=S.trim||M[0],T=pal(this.L.team);
    const end=K===BEASTS3D.griffin?2:Math.min(3,H.length-1),rows=[];
    for(let i=0;i<=end;i++){
      const [y,z,w,d]=H[i],a=H[Math.max(0,i-1)],q=H[Math.min(H.length-1,i+1)];
      const dy=q[0]-a[0],dz=q[1]-a[1],f=(d*.5+.21)/Math.hypot(dy,dz);
      rows.push([y+dz*f,z-dy*f,w*(i===end?.61:.91),.39])
    }
    this.tube(b,[M[0],M[1],M[2]],rows,0,[6,6,4]);
    const [y,z,w]=rows[1];
    this.near(()=>{
      const [ey,ez,ex]=K.eye;
      for(const s of [-1,1]){
        const x=s*(ex+.15);
        this.skin(b,M[1],M[2],[[s*w*.44,y,z],[x,ey+.41,ez+.2],[x,ey+.21,ez-.59],[x*.8,ey-.85,ez-1.13],[s*w*.44,y-.3,z-1.17]]);
        this.box(b,trim,x,ey+.49,ez-.08,.35,.22,1.05)
      }
      for(let i=1;i<rows.length;i++){
        const [a,q]=rows[i-1],[h,f]=rows[i];
        this.skin(b,trim,trim,[[-.13,a+.23,q+.17],[.13,a+.23,q+.17],[.13,h+.23,f+.17],[-.13,h+.23,f+.17]])
      }
    });
    if(this.L.chanfron)this.form(b,trim,[[y-.18,.85,.82,0,z],[y+.34,.74,.76,0,z+.16],[y+.61,.16,.21,0,z+.19]],0);
    if(!S.crest)return;
    const [a,q]=rows[0],cy=(a+y)/2,cz=(q+z)/2;
    if(S.crest==='plume')this.form(b,T[0],[[cy-.28,.55,.8,0,cz],[cy+1.52,.95,1.47,0,cz-.3],[cy+2.13,.38,1.1,0,cz-1.43]],0);
    else if(S.crest==='horns'&&!K.horns)for(const s of [-1,1])this.form(b,trim,[[cy-.36,.65,.67,s*.53,cz],[cy+.83,.5,.55,s*1.28,cz-.4],[cy+1.98,.08,.08,s*1.2,cz+.11]],0);
    else this.form(b,trim,[[cy-.29,.78,.94,0,cz],[cy+1.56,.09,.09,0,cz+.47]],0)
  }
  // A raised cantle, pommel and stirrup leathers around the original seat.
  ridingSeat(K,col){
    this.tile=UnitAtlas.hide;
    const [y,z]=K.seat,b=this.hip,L=PPAL.leather,A=pal(col),x=beastTrunk(K,z)[2]/2+(this.L.barded?.85:.46);
    for(const s of [-1,1]){
      const end=z+s*1.96,w=s<0?3.3:2.37;
      this.form(b,L[1],[[y-.95,w,.89,0,end],[y+.41,w*.9,.62,0,end+s*.34]],.33);
      this.form(b,A[1],[[y+.32,w*.94,.7,0,end+s*.34],[y+.69,w*.85,.55,0,end+s*.38]],0);
      if(this.detail>1)continue;
      const p=(v,h,d)=>[v*s,y+h,z+d];
      this.skin(b,L[2],L[1],[p(1.14,-.31,.34),p(1.14,-.31,.97),p(x,-2,1.27),p(x,-2,.67)]);
      this.skin(b,L[2],L[1],[p(x,-2,.67),p(x,-2,1.27),p(x+.16,-5.29,1.54),p(x+.16,-5.29,1.04)]);
      this.rope(b,A[0],[[-5.22,1.25],[-5.78,.61],[-6.38,.62],[-6.38,1.97],[-5.78,1.98],[-5.22,1.25]].map(([h,d])=>[y+h,z+d,s*(x+.16)]),.32,.32,3)
    }
  }
  panniers(K,col){
    this.tile=UnitAtlas.hide;
    const b=this.hip,z=K.packAt??K.seat[1]-3.68,[y,,w,d]=beastTrunk(K,z),a=w*.5+(this.L.barded?1.02:.6),L=PPAL.leather,A=pal(col);
    const top=y+d*.42;
    for(const s of [-1,1]){
      const x=s*a;
      if(this.detail>1){
        this.box(b,L[2],x,top-1.54,z,1.8,3.45,3.28);
        this.box(b,A[1],x,top-.34,z,1.91,1.11,3.41);
        continue
      }
      this.form(b,L[2],[[top-3.37,1.36,2.68,x,z],[top-2.66,1.83,3.33,x,z],[top,1.56,3.27,x,z]],.27);
      this.form(b,L[1],[[top-1.28,1.93,3.51,x,z],[top+.16,1.84,3.52,x,z],[top+.47,1.42,2.9,x,z]],.32);
      this.box(b,A[1],x+s*.97,top-1.16,z,.2,.72,.75);
      for(const sign of [-1,1])this.box(b,L[0],x+s*.95,top-.83,z+sign*.99,.18,2.28,.28)
    }
    this.near(()=>{
      const h=y+d*.5+(this.L.barded?1.13:.76);
      this.form(b,A[1],[[h-.72,2*a,.99,0,z],[h,2*a+.3,1.63,0,z],[h+.68,2*a,.95,0,z]],.16);
      for(const s of [-1,1])this.box(b,L[2],s*a*.53,h,z,.35,1.49,1.68)
    })
  }
  reins(K){
    const [y,z,w]=K.head.rows[3],[up,at]=K.seat,L=PPAL.leather[2];
    for(const s of [-1,1]){
      const strap=(x,h,f)=>[[s*x,h+.15,f],[s*x,h-.15,f]],bit=strap(w/2+.26,y-.2,z-.2);
      const mid=strap(K.neck.rows[1][2]/2+.44,(y+up)/2-.31,(z+at+1.87)/2);
      const end=strap(1.16,up-.35,at+1.87);
      this.box(this.head,HORSE_TACK.steel,bit[0][0],y-.2,z-.2,.3,.6,.6);
      this.skin([this.head,this.head,this.neck,this.neck],L,L,[...bit,mid[1],mid[0]]);
      this.skin([this.neck,this.neck,this.hip,this.hip],L,L,[...mid,end[1],end[0]])
    }
  }
  bridle(K){
    this.tile=UnitAtlas.hide;
    const L=PPAL.leather,H=K.head.rows;
    this.near(()=>{
      const band=(r,g)=>this.tube(this.head,L[2],[[r[0]+.22,r[1]-.2,r[2]+g,r[3]+g],[r[0]-.22,r[1]+.2,r[2]+g,r[3]+g]]);
      const brow=H[1].map((v,i)=>v*.65+H[0][i]*.35);
      band(brow,.39);band(H[3],.35);
      this.reins(K);
      const c=K.trunk.at(-2);this.tube(this.hip,L[2],[[c[0]-1.4,c[1]-1.9,c[2]+1.2,.7],[c[0]-1,c[1]+1.6,c[2]+.35,.7],[c[0]-.6,c[1]+2.6,1.8,.7]]);this.box(this.hip,PPAL.gold[1],0,c[0]-.6,c[1]+2.75,.7,.7,.4)
    })
  }
  /* cloth or plate over its back: rows [forward, its top, its hem, across], each a ring open at its foot; C its colour on top, S down its side, F along its
     hem (band px deep), ends closed; edge: a trim along its top */
  drape(b,rows,C,S,F,edge=null,band=1,ends=true){
    let last=null;const n=rows.length;
    rows.forEach(([z,t,h,w],k)=>{
      const r=[[-w/2,h],[-w/2,h+band],[-w/2,t-(t-h)*.3],[-w*.31,t],[w*.31,t],[w/2,t-(t-h)*.3],[w/2,h+band],[w/2,h]].map(([x,y])=>[x,y,z]),cs=[F,S,S,C,S,S,F];
      if(last)for(let i=0;i<7;i++){this.tri(b,cs[i],last[i],r[i],r[i+1]);this.tri(b,cs[i],last[i],r[i+1],last[i+1])}
      if(ends&&(k===0||k===n-1)){
        // The hem splits each straight side, but the end needs only its six corners.
        const end=[r[0],r[2],r[3],r[4],r[5],r[7]];
        for(let i=2;i<end.length;i++)k?this.tri(b,S,end[0],end[i],end[i-1]):this.tri(b,S,end[0],end[i-1],end[i])
      }
      last=r
    });
    if(edge)this.near(()=>{const [z,t,h,w]=rows[n-1];this.drape(b,[[z-.5,t+.1,h-.05,w+.2],[z+.15,t+.1,h-.05,w+.2]],edge,edge,edge,null,1,false)})
  }
  /* its barding (people.js drawBarding): a caparison to below its belly; over it, but a cloth one, the crupper, the peytral, the
     crinet down its neck and the chanfron over its face, in leather, mail or plate; its crest and its ridge */
  bard(K,S){
    this.tile=UnitAtlas.linen;
    const M=bardRamp(S.metal||'#c4cad3'),Cl=S.cloth&&S.cloth!=='team'?bardRamp(S.cloth):pal(this.L.team),tr=S.trim||PPAL.gold[1],b=this.hip,R=K.trunk,m=R.length,hem=Math.min(...R.slice(1,-1).map(r=>r[0]-r[3]/2))-2.1,mail=S.kind==='mail',
      over=(r,g,h)=>[r[1],r[0]+r[3]/2+g,h,r[2]+.8+g*2],cap=R.slice(1,-1).map(r=>over(r,.2,hem));
    cap[0][0]-=.7;cap[cap.length-1][0]+=.9;
    for(let i=0;i<cap.length;i++){
      const edge=i===0||i===cap.length-1;
      cap[i][2]=Math.max(hem,K.seat[0]*.29)+(edge?1.94:i%2?.08:1.11);
      if(edge)cap[i][3]-=.72
    }
    this.drape(b,cap,rigTone(Cl,.9),rigTone(Cl,1.2),tr,S.kind==='cloth'?tr:null,.59);
    this.near(()=>this.device(cap,tr,Cl));
    // (its trim along the hem, a stud to each dag of it)
    this.fine(()=>{for(const r of cap)for(const s of [-1,1])this.box(b,tr,s*r[3]/2,r[2]+.5,r[0]*.94,.3,.9,.8)});
    this.tile=UnitAtlas.hide;
    const L=PPAL.leather,[y,z]=K.seat;this.form(b,L[1],[[y-1.2,3.2,4.4,0,z],[y-.5,2.7,4,0,z]],.3);if(!this.L.saddle)this.box(b,S.kind==='cloth'?L[0]:tr,0,y-.1,z-2.1,2.6,1.3,.5);
    if(S.kind==='cloth')return;
    this.tile=mail?UnitAtlas.mail:UnitAtlas.steel;
    const top=mail?PX.mix(M[1],M[2],.35):M[0],side=mail?PX.mix(M[1],M[2],.6):M[1],foot=mail?M[2]:tr;
    const g=R[0],c=R[1],d=R[2],e=R[m-3],f=R[m-2],h=R[m-1];
    const rump=[[g[1]-.4,c[0]+c[3]/2-.4,c[0]-1.4,g[2]+2],[c[1],c[0]+c[3]/2+.5,c[0]-1.7,c[2]+1.4],[d[1]+1.6,d[0]+d[3]/2+.45,d[0]-1.2,d[2]+1.4]],
      chest=[[e[1]+.2,e[0]+e[3]/2+.4,e[0]-1.9,e[2]+1.4],[f[1],f[0]+f[3]/2+.4,f[0]-2.4,f[2]+1.6],[h[1]+.7,h[0]+h[3]/2-.3,h[0]-2.2,h[2]+1.3]];
    for(const piece of [rump,chest])this.drape(b,piece,top,side,foot,null,.55);
    this.near(()=>this.panels(rump,chest,S,M,tr));
    // (the crinet's lames, one over the next)
    const N=K.neck.rows;
    if(this.armouredNeck){
      this.tube(this.neck,[top,side,M[2]],N.map(([y,z,w,d])=>[y,z,w+.68,d+.6]));
      this.near(()=>{
        this.reins(K);
        for(const i of [1,2]){
          const [y,z,w,d]=N[i];
          this.tube(this.neck,[tr,M[2],M[2]],[[y-.16,z-.09,w+.94,d+.81],[y+.16,z+.09,w+.9,d+.78]],0,[6,6,4])
        }
      })
    }else{
      const rows=N.map(([y,z,w,d],i)=>[y,z,w+.64,d+.58,0,this.throat&&i>=K.neck.throat?this.throat:this.neck]);
      this.tube(this.neck,[top,side,M[2]],rows)
    }
    if(!this.L.chanfron)this.chanfron(K,S);
    if(S.ridge&&this.detail<2)for(let i=0;i<N.length-1;i++){const a=N[i],q=N[i+1],l=Math.hypot(q[0]-a[0],q[1]-a[1]),uy=(q[1]-a[1])/l,uz=-(q[0]-a[0])/l,py=(a[0]+q[0])/2+uy*(a[3]+q[3])/4,pz=(a[1]+q[1])/2+uz*(a[3]+q[3])/4;this.tube(this.throat&&i>=K.neck.throat?this.throat:this.neck,tr,[[py,pz,.6,1.2],[py+uy*1.7,pz+uz*1.7,.1,.1]])}
  }

  // Clockwise on the right flank. The solid cloth or plate hides the reverse.
  inlay(s,c,points){
    for(let i=2;i<points.length;i++){
      const a=points[i-1],b=points[i];
      this.tri(this.hip,c,points[0],s>0?a:b,s>0?b:a)
    }
  }
  // A small lozenge on each rear quarter of the caparison, below the crupper.
  device(cap,trim,cloth){
    const a=cap[0],q=cap[1];
    for(const s of [-1,1]){
      const p=(t,h,g)=>[s*((a[3]+(q[3]-a[3])*t)/2+g),a[2]+(q[2]-a[2])*t+h,a[0]+(q[0]-a[0])*t];
      const lozenge=(w,h,c,g)=>this.inlay(s,c,[p(.65,2.15+h,g),p(.65+w,2.15,g),p(.65,2.15-h,g),p(.65-w,2.15,g)]);
      lozenge(.31,1.21,trim,.09);lozenge(.15,.64,cloth[2],.17)
    }
  }
  // Work in fractions of each plate so the trim follows the taper of the flank.
  panels(rump,chest,S,M,trim){
    for(const s of [-1,1])for(const [a,q] of [[rump[1],rump[2]],[chest[0],chest[1]]]){
      const point=(t,v)=>{
        const z=a[0]+t*(q[0]-a[0]),y=a[1]+t*(q[1]-a[1]),low=a[2]+t*(q[2]-a[2]);
        return [s*((a[3]+t*(q[3]-a[3]))*.5+.09),low+(y-low)*v,z]
      };
      const patch=(c,...v)=>this.inlay(s,c,v.map(p=>point(...p)));
      if(S.scales){
        for(let j=0;j<2;j++)for(let i=0;i<4;i++){
          const u=i*.25,v=.66-j*.23;
          patch((i+j)%2?M[0]:M[2],[u,v],[u+.25,v],[u+.125,v-.22])
        }
      }else if(S.kind==='mail'){
        for(const v of [.23,.4,.57])patch(M[0],[0,v+.05],[1,v+.05],[1,v],[0,v])
      }else{
        for(const t of [.26,.58])patch(M[2],[t,.67],[t+.07,.67],[t+.2,.12],[t+.13,.12]);
        if(S.kind==='plate')patch(trim,[.15,.52],[.24,.39],[.15,.24],[.06,.39])
      }
    }
  }
  // (its wings gone limp, v of it: a and b how far each is raised; f, folded so far)
  sprawl(v,a,b,f=.5){const W=this.K.wing;if(W){const m=(A,B)=>A.map((q,i)=>q+(B[i]-q)*v),R=[...W.rest,0].slice(0,4);this.fold(m(R,[a,.55+f*.3,f,0]),m(R,[b,.45+f*.3,f*.9,0]))}}
  // A leg bent to its foot: the trunk's place and pitch known, foot where it treads (y up from where it stands at rest, z forward of it).
  tread(i,f){
    const l=this.legs[i],h=this.hip,p=h.rotation.x,c=Math.cos(p),s=Math.sin(p),u=l.up.userData,r=h.userData,dy=u.y-r.y,dz=u.z-r.z,ay=h.position.y+dy*c-dz*s,az=h.position.z+dy*s+dz*c,
      ty=l.P.low[0]+f.y-ay,tz=l.P.low[1]+f.z-az,d=Math.max(Math.abs(l.l1-l.l2)+.05,Math.min(l.l1+l.l2-.02,Math.hypot(ty,tz))),a=Math.atan2(tz,-ty),
      b1=a+l.knee*Math.acos(Math.max(-1,Math.min(1,(l.l1*l.l1+d*d-l.l2*l.l2)/(2*l.l1*d)))),ky=ay-l.l1*Math.cos(b1),kz=az+l.l1*Math.sin(b1),
      b2=Math.atan2(az+d*Math.sin(a)-kz,-(ay-d*Math.cos(a)-ky)),w1=l.a1-b1,w2=l.a2-b2;
    l.up.rotation.set(w1-p,f.out,0);l.mid.rotation.x=w2-w1;l.low.rotation.x=f.toe-w2
  }
  // (a leg set by its joints alone: of one lying, or flung)
  limb(i,up,mid,low,out=0){const l=this.legs[i];l.up.rotation.set(up,0,l.s*out);l.mid.rotation.x=mid;l.low.rotation.x=low}
  // Its trunk's place (up and forward of where it stands at rest) and pitch (+ head down).
  set(y,z,pitch){const h=this.hip,u=h.userData;h.position.set(0,u.y+y,u.z+z);h.rotation.set(pitch,0,0)}
  // (its neck and head turned down (+), and to a side; its tail lifted (+), and swung)
  look(down,nod,side=0){const t=this.throat?.5:1;this.neck.rotation.set(down*t,side*.5*t,0);this.throat?.rotation.set(down*.6,side*.3,0);this.head.rotation.set(nod,side*.5,0);this.jaw.rotation.set(0,0,0)}
  swish(up,side,curl=0){this.tail.rotation.set(up,0,side);this.tip.rotation.set(curl,0,side*.8)}
  // (its wings: a near and b far [raised, swept back, its hand folded back, its hand raised], rad; left out as it holds them at rest)
  fold(a=this.K.wing?.rest,b=a){if(this.wings)for(const {s,arm,hand} of this.wings){const [r,w,f,u=0]=s<0?a:b;arm.rotation.set(0,s*w,s*r);hand.rotation.set(0,s*f,s*u)}}
  // (between rest and spread high, k of it)
  raise(k){const W=this.K.wing;if(W){const R=W.rest,U=[1.05,-.1,.45,.25];this.fold(U.map((v,i)=>(R[i]||0)+(v-(R[i]||0))*k))}}
  stride(g,turn,S){
    const M=this.motion,beat=Math.sin(turn),bob=Math.cos(2*turn+.9),nod=Math.sin(2*turn+.6);
    if(g===0){
      this.set(S*(-.26+.15*M.bob*bob),0,.016*M.pitch*Math.sin(2*turn));
      this.look(.05+.085*M.nod*nod,-.056*M.nod*nod,.035*beat)
    }else if(g===1){
      this.set(S*(-.36+.45*M.bob*bob),0,.019*M.pitch*nod);
      this.look(-.03+.048*M.nod*bob,.03-.026*nod)
    }else{
      this.set(S*(-.28+.75*M.bob*Math.cos(turn-1.2)),0,.09*M.pitch*Math.sin(turn-.3));
      this.look(M.reach+.13*M.nod*Math.sin(turn+.5),-.78*M.reach-.08*M.nod*Math.sin(turn+.5))
    }
    const roll=this.K.hump?(g===2?.035:.09):g===0?.026:.014;
    this.hip.rotation.z=roll*Math.sin(turn-.38);
    this.swish(M.tail*(g===2?.94+.14*beat:g===1?.4+.09*nod:.1+.035*nod),.13*Math.sin(turn-.55),M.tail*(.1*g+.085*Math.sin(turn-.92)))
  }
  drive(how,turn,S){
    const K=this.K,bear=K.muzzle==='bear',cat=K.muzzle==='tiger',push=how==='push';
    const beat=Math.sin(turn),dip=Math.max(0,Math.cos(turn-.55));
    if(bear){
      this.hip.position.y-=S*(.24+.36*dip);
      this.hip.rotation.x+=.045*dip;this.neck.rotation.x-=.05*beat
    }
    if(cat){
      const side=how==='left'?1:how==='right'?-1:0;
      this.tail.rotation.y=.17*beat-.48*side;
      this.tip.rotation.y=.32*Math.sin(turn-.9)-.29*side;
      this.neck.rotation.y-=.12*side
    }
    if(!push)return;
    const low=K.ruff||cat;
    this.hip.position.y-=S*(low?.73:.45);
    this.hip.rotation.x+=low?.045:-.046;
    this.neck.rotation.x+=low?.14:-.11;
    this.head.rotation.x-=low?.13:-.05;
    this.tail.rotation.x+=.13*beat
  }
  recover(E,S,F){
    const bear=this.K.muzzle==='bear',cat=this.K.muzzle==='tiger';
    const sink=E(0,.28)-E(.35,1),reach=1-E(.18,.85);
    this.set(-S*(.12+(bear?1.08:cat?.74:.5)*sink),S*.56*sink,.045*sink);
    this.look(.09+.16*sink,.04-.09*sink,.07*reach);
    this.swish(.06+.28*reach,.08*sink,.15*sink);
    if(cat){this.tail.rotation.y=.4*reach;this.tip.rotation.y=.53*sink}
    F[0].z=1.3*S*reach;F[1].z=.62*S*reach;F[2].z=.84*S*sink;F[3].z=.54*S*sink
  }
  spread(t,land,S,F){
    const bird=!!this.K.wing.feathers,p=land?1-t:t,open=beastEase(p,0,.8),tuck=beastEase(p,.25,1);
    const stretch=Math.sin(Math.PI*p),lift=land?.42:.85;
    this.set(-.12*S-.38*S*stretch,0,(land?-.16:-.09)*stretch);
    this.look(.08+.17*tuck,.02-.22*tuck);
    this.swish(.05+lift*tuck,.04*stretch,.18*stretch);
    const rest=this.K.wing.rest;
    this.fold([rest[0]+(.23-rest[0])*open+lift*stretch,rest[1]*(1-open)+.07*open,
      rest[2]*(1-open)+.2*open,(rest[3]||0)*(1-open)+(bird?.39:.21)*stretch-.24*tuck]);
    for(let i=0;i<4;i++){
      const f=F[i],fore=i<2;
      f.y=S*tuck*(fore?2.4:1.9);f.z=S*(fore?1.4*stretch:-2*tuck);f.toe=tuck*(fore?.45:.8)
    }
  }
  // Keep the stride under a startled mount. Only the neck, ears and tail change.
  startle(){
    this.neck.rotation.x-=.43;this.head.rotation.x+=.19;
    this.tail.rotation.x+=.32;
    if(this.ears)for(const e of this.ears)e.rotation.x=-.6
  }
  brake(E,S,F){
    const check=E(0,.26)-E(.3,.88),sit=E(0,.38)-E(.42,1),nod=E(.28,.56)-E(.56,.94);
    this.set(-S*(.1+1.32*sit),S*(1.15*check-.72*sit),-.14*sit+.05*nod);
    this.look(.06-.32*check+.22*nod,.12*check-.18*nod);
    this.swish(.56*check+.18*sit,.29*nod,.24*check);
    F[0].z=S*2.15*check;F[1].z=S*1.25*check;
    F[2].z=S*2.36*sit;F[3].z=S*1.74*sit;
    F[0].y=.74*S*nod;F[0].toe=.4*nod
  }
  waitMount(turn){
    const s=Math.sin(turn),shift=Math.sin(turn-.4),glance=Math.max(0,Math.sin(turn-1.8))**4;
    this.set(-.11+.06*s,0,.008*s);
    this.look(.06+.045*s+.14*glance,.02-.036*s-.075*glance,.05*shift+.26*glance);
    const flick=Math.max(0,Math.sin(turn-.45))**3;
    this.swish(.03+.16*flick,.09*s,.19*flick);
    this.tail.rotation.y=this.motion.tail*(.09*s+.48*flick);
    this.tip.rotation.y=this.motion.tail*(.24*Math.sin(turn-.8)-.34*flick);
    this.tipped();this.hip.rotation.z=.043*shift
  }
  waitBeast(turn){
    const K=this.K,s=Math.sin(turn),c=Math.cos(turn),alert=Math.max(0,s)**3;
    if(K.ruff){
      const sniff=Math.max(0,-s)**2;
      this.set(-.1-.09*sniff,.14*sniff,.012*sniff);
      this.look(.04+.32*sniff-.14*alert,.03+.13*sniff+.045*sniff*Math.sin(4*turn),.31*alert-.09*c);
      this.swish(.02+.23*alert,.08*s,.1*c);this.tail.rotation.y=.18*s
    }else if(K.muzzle==='bear'){
      this.set(-.19+.13*s,.1*c,-.021*s);
      this.look(.12-.065*s,.06+.047*c,.22*alert);this.swish(.04,.04*s);
      this.jaw.rotation.x=.075*(1-s)
    }else if(K.muzzle==='tiger'){
      this.set(-.24-.19*alert,.19*alert,.029*alert);
      this.look(.14+.18*alert,-.08-.15*alert,.17*c);
      this.swish(.12+.065*c,0,.16+.25*s);
      this.tail.rotation.y=.31*s;this.tip.rotation.y=.57*Math.sin(turn-.92)
    }else if(K.wing){
      const bird=!!K.wing.feathers,scan=bird?Math.tanh(3*s):s;
      this.set(-.1+.065*c,0,-.008*c);
      this.look(.07-.052*c,.018+.044*s,(bird?.45:.19)*scan);
      this.swish(.03,.035*c,.08*s);this.tail.rotation.y=.08*s;
      for(const {arm,hand,s:side} of this.wings){
        const lift=Math.max(0,Math.sin(turn+side*.32))**4;
        arm.rotation.z+=side*(.023*c+.13*lift);
        hand.rotation.y-=side*(bird?.22:.14)*lift;
        hand.rotation.z+=side*.08*lift
      }
    }else{
      this.set(-.06+.05*s,0,0);this.look(.06+.05*s,.02-.04*s,.12*Math.sin(turn+1));this.swish(.03,.22*Math.sin(2*turn));this.tipped()
    }
  }
  act(clip,t){
    const [what,how]=clip.split(':'),K=this.K,turn=2*Math.PI*t,E=(a,b)=>beastEase(t,a,b),F=this.feet,S=K.hind.up[0]/10;
    for(const f of F)f.y=f.z=f.toe=f.out=0;this.fold();this.crane(0,0);
    if(this.ears)for(let i=0;i<2;i++){
      const flick=what==='idle'?Math.max(0,Math.sin(turn+i*2.5))**6:0;
      this.ears[i].rotation.set((what==='run'?-.38:0)-.44*flick,0,(i?-1:1)*(K.ruff?.52:.28)*flick)
    }
    let feet=true;
    if(what==='walk'||what==='trot'||what==='run'){
      const g=what==='walk'?0:what==='trot'?1:2,[down,high,lag]=this.motion?.[what]||BEAST_GAIT[what],step=K.step[g],reach=step*down;
      if(this.motion)this.stride(g,turn,S);
      else if(what==='walk'){this.set(-.25+.15*Math.cos(2*turn),0,.012*Math.sin(2*turn));this.look(.05+.07*Math.sin(2*turn+.6),-.05*Math.sin(2*turn+.6));this.swish(.12,.1*Math.sin(turn))}
      else if(what==='trot'){this.set(-.35+.45*Math.cos(2*turn+.9),0,0);this.look(-.03+.03*Math.cos(2*turn),.03);this.swish(.45,.08*Math.sin(turn),.1)}
      else{this.raise(.25);this.set(-.25+.75*Math.cos(turn-1.2)*S,0,.09*Math.sin(turn-.3));this.look(.24+.13*Math.sin(turn+.5),-.2-.08*Math.sin(turn+.5));this.swish(.95+.15*Math.sin(turn),.05*Math.sin(turn),.25)}
      if(how==='bolt')this.startle();
      else if(g===2&&(how||K.muzzle))this.drive(how,turn,S);
      else if(K.muzzle==='bear'){
        const weight=.5+.5*Math.cos(2*turn+.6);
        this.hip.position.y-=.31*S*weight;this.neck.rotation.x+=.05*weight
      }
      F.forEach((f,i)=>{
        const u=(t+lag[i])%1,mid=i<2?.04:-.04;
        if(u<down){f.z=reach*(.5-u/down)+mid*step;f.toe=u>down*.8?(u/down-.8)*1.6:0;f.y=f.toe*.8*S}
        else{const v=(u-down)/(1-down),e=v*v*(3-2*v);f.z=reach*(e-.5)+mid*step;f.y=high*S*(this.motion?.lift||1)*Math.sin(Math.PI*Math.min(1,v*1.05))**.9;f.toe=1.1*Math.sin(Math.PI*v)*(1-v*.6)-.25*v*v*Math.sin(Math.PI*v)}
        if(!(f.y>=0))f.y=0
      })
    }else if(what==='brake')this.brake(E,S,F);
    else if(what==='recover')this.recover(E,S,F);
    else if(what==='launch'||what==='flare')this.spread(t,what==='flare',S,F);
    else if(what==='idle'&&this.motion)this.waitMount(turn);
    else if(what==='idle')this.waitBeast(turn);
    else if(what==='graze'||what==='bow'){
      // (its head at the grass; bow, on its way down to it; rest and sink so, its body to the ground)
      const g=K.graze||(K.graze=this.reach(K)),k=what==='bow'?E(0,1):1,s=k<1?0:Math.sin(2*turn);this.set(-.35*k,.2*k,.05*k);this.crane(g[2]*k,g[3]*k);this.look((g[0]+.05*s)*k,(-g[1]+.06*s)*k,.1*Math.sin(turn)*(k<1?0:1));this.swish(.03,k<1?0:.2*Math.sin(turn));F[0].z=1.2*S*k;F[1].z=-.8*S*k
    }else if(what==='rest'||what==='sink'){
      const k=what==='sink'?E(0,1):1,s=k<1?0:Math.sin(turn);this.set((K.lie-K.root[0]+.03*s)*k,0,0);this.look(.12+.04*s,.05);this.swish(-.35*k,.3*k);F[0].z=2*S*k;F[1].z=1.2*S*k;F[2].z=3*S*k;F[3].z=2.4*S*k;for(const f of F)f.toe=.9*k
    }else if(what==='atk'){
      this.attack(how,E,S,F);
      if(how==='land'){
        const hit=(E(.36,.54)-E(.58,.97))*(K.wing.feathers?.72:1.22);
        this.hip.position.y-=hit*S;this.neck.rotation.x+=.06*hit;
        this.raise(Math.min(1,hit))
      }
    }
    else if(what==='breath'){
      // (its head up, then down before it, its jaws wide while the blast lasts)
      const w=E(0,.3),b=E(.3,.5),r=E(.88,1);this.set(-.6*S*b*(1-r),(-1.2*w+2*b)*S*(1-r),0);this.look((-.4*w+.95*b)*(1-r),(.1*w-.45*b)*(1-r));this.jaw.rotation.x=.75*b*(1-r);this.swish(.3*w,0);this.raise(w*(1-r))
    }else if(what==='leap'){
      this.set(.2*S,.6*S,-.14);this.look(-.1,.12);this.swish(.6,0,.2);this.jaw.rotation.x=.4;this.raise(1);F[0].z=.75*K.long;F[1].z=.6*K.long;F[0].y=F[1].y=.42*K.long;F[2].z=F[3].z=-.7*K.long;F[2].y=F[3].y=.12*K.long;F[2].toe=F[3].toe=1.1;F[0].toe=F[1].toe=.4
    }else if(what==='fly'||what==='flyfire'){
      /* on the wing: its wings beating, their hands a little behind, its body riding on them, its legs hanging folded under it */
      const s=Math.sin(turn),c=Math.cos(turn),b=what==='flyfire',fan=K.wing?.feathers?Math.sin(turn-.72):0;
      this.set(-.55*c*S,0,b?.12:-.06+.03*s);
      this.fold([.2+.72*s,.06-.12*c,.18+.2*Math.max(0,-c)+.12*fan,-.38*c+.17*fan]);
      if(this.wings&&(how==='left'||how==='right')){
        const bank=how==='left'?1:-1;
        for(const {s:side,arm,hand} of this.wings){
          arm.rotation.y-=.11*bank;hand.rotation.z+=.16*bank;
          if(side===-bank)hand.rotation.y+=side*.18
        }
      }
      if(b){this.look(.75,.35);this.jaw.rotation.x=.75}else this.look(K.neck.throat?.5:.32,K.neck.throat?-.55:-.3);this.swish(.42+.12*c,.06*s,.12);
      this.limb(0,.55,.35,.6);this.limb(1,.45,.45,.6);this.limb(2,.95,-.55,1);this.limb(3,.85,-.45,1);feet=false
    }else if(what==='hit'||what==='reel')this.thrown(what,how,t);
    else if(what==='rear'){
      // (up on its hocks about its hind feet, its fore legs tucked)
      const u=E(0,1),p=-.85*u,dz=K.root[1]-K.hind.low[1]-1.2;this.set((-dz*Math.sin(p))*.92-1.1*u,-(1-Math.cos(p))*dz*.6-1.4*u,p);this.look(.25*u,.12*u);this.swish(.6*u,0);
      this.tread(2,F[2]);this.tread(3,F[3]);this.limb(0,-1.05*u,1.5*u,.5*u);this.limb(1,-.65*u,1.85*u,.6*u);feet=false
    }else if(what==='fall')feet=this.fall(how,E);
    // Keep the planted feet at ground level while the trunk rolls.
    if(this.motion&&(what==='idle'||what==='walk'||what==='trot'||what==='run')){
      const roll=Math.sin(this.hip.rotation.z);
      for(let i=0;i<4;i++)F[i].y-=this.legs[i].up.userData.x*roll
    }
    if(feet)F.forEach((f,i)=>{this.tread(i,f);if(f.toe){const y=this.low([this.legs[i].low]);if(y<-.3){f.y-=y+.2;this.tread(i,f)}}});
    if(what==='fall'){this.settle(this.neck,...(this.throat?[this.throat]:[]),this.head,this.jaw);this.settle(this.tail,this.tip)}
  }
  // (a hoofed one stands with a hind foot tipped)
  tipped(){const K=this.K,S=K.hind.up[0]/10,f=this.feet[3];if(K.hind.end==='hoof'){f.toe=.35;f.y=.3*S;f.z=.5*S}}
  /* struck, a of it, the blow's way x (to its left) and z (forward): from the front, back on its hocks, its fore end and its head up;
     from behind, pitched forward, its head down; from a side, swayed over its feet, its head thrown, its tail left behind. Its feet
     where they stand; thrown hard (over BEAST_HURT.lift), its forefeet off the ground, a hind foot kicked up, the near one lifted */
  hurt(a,x,z){
    const K=this.K,H=BEAST_HURT,F=this.feet,h=this.hip,S=K.hind.up[0]/10,f=Math.max(0,-z)*a,b=Math.max(0,z)*a,s=x*a,up=Math.max(0,a-H.lift)/(1-H.lift),r=-Math.asin(Math.max(-.5,Math.min(.5,H.sway*s*S/h.userData.y)));
    this.tipped();this.set(-.06-(1.7*f+.6*b+.25*Math.abs(s))*S,(-2.2*f+1.4*b)*S,-.26*f+.12*b);h.position.x=H.sway*s*S;h.rotation.z=r;
    this.look(.06-.5*f+.22*b,.02+.3*f-.2*b,.9*s);this.swish(.03+.6*f-.3*b,-.5*s,.2*f);this.jaw.rotation.x=.3*a;this.raise(.4*a);
    // (rolled over its feet, the side it goes to bears it)
    this.legs.forEach((l,i)=>{F[i].y-=l.s*l.P.x*Math.sin(r);if(i<2&&l.s*x<0)F[i].y+=1.2*up*S});
    if(z<0){F[0].y+=2.2*up*S;F[0].z=-.8*up*S;F[0].toe=.7*up;F[1].y+=1.3*up*S;F[1].toe=.5*up}else if(z>0){F[2].y+=1.8*up*S;F[2].z=-1.6*up*S;F[2].toe=.9*up}
  }
  // (its neck put down and forward of its place: a cow's, too short to reach by bending)
  crane(down,on){const n=this.neck,u=n.userData,p=n.parent.userData;n.position.set(0,u.y-p.y-down,u.z-p.z+on)}
  // (how its head gets to the grass: its neck's turn, its head's back; a short neck's then down and out past its chest)
  reach(K){const [y,z]=K.neck.at,h=K.head.at,m=K.head.rows.at(-1),R=K.trunk.at(-1),low=(a,e)=>y+(h[0]-y)*Math.cos(a)-(h[1]-z)*Math.sin(a)+(m[0]-h[0])*Math.cos(a-e)-(m[1]-h[1])*Math.sin(a-e);let a=.5,e=.42;const g=K.horns?2.2:.9,most=Math.hypot(h[0]-y,h[1]-z)>4.5?1.8:1.25;while(a<most&&low(a,e)>g)a+=.05;while(e>-.35&&low(a,e)>g)e-=.05;const f=z+(h[0]-y)*Math.sin(a)+(h[1]-z)*Math.cos(a)+(m[0]-h[0])*Math.sin(a-e)+(m[1]-h[1])*Math.cos(a-e),k=K.trunk.at(-2)[3];return[a,e,Math.max(0,Math.min(k*.45,low(a,e)-1.2)),Math.max(0,Math.min(k*.4,R[1]+1-f))]}
  // The windup holds at .3 and the hit lands at .5.
  attack(how,E,S,F){
    const K=this.K;
    if(!K.strike||how==='plain')return this.strike(K.blow,E,S,F);
    const wind=E(0,.29)-E(.29,.5),hit=E(.29,.5)-E(.56,.94);
    switch(K.strike){
      case 'wolf':case 'warg':return this.snap(E,S,F,wind);
      case 'bear':return this.swipe(E,S,F,hit);
      case 'tiger':return this.pounce(E,S,F,wind,hit,how);
      case 'boar':return this.toss(E,S,F,wind,hit);
      case 'griffin':return this.talons(E,S,F,wind,hit);
      case 'dragon':return this.dragonBite(E,S,F,wind,hit)
    }
  }
  snap(E,S,F,wind){
    const l=this.K.long,heavy=this.K.strike==='warg',reach=E(.3,.49)-E(.55,heavy?.94:.78);
    const pull=E(.55,.72)-E(.72,1);
    this.set(-S*((heavy?.35:1.22)*wind+(heavy?1.17:.72)*reach),S*((heavy?3.35:2.45)*reach-1.25*wind-.46*pull),
      (heavy?-.12:.08)*wind+(heavy?.115:.058)*reach);
    this.look((heavy?-.19:.24)*wind+(heavy?.05:.36)*reach-.17*pull,-.21*wind-(heavy?.21:.15)*reach,
      heavy?-.28*wind+.36*pull:.1*pull);
    this.jaw.rotation.x=(heavy?.82:.64)*(E(.12,.37)-E(.43,.55));
    this.swish(.27*wind+.65*reach,.18*pull,.12*reach);
    F[0].z=l*(heavy?.68:.54)*reach;F[1].z=l*(heavy?.48:.32)*reach;
    F[0].y=l*(heavy?.45:.24)*(E(.23,.39)-E(.42,.6));F[2].z=l*.15*reach;
    if(heavy)F[1].y=.32*l*(E(.2,.34)-E(.38,.54));
    for(const ear of this.ears)ear.rotation.x=-.54*(wind+reach)
  }
  swipe(E,S,F,hit){
    const l=this.K.long,rise=E(0,.3)-E(.31,.58),sweep=E(.31,.55)-E(.58,.86);
    this.set(S*(1.32*rise-.56*hit),S*(2.17*hit-1.12*rise),-.43*rise+.045*hit);
    this.look(.18*rise+.06*hit,-.1*rise,-.2*rise+.34*sweep);
    this.jaw.rotation.x=.52*(E(.04,.27)-E(.55,.83));this.swish(.09*rise,0);
    F[0].y=l*(1.52*rise+.61*sweep);F[0].z=l*(.71*rise+1.21*sweep);
    F[0].out=-1.04*rise+.56*(E(.45,.63)-E(.66,.88));F[0].toe=-.32*rise+.29*sweep;
    F[1].y=l*.88*rise;F[1].z=l*(.23*rise+.34*hit)
  }
  pounce(E,S,F,wind,hit,how){
    const l=this.K.long,side=how==='right'?1:0,paw=F[side],other=F[1-side],spring=E(.25,.43)-E(.45,.66);
    this.set(S*(-1.28*wind+.69*spring-.58*hit),S*(3*hit-1.48*wind),.09*wind-.16*spring+.1*hit);
    this.look(.13*wind+.06*hit,-.16*wind,(side?1:-1)*.15*wind);
    this.jaw.rotation.x=.38*(E(.12,.42)-E(.54,.76));
    paw.y=l*(.46*spring+.28*hit);paw.z=l*(.3*spring+.88*hit);
    paw.out=(side?1:-1)*(.45*spring-.36*hit);paw.toe=-.48*spring;
    other.y=.29*l*spring;other.z=.45*l*hit;
    const tuck=E(.31,.42)-E(.44,.54);
    F[2].y=F[3].y=.2*l*tuck;F[2].z=F[3].z=l*(.16*hit-.23*tuck);
    this.swish(.34*wind+.82*hit,0,.4*spring);
    this.tail.rotation.y=(side?1:-1)*(.56*wind-.35*hit)
  }
  toss(E,S,F,wind,hit){
    const l=this.K.long,toss=E(.44,.64)-E(.68,1);
    this.set(-S*(.54*wind+.3*hit),S*(2.85*hit-1.15*wind),.04*wind-.09*toss);
    this.look(.28*wind+.14*hit-.48*toss,.12*wind-.21*toss);
    this.swish(.24*hit,.13*toss);
    F[0].z=.42*l*hit;F[1].z=.32*l*hit;F[2].z=F[3].z=.14*l*hit
  }
  talons(E,S,F,wind,hit){
    const l=this.K.long,lift=E(.1,.37)-E(.42,.64),spread=E(.04,.34)-E(.52,.96);
    this.set(S*(1.12*lift-.72*wind-.44*hit),S*(2*hit-.73*wind),-.25*lift+.12*hit);
    this.look(.2*lift+.25*hit,-.14*lift-.1*hit);
    this.jaw.rotation.x=.34*(wind+hit);this.swish(.54*lift+.24*hit,0);
    F[2].y=F[3].y=.17*l*(E(.22,.36)-E(.4,.52));
    this.raise(spread);
    for(const {arm,hand,s} of this.wings){
      arm.rotation.z-=s*.83*hit;hand.rotation.z+=s*.22*lift
    }
    for(let i=0;i<2;i++){
      F[i].y=l*(.72*lift+.09*hit);F[i].z=l*(.43*lift+(i?.64:.83)*hit);
      F[i].toe=-.68*lift;F[i].out=(i?1:-1)*.24*lift
    }
  }
  dragonBite(E,S,F,wind,hit){
    const l=this.K.long,sweep=E(.5,.69)-E(.69,1);
    this.set(-S*.43*hit,S*(1.42*hit-.72*wind),-.07*wind+.092*hit);
    this.look(-.28*wind+.84*hit,.12*wind-.44*hit,-.48*wind+.38*sweep);
    this.jaw.rotation.x=.8*(E(.06,.33)-E(.44,.56));
    this.raise(.52*wind+.34*hit);this.swish(.26*hit,.13*wind-.18*sweep,.1*hit);
    F[0].z=.28*l*hit;F[1].z=.18*l*hit
  }
  /* a blow: bite, its jaws at him; gore, its head down and tossed up; claw, a forepaw up and down on him. Wound up, struck by the
     middle of it, back as it stood */
  strike(blow,E,S,F){
    const w=E(0,.3),b=E(.3,.52),r=E(.62,1),wind=w-b,go=b-r,l=this.K.long;
    if(blow==='claw'){
      this.set((.5*wind-.2*go)*S,(-.6*wind+1.6*go)*S,-.16*w*(1-b)+.07*go);this.look(-.12*wind+.1*go,.05*go);this.jaw.rotation.x=.45*(w-r);
      F[0].y=l*(.75*w*(1-b)+.35*Math.sin(Math.PI*b)*(b<1?1:0));F[0].z=l*(.35*wind+.75*go);F[0].toe=-.5*wind;F[1].z=.15*l*go;this.raise(w-r)
    }else if(blow==='gore'){
      const dip=this.K.strike==='boar'?.42:1;
      this.set(-.3*S*wind,(-1.2*wind+2.6*go)*S,.1*wind-.06*go);
      this.look(.5*wind*dip-.35*go,.35*wind*dip-.3*go);F[0].z=.35*l*go;F[1].z=.2*l*go;F[2].z=.2*l*go;F[3].z=.1*l*go
    }else{
      this.set(-.25*S*(wind+go),(-1.3*wind+2.4*go)*S,-.04*wind+.08*go);this.look(-.3*wind+.34*go,.12*wind-.24*go);this.jaw.rotation.x=.65*(E(.08,.34)-E(.46,.56));F[0].z=.4*l*go;F[1].z=.15*l*go;F[2].z=.2*l*go;this.raise(w-r)
    }
    this.swish(.5*(w-r),0)
  }
  get falls(){return this.K.wing?['side','wing','slump']:this.K.hump?['side','slump']:['side','back','slump']}
  /* struck down: side, over onto its side, its legs out stiff; slump, down on its belly, its legs folded under; back, over onto its
     back; wing, on its side, a wing left standing (~: on its other side). From its feet to the ground, its knees giving first */
  fall(how,E){
    const K=this.K,F=this.feet,h=this.hip,y0=h.userData.y,u=E(0,.85),v=u*u,S=K.hind.up[0]/10;
    if(how==='slump'){
      this.set((K.lie-y0)*v,.4*v,.06*Math.sin(Math.PI*u));this.look((this.throat?1.35:.75)*v,(this.throat?-.7:-.1)*v,.35*v);this.swish(.1-.5*v,.3*v);
      F[0].z=1.9*S*v;F[1].z=-1.6*S*v;F[2].z=2.8*S*v;F[3].z=1.4*S*v;this.sprawl(v,-.12,-.12);for(const f of F){f.toe=.9*v;f.y=-.2*v}return true
    }
    const f=how.endsWith('~')?-1:1;if(f<0)how=how.slice(0,-1);
    const w=how==='wing'?.05:1.35,g=how==='wing'?.4:1.7;f<0?this.sprawl(v,w,1.45,g):this.sprawl(v,1.45,w,g);const back=how==='back',r=(back?2.75:Math.PI/2)*v,low=back?K.lie+.6:K.side,sag=Math.sin(Math.PI*u);
    // The forelegs fold on impact. The hindquarters and neck follow.
    const fold=K.horseTack&&!back?E(0,.36)-E(.36,.74):0,trail=K.horseTack&&!back?E(.3,.63)-E(.63,1):0;
    h.position.set(0,y0+(low-y0)*v-sag*.8*S*(1-v)-fold*S,h.userData.z);
    h.rotation.set(.16*fold,0,r*f);
    this.look(.3*v+.1*sag-.23*fold+.17*trail,-.1*v+.2*fold,.15*f*trail);this.swish(.5*v+.25*trail,-.4*v);
    const a=back?.9:.22;
    this.limb(0,(-.25-a*.5)*v-.53*fold,.5*sag+a*v*1.1+1.12*fold,.35*v,back?.35*v:-.05*v);this.limb(1,(.15-a*.4)*v-.27*fold,.8*sag+a*v*.7+.76*fold,.3*v,back?.35*v:.06*v);
    this.limb(2,(.1-a*.6)*v+.27*trail,.5*sag+a*.9*v-.32*trail,-.2*v,back?.4*v:-.04*v);this.limb(3,(-.3-a*.4)*v,(.7*sag+a*.8*v),-.2*v,back?.4*v:.05*v);return false
  }
}
