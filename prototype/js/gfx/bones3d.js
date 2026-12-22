'use strict';
/* ---------- the bones a body on the map is at last (world/carcasses.js BodyRot), as a model in the men's own mesh (unit3d.js): a
   man's or a beast's, lying on its side, in the pictures' colours (BODY_ROT.col). The picture stood up like a fence and laid a fence's
   shadow (the owner, 2026-12-22: "Check dead animals") ---------- */
class BoneRig3D extends BeastBody{
  // (those there are, by their look's beast; a beast's on either side (s), so its back is to you as its body's was: beast3d.js fall)
  static KINDS={bones_man:{},bones_beast:{s:1},'bones_beast~':{s:-1}};
  static LOOKS={};
  static look(beast,dir=0){const k=beast?Math.cos(dir)<0?'bones_beast~':'bones_beast':'bones_man';return this.LOOKS[k]||(this.LOOKS[k]={beast:k,rig:'bones',coat:BODY_ROT.col.bone})}
  // (how big a beast's are: its trunk against a wolf-sized one's)
  static size(kind){const t=BEASTS3D[kind]?.trunk;return t?Math.max(.45,Math.min(2.4,(t.at(-1)[1]-t[0][1])/15)):1}
  kind(L){return BoneRig3D.KINDS[L.beast]}
  build(K,L){
    this.hip=this.joint(null,0,0,0);this.head=this.joint(this.hip,0,1,8);L.beast==='bones_man'?this.man():this.wild()
  }
  // (a long bone, a knob at each end)
  long(a,b,w=.75){const C=BODY_ROT.col;this.rope(this.hip,C.bone,[a,b],w);this.near(()=>{for(const [y,z,x] of [a,b])this.box(this.hip,C.bone3,x,y,z,w*1.6,w*1.3,w*1.5)})}
  // (ribs from the spine at x0 over to x1, h high, at each z)
  cage(zs,x0,x1,h){const C=BODY_ROT.col;zs.forEach(([z,s],i)=>this.rope(this.hip,i&1?C.bone2:C.bone,[[.5,z,x0],[h*s,z+.2,x0+(x1-x0)*.3],[h*s*.9,z+.5,x0+(x1-x0)*.72],[.3,z+.8,x1]],.7,.5))}
  man(){
    const C=BODY_ROT.col,h=this.hip;
    this.box(h,C.cloth,0,.2,1.6,6.2,.4,6.4);this.box(h,C.cloth2,1.2,.25,-3.2,3.4,.4,3.6);
    this.rope(h,C.bone2,[[.7,-2.4,0],[.9,2,.2],[.8,7.4,0]],1);this.cage([[1.2,.8],[2.7,1],[4.2,1],[5.6,.85]],-2.3,2.3,2.5);
    this.box(h,C.bone,0,.9,-2.6,3.8,1.4,1.7);
    this.long([.6,-3.2,-1.4],[.7,-7.6,-2.6]);this.long([.6,-7.8,-2.6],[.5,-12,-1.8]);this.long([.6,-3.2,1.5],[.7,-7.2,3.6]);this.long([.6,-7.4,3.6],[.5,-11.4,2.6]);
    this.long([.7,6,-2.6],[.6,2.4,-4.6],.65);this.long([.6,2.2,-4.6],[.5,-1.4,-4],.6);this.long([.7,6,2.6],[.6,8,5.6],.65);this.long([.6,8.2,5.8],[.5,11.4,5],.6);
    this.skull(1.6,9.6,3.1,2.9,3.2)
  }
  wild(){
    const C=BODY_ROT.col,h=this.hip,s=this.K.s;
    this.box(h,C.hide,.2*s,.2,-2.2,4.6,.4,8);this.near(()=>this.box(h,C.hide2,1.4*s,.25,1.8,3,.4,3.4));
    this.rope(h,C.bone2,[[.8,-8.2,-1.6*s],[1.1,-3,-2.4*s],[1.1,3,-2.4*s],[1,7.4,-1.4*s]],1.25);this.rope(h,C.bone2,[[.7,-8.2,-1.6*s],[.5,-11,-2.4*s],[.4,-13,-1.8*s]],.7,.35);
    this.cage([[-2.6,.7],[-1,.9],[.6,1],[2.2,1],[3.8,.85]],-2.4*s,2.6*s,3.3);
    this.box(h,C.bone,-s,1,-7,2.8,1.6,2.2);this.box(h,C.bone,-.6*s,1,5.2,2.4,1.4,1.6);
    for(const [z,a,b,y] of [[-7,1.6,.6,.7],[-6.4,-.6,2,1],[5.2,1.4,.2,.7],[5.6,2.6,2.6,1]]){this.long([y,z,0],[y,z+a,4*s]);this.long([y,z+a,4.2*s],[.5,z+b,8.2*s],.65)}
    this.skull(1.5,9.6,2.7,2.5,3);this.tube(this.head,C.bone,[[1.4,10.6,2.3,2.1],[1.1,13.2,1.5,1.4],[1,14.2,1.2,1.1]],0,[6,4,4]);this.near(()=>this.rope(this.head,C.bone2,[[.4,10,.4],[.4,13.8,1.5]],.7,.5))
  }
  // (a skull, its eyes hollow, looking up)
  skull(y,z,w,h,d){const C=BODY_ROT.col;this.form(this.head,C.bone,[[y-h/2,w*.8,d*.8,0,z],[y,w,d,0,z],[y+h/2,w*.7,d*.7,0,z]]);this.near(()=>{for(const s of [-1,1])this.box(this.head,C.dark,s*w*.22,y+h*.46,z+d*.18,w*.24,.4,d*.26)})}
  get clips(){return {lie:[1,false]}}
  act(){}
}
BEAST_RIGS.bones=BoneRig3D;
