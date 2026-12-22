'use strict';
/* The water in the 3D view, moving (the owner, 2026-12-22, of a water shader: "moving waves, sun glints and foam at the shore",
   "Ok go for it"): the sea, the lakes, the rivers and the moats, worked out on the graphics chip by the land's own material
   (view3d.js relief), over the water as painted: its colour, its bed and its depth stay the picture's. Waves in a few directions, a
   fine px at a time as the art is; their crests lit and their troughs dark, nearly none by the bank; a line of foam that laps in and
   out along the bank, a fainter one behind it; the sky in it, more the lower you look; the sun, the moon or a lamp glinting on it.
   Moving only in your sight (see_); ice is land to it. While it is on, the glints and the shore's foam painted on the flat sheet
   each few frames are not (Flat3D lay): nothing sent to the graphics chip for them.
   WORLD3D.water its numbers; off on the pace's last step (pace water). Reduced motion: still. */
const Water3D={
  // (its clock (s, wrapped so that a phone's sums stay fine), and how much of it is drawn: 1, or 0)
  u:{waterT:{value:0},waterOn:{value:0}},
  on(){return WORLD3D.water.on&&World3D.pace.get('water')!==false},
  tick(now){const W=WORLD3D.water;this.u.waterOn.value=this.on()?1:0;this.u.waterT.value=reducedMotion()?0:now/1000*W.speed%W.wrap},
  /* (for each px of a chunk's picture (Ground3D laid: shown, w across, N rows of the chunk north over its own): the lift it shows,
     and how far the water it shows lies from the bank, px (0: land, or ice; 255 at most): two bytes a px, or four (rgba)) */
  mix(shown,rec,nrec,Y,w,h,N,n){const o=new Uint8Array(shown.length*n);for(let i=0;i<shown.length;i++)o[i*n]=shown[i];
    const put=(r,j,row)=>{const D=r.dep,S=r.shd,E=r.wet,I=r.ice,H=r.cv.height,Y0=r.cy*CHUNK,e=j*w,b=row*w;if(!D||!S||!E)return;
      for(let x=0;x<w;x++){const d=D[e+x];if(d<0)continue;const k=Math.max(0,Math.min(H-1,d-Y0))*w+x;if(E[k]&&!(I&&I[k]))o[(b+x)*n+1]=Math.max(1,S[k])}};
    for(let j=0;j<h;j++)put(rec,j,j+N);
    if(nrec)for(let j=Math.max(0,nrec.cv.height-N);j<nrec.cv.height;j++)put(nrec,j,j-nrec.cv.height+N);
    return o},
  // (the fragment's own words: what it needs, before its main)
  pars(){const W=WORLD3D.water,f=v=>v.toFixed(4),w=W.waves;
    return 'uniform float waterT,waterOn;float wat_=0.;vec3 watN_=vec3(0.,1.,0.);float watG_=0.;\n'+
      'float wh(vec2 p){p=mod(p,512.);vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}'+
      'float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1.,0.)),f.x),mix(wh(i+vec2(0.,1.)),wh(i+vec2(1.,1.)),f.x),f.y);}'+
      // (d: px from the bank; g: the ground's place, px. The colour c under it made the water's as it moves)
      'vec3 waterOver(vec3 c,vec2 g,float d){float t=waterT,a=waterOn*see_;if(a<=0.)return c;vec2 p=(floor(g*'+f(W.px)+')+.5)/'+f(W.px)+';'+
      'float n=wn(p*.07+vec2(t*.05,-t*.04)),far=smoothstep('+W.bank.map(f).join()+',d);vec2 q=p+'+f(W.warp)+'*vec2(wn(p*.09+t*.12)-.5,wn(p.yx*.09-t*.1)-.5);float h=0.;vec2 s=vec2(0.);'+
      w.map(([L,x,y,A,sp])=>{const k=2*Math.PI/L,m=Math.hypot(x,y),kx=k*x/m,ky=k*y/m;return '{float e=dot(q,vec2('+f(kx)+','+f(ky)+'))-t*'+f(sp)+';h+='+f(A)+'*sin(e);s+=vec2('+f(kx)+','+f(ky)+')*'+f(A)+'*cos(e);}'}).join('')+
      'float am=a*far*mix(.55,1.,n);wat_=a*far;watN_=normalize(vec3(-s.x*'+f(W.steep)+'*am,1.,-s.y*'+f(W.steep)+'*am));'+
      // (crests and troughs in steps, not a smooth wash; broken along their length)
      'float cr=step('+f(W.crest[0])+',h)*step(.5,wn(vec2(p.x*.16+t*.12,p.y*.9))),tr=step(h,-'+f(W.crest[0])+');c=mix(c,'+W.light+',cr*am*'+f(W.crest[1])+');c*=1.-tr*am*'+f(W.crest[2])+';'+
      // (the glints: short streaks, each on its own time, on the crests)
      'vec2 gc=vec2(floor(p.x/'+f(W.glint.len)+'),floor(p.y*'+f(W.px)+'));float gr=wh(gc),gt=fract(t*'+f(W.glint.rate)+'+gr*7.);watG_=am*step(1.-'+f(W.glint.share)+',wh(gc+floor(t*'+f(W.glint.rate)+'+gr*7.)))*sin(gt*3.1416)*step(0.,h);'+
      // (the foam, by the bank only: its edge in and out with the swell, ragged; and the one before it, going out)
      'if(d>'+f(W.foam.at+W.foam.lap+W.foam.back*1.5+2)+')return c;float sw=sin(t*'+f(W.foam.rate)+'+wn(p*.06)*9.),ed='+f(W.foam.at)+'+'+f(W.foam.lap)+'*sw+(wn(p*.55)-.5)*1.6,f1=step(d,ed)*step(.25,wn(p*1.1+3.)+.25*sw),bk=ed+'+f(W.foam.back)+'*(1.-sw*.5),f2=step(abs(d-bk),.6)*step(.5,wn(p*.8-t*.15));'+
      'return mix(c,'+W.light+',a*max(f1*'+f(W.foam.a)+',f2*'+f(W.foam.b)+'));}\n'},
  // (after its lights: the sky in it by how low you look along it (amb: the hour's own light), and the light's glints: the sun's or
  //  the moon's where no shadow lies, a lamp's (vLampF))
  lit(){const W=WORLD3D.water,f=v=>v.toFixed(4);
    return 'if(wat_>0.){vec3 wv_=normalize((viewMatrix*vec4(watN_,0.)).xyz),we_=normalize(vViewPosition);float wf_=pow(1.-clamp(dot(wv_,we_),0.,1.),'+f(W.sky.pow)+')*'+f(W.sky.a)+'*wat_;wf_=floor(wf_*'+f(W.steps*4)+'+.5)/'+f(W.steps*4)+';outgoingLight=mix(outgoingLight,amb*vec3('+W.sky.col.map(f).join()+'),wf_);vec3 wl_=vLampF;float ws_=0.;\n'+
      '#if NUM_DIR_LIGHTS > 0\nwl_+=directionalLights[0].color*'+f(W.glint.sun)+'*sun_*ml_;ws_=pow(max(dot(wv_,normalize(directionalLights[0].direction+we_)),0.),'+f(W.shine[0])+')*wat_;ws_=floor(ws_*'+f(W.steps)+'+.35)/'+f(W.steps)+'*'+f(W.shine[1])+';\n#endif\n'+
      'outgoingLight+=wl_*(watG_*'+f(W.glint.a)+'+ws_);}\n'}
};
