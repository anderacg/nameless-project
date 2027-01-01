'use strict';
// Sixteen 64 px tiles, each a multiplier on the model's own colour. Zero is unpainted.
class UnitAtlas{
  static fur=1;
  static scales=2;
  static steel=3;
  static linen=4;
  static hide=5;
  static wood=6;
  static mail=7;
  static feathers=8;
  static shell=9;
  static gel=10;
  static fleece=11;
  static bone=12;
  static membrane=13;
  static quilt=14;
  static shortCoat=15;
  static rough=16;
  static gold=17; // Shares steel's grain.

  static minPixels=.31*2.5;
  static texture(){
    if(this.sheet)return this.sheet;
    const data=new Uint8Array(256*256);
    let seed=7351;
    const roll=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
    const pixel=(tile,x,y,v)=>{
      const i=tile-1;
      data[((i>>2)*64+(y&63))*256+(i&3)*64+(x&63)]=v
    };
    const wave=[0,1,1,2,1,1,0,0],wood=[91,140,145,128,112,129,154,125];
    const links=[[74,174,196,82],[159,83,77,149],[111,76,79,117],[81,147,132,80]];
    data.fill(128);
    for(let y=0;y<64;y++)for(let x=0;x<64;x++){
      const row=y>>2,dx=(x+3*(row&1))&7,dy=y&3;
      const edge=dy===3?dx>=2&&dx<6:dy===2?dx===1||dx===6:dy===1?dx===0||dx===7:false;
      pixel(this.scales,x,y,(edge?65:dy===0&&dx>=2&&dx<5?178:dy===1?144:119)+roll(13)-6);
      const sheen=(x+(y>>2))&15;
      pixel(this.steel,x,y,(sheen<2?156:sheen<4?136:sheen<9?113:127)+roll(7));
      pixel(this.linen,x,y,((x+y)&3)===0?104:((x-y)&3)===1?143:125);
      pixel(this.hide,x,y,111+roll(31));
      const grain=(x+wave[y>>3])&7;
      pixel(this.wood,x,y,wood[grain]+roll(13)-6);
      const link=(x+2*(row&1))&3;
      pixel(this.mail,x,y,links[dy][link]);
      const barb=(y+Math.abs((x&7)-4))&3;
      pixel(this.feathers,x,y,(x&7)===4?167:barb===0?94:barb===1?149:122);
      pixel(this.shell,x,y,dy===3?94:dy===0?158:116+roll(18));
      const q=(x+y)&7,r=(x-y)&7;
      pixel(this.quilt,x,y,!q||!r?88:q===1||r===1?157:132);
      pixel(this.rough,x,y,106+roll(44))
    }
    // Overlapping strokes wrap inside their tile.
    for(let i=0;i<280;i++){
      const x=roll(64),y=roll(64),l=3+roll(6),v=roll(2)?153+roll(24):74+roll(32);
      for(let k=0;k<l;k++){
        const b=y+((k+1)>>2);
        pixel(this.fur,x-k,b,v);
        if(k<l/2)pixel(this.fur,x-k,b+1,(128+v)>>1);
        if(k<3)pixel(this.shortCoat,x-k,y,(v+128)>>1)
      }
      pixel(this.fleece,x,y,160);pixel(this.fleece,x+1,y,149);
      pixel(this.fleece,x+2,y-1,110);pixel(this.fleece,x+1,y-2,98);
      if(i<60){
        pixel(this.gel,x,y,182);pixel(this.gel,x+1,y-1,101);
        pixel(this.rough,x-1,y,83);pixel(this.rough,x,y+1,154)
      }
      if(i<40)for(let k=0;k<l;k++){
        const b=y+(k>>1);
        pixel(this.steel,x+k,b,85);pixel(this.steel,x+k,b+1,184);
        pixel(this.hide,x+k,b,94);pixel(this.hide,x+k,b+1,147);
        pixel(this.bone,x,y+k,108);pixel(this.bone,x+1,y+k,144);
        pixel(this.membrane,x-k,b,111);pixel(this.membrane,x-k,b+1,139)
      }
    }
    const t=new THREE.DataTexture(data,256,256,THREE.RedFormat,THREE.UnsignedByteType);
    t.name='Unit surfaces';t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;
    return this.sheet=t
  }

  static coat(L,K){
    switch(L.rig||K.rig){
      case 'eight':return this.shell;
      case 'serpent':case 'lizard':case 'fish':return this.scales;
      case 'blob':return this.gel;
      case 'bird':case 'flyer':return K.skin?this.membrane:this.feathers;
      case 'butterfly':return this.membrane;
      case 'bones':return this.bone
    }
    switch(L.beast){
      case 'drake':case 'dragon':case 'strider':return this.scales;
      case 'ram':case 'w_sheep':return this.fleece;
      case 'griffin':return this.feathers;
      case 'w_pig':case 'w_cow':case 'ox':return this.shortCoat;
      default:return K.horseTack?this.shortCoat:this.fur
    }
  }
  static skin(L){
    if(L.race==='skeleton')return this.bone;
    return /^(troll|ghoul|wraith)$/.test(L.race)?this.rough:0
  }
  static cloth(m,L){
    if(!m||m===(L.skin||'skin'))return this.skin(L);
    switch(m){
      case 'leather':case 'hide':return this.hide;
      case 'gilt':case 'gold':return this.gold;
      case 'iron':case 'steel':case 'bronze':return this.steel;
      case 'fur':case 'fleece':return this.fur;
      case 'bone':return this.bone;
      case 'wood':return this.wood;
      default:return this.linen
    }
  }
  static suit(L,w){
    const id=L.armorStyle||w.weave||L.armor||'';
    if(/scale/.test(id))return this.scales;
    if(/mail/.test(id))return this.mail;
    if(/fur|bearcoat/.test(id))return this.fur;
    if(/padded|gambeson|brigandine/.test(id))return this.quilt;
    if(id==='scorpplate')return this.shell;
    if(/plate|cuirass/.test(id))return this.steel;
    if(/leather|hide|harness/.test(id))return this.hide;
    return this.cloth(w.trunk,L)
  }
  static helm(p,m,L){
    if(L.helmStyle==='arming-cap')return this.quilt;
    if(/^pelt/.test(p))return this.fur;
    if(p==='coif')return this.mail;
    if(p==='skull'||p==='horns')return this.bone;
    if(p==='feather'||p==='crest')return this.feathers;
    if(p==='braid'||p==='mohawk')return 0;
    if(/^(hood|hat|wizard|bandana|bandage)$/.test(p)||L.helm==='straw')return this.linen;
    return m==='leather'?this.hide:this.steel
  }
  static cape(cut){
    switch(cut){
      case 'bearcoat':case 'motherpelt':return this.fur;
      case 'griffcharm':return this.feathers;
      case 'dragoncloak':return this.scales;
      default:return this.linen
    }
  }

  // Project before posing. Each triangle has one material, independent of palette sharing.
  static project=`
    vec4 unitSurface(vec3 p,vec3 n,float tile,float pixels){
      if(tile<.5||pixels<=0.)return vec4(0.);
      float d=tile==1.?3.:tile==2.?2.5:(tile==3.||tile==4.||tile==7.||tile==17.)?5.:3.5;
      if(pixels<=.31*d)return vec4(0.);
      vec3 axis=abs(n);
      vec2 st=axis.y>max(axis.x,axis.z)?p.zx:axis.x>axis.z?p.zy:p.xy;
      return vec4(st*d,tile,smoothstep(.31,1.15,pixels/d));
    }
  `;
  static paint=`
    #include <color_fragment>
    float unitShade=1.;
    int surface=int(vSurface.z+.5);
    if(vSurface.w>0.){
      int tile=surface==17?2:surface-1;
      ivec2 texel=(ivec2(floor(vSurface.xy))&ivec2(63))+ivec2(tile&3,tile>>2)*64;
      unitShade=texelFetch(unitAtlas,texel,0).r*(255./128.);
      diffuseColor.rgb*=mix(1.,unitShade,vSurface.w);
    }
  `;

  // Orthographic view. Keep the sun's existing shadow and attenuation on the highlights.
  static glints={get value(){return WORLD3D.units.glints?1:0}};
  static lightShader(s){
    s.uniforms.unitGlints=this.glints;
    s.fragmentShader='uniform float unitGlints;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',this.light)
  }
  static light=`
    #include <lights_fragment_end>
    #if NUM_DIR_LIGHTS > 0
      if(unitGlints>0. && vSurface.w>0.){
        bool metal=surface==3||surface==7||surface==17;
        bool scale=surface==2||surface==9;
        if(metal||scale||surface==10||surface==5){
          vec3 halfSun=normalize(directionalLights[0].direction+vec3(0.,0.,1.0001));
          float h=dot(normal,halfSun);
          float broad=smoothstep(.81,.995,h);
          float peak=smoothstep(.958,.999,h);
          vec3 tint=vec3(1.);
          float shine;
          if(metal){
            if(surface==17)tint=vec3(1.,.72,.28);
            shine=(.17*broad+.37*peak)*unitShade;
            if(surface==7)shine*=.53;
          }else if(scale){
            shine=(.05*broad+.22*peak)*smoothstep(.8,1.24,unitShade);
          }else if(surface==10){
            shine=.09*broad+.72*smoothstep(.978,.999,h);
          }else{
            shine=.038*broad*unitShade;
          }
          vec3 sun=reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.055));
          reflectedLight.directDiffuse+=sun*tint*(shine*vSurface.w);
        }else if(surface==1||surface==11||surface==15){
          float rim=1.-clamp(normal.z,0.,1.);
          reflectedLight.directDiffuse*=1.+vSurface.w*(.24*rim*rim-.05);
        }
      }
    #endif
  `;
}
