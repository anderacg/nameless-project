'use strict';
/* ---------- ARCHIVED, not loaded (the owner, 2026-12-03: "Can we archive the standard and tiles in different folder? Use only atlas
   and no more option"). The map's Tiles painter, as it stood in gfx/tileground.js at its last use: tileChunk (the chunk from stored
   pieces, a lookup a px), and the Map painter's choice (mapArt) and the Tiles switch (tileGroundOn, a page's ?tiles). The atlas
   (gfx/tileatlas.js) still builds on what stays in tileground.js: TileSet (TILES), tgCorners and tgRecords. To bring it back: load
   this after gfx/tileground.js and call it where worldart.js artChunkSteps calls atlasChunk. Its tests: archive/painters/tests/. ---------- */
// (Settings → Advanced → Map painter (ui.js PREFS.mapart): tiles or atlas, null for Standard (the data's own); a worker has no Settings: the page's sent)
const mapArt=()=>{const v=typeof PREFS!=='undefined'&&PREFS.mapart?PREFS.mapart.v:'std';return v==='std'?null:v};
// (whether the stored pieces paint the map: the page's ?tiles, else the Map painter, else TILE_GROUND.on)
function tileGroundOn(){const q=typeof location!=='undefined'&&/[?&]tiles(=([01]))?/.exec(location.search);if(q)return q[2]!=='0';const m=mapArt();if(m)return m==='tiles';const o=TILE_GROUND.on;
  return o==='phone'?typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches:!!o}
// the chunk X, Y, w x h (game px) painted r times finer into rec.fcv: terrainChunk's inputs and records (rec.fcv, fr, wet, shd, lift,
// dep, shore, flow, props, grass), from the stored pieces
function* tileChunk(rec,P,F,G,KP,X,Y,w,h,HE,x0,y0,ww,r){
  const T=WORLD_TERRAIN,TG=TILE_GROUND,PAL=terrainPal(),WY=waysOf(P),WV=WORLD_WAYS,k2=r/2,TS=16,R2=TS*r;
  const W2=w*r,H2=h*r,HE2=HE*r,PS=TILES.P,PM=PS-1,NT=TILES.noise(),NN=TILES.N,NM=NN-1,nz=(x,y)=>NT[(y&NM)*NN+(x&NM)];
  const CS=yield* tgCorners(P,X,Y,w,HE,r),{A0,B0,CA,CB,NC,CE,CW,CK,CR,CD,CP,HX0,HY0,HA,HB,HE_,HSW,HS}=CS;
  // (each tile's grounds: those of its sixteen corners, highest first, with their keys; one alone, the tile is that ground)
  const CN=new Uint8Array(NC),CC=new Uint8Array(NC*16),CY=new Uint8Array(NC*16),CMK=new Uint16Array(NC*16),TX=[];
  for(let b=1;b<CB-2;b++)for(let a=1;a<CA-2;a++){const cell=b*CA+a,c0=cell-CA-1,o=cell*16;let n=0;
    for(let q=0;q<4;q++)for(let p=0;p<4;p++){const c=c0+q*CA+p,rk=CR[c];let s=0;for(;s<n;s++)if(CC[o+s]===rk)break;if(s===n){CC[o+n]=rk;CY[o+n]=CK[c];n++}}
    for(let s=0;s<n;s++)for(let t=s+1;t<n;t++)if(CC[o+t]>CC[o+s]){let x=CC[o+s];CC[o+s]=CC[o+t];CC[o+t]=x;x=CY[o+s];CY[o+s]=CY[o+t];CY[o+t]=x}
    CN[cell]=n;for(let s=0;s<n;s++){const ky=CY[o+s],k=ky&31;if(k<TG_WATER&&!TX[ky])TX[ky]=TILES.get(ky>>5,k);let m=0;for(let q=0;q<4;q++)for(let p=0;p<4;p++)if(CR[c0+q*CA+p]>=CC[o+s])m|=1<<(q*4+p);CMK[o+s]=m}}
  // (the rivers' and the roads' bands at fine px, as terrainChunk's)
  const bankF=WV.river.bank*k2,edgeF=WV.road.edge*k2,varyF=WV.road.hw[1]*WV.road.vary*k2,shG=WV.road.sh*WAY_LP,RDR=edgeF+varyF;
  const RF=yield* waysBand(WY.SA,X*r,Y*r,W2,HE2,r,bankF+2),DF=yield* waysBand(WY.RA,X*r,Y*r,W2,HE2,r,RDR+2),DG=yield* waysBand(WY.RA,X,Y,w,HE,1,shG+1);
  bridgeOpen(WY.bridges,DF,X*r,Y*r,W2,HE2,r,(edgeF+varyF)/r);
  // (what the game painted over the ground (yards, trampled patches), by game px)
  const OV=new Uint8Array(w*HE);for(let y=0;y<HE;y++)for(let x=0;x<w;x++){const fo=(y*w+x)*4,go=((Y+y-y0)*ww+X+x-x0)*4;OV[y*w+x]=F[fo]!==G[go]||F[fo+1]!==G[go+1]||F[fo+2]!==G[go+2]?1:0}
  // (the B-spline's weights for a fine px's place in its tile)
  const BW=new Float32Array(R2*4);for(let i=0;i<R2;i++)BW.set(labBS((i+.5)/R2),i*4);
  // (a row of four corners' share at each place across the tile, by which of them are in: 16 masks)
  const RS=new Float32Array(16*R2);for(let m=0;m<16;m++)for(let i=0;i<R2;i++){let t=0;for(let p=0;p<4;p++)if(m>>p&1)t+=BW[i*4+p];RS[m*R2+i]=t}
  // (the water's stored bands, by climate: still water's and a river's)
  const WTX=[],WBD=TG.water.band;for(let ci=0;ci<4;ci++)for(let b=0;b<3;b++){WTX[ci*6+b]=TILES.get(ci,TG_WATER+b);WTX[ci*6+3+b]=TILES.get(ci,TG_RIVER+b)}
  const wcol=(ci,riv,d,to)=>{const base=ci*6+(riv?3:0);let lo=0,t=0;if(d<=WBD[0]){lo=0;t=0}else if(d<WBD[1]){lo=0;t=(d-WBD[0])/(WBD[1]-WBD[0])}else if(d<WBD[2]){lo=1;t=(d-WBD[1])/(WBD[2]-WBD[1])}else{lo=2;t=0}
    const A=WTX[base+lo],B=t>0?WTX[base+lo+1]:A;cl[0]=A[to]+(B[to]-A[to])*t;cl[1]=A[to+1]+(B[to+1]-A[to+1])*t;cl[2]=A[to+2]+(B[to+2]-A[to+2])*t};
  // the tops: each fine px its ground's stored colour, the land's height (LFF), water (WK 1 still, 2 a river), shade
  const BF=TILES.bufs(W2*HE2,W2*H2,rec),CO=BF.CO,WK=BF.WK,LFF=BF.LFF,SF=BF.SF;WK.fill(0);
  const cl=[0,0,0],RAG=TG.rag,LP=T.shore.lip,lh=T.lh,SB=T.steps.band,BM=WV.road.biome,RIM=T.water.rim,rd0=TILES.road(0),rd1=TILES.road(1),bankT=[0,1,2,3].map(ci=>TILES.get(ci,TERK.bank));
  for(let fy=0;fy<HE2;fy++){const ay=Y*r+fy,gy=Y+((fy/r)|0),ty=Math.floor(ay/R2),v=ay-ty*R2,b=ty-B0,by=v*4,fv=(v+.5)/R2,row=(ay&PM)*PS*3,hy=((ay+.5)/r-HY0)/HS,hj=Math.floor(hy),hv=hy-hj,nrow=(ay&NM)*NN;
    for(let fx=0;fx<W2;fx++){const ax=X*r+fx,tx=Math.floor(ax/R2),u=ax-tx*R2,a=tx-A0,fi=fy*W2+fx,o3=fi*3,cell=b*CA+a,n=CN[cell],o16=cell*16,to=row+(ax&PM)*3;
      // (its ground: the highest of its tile's grounds whose share of the sixteen corners reaches the ragged edge's threshold)
      let ky=CY[o16+n-1];if(n>1){const th=.5+(NT[nrow+(ax&NM)]-.5)*RAG;
        for(let s=0;s<n-1;s++){const m=CMK[o16+s],f=RS[(m&15)*R2+u]*BW[by]+RS[(m>>4&15)*R2+u]*BW[by+1]+RS[(m>>8&15)*R2+u]*BW[by+2]+RS[(m>>12)*R2+u]*BW[by+3];if(f>=th){ky=CY[o16+s];break}}}
      const ci=ky>>5,k=ky&31,fu=(u+.5)/R2;let wet=k>=TG_WATER,shade=!wet,riv=false;
      // (its height: the grid's four nodes round it, bilinear; stepped by their share where steep)
      const hx=((ax+.5)/r-HX0)/HS,hi=Math.floor(hx),hu=hx-hi,h0=hj*HA+hi,e00=HE_[h0],e10=HE_[h0+1],e01=HE_[h0+HA],e11=HE_[h0+HA+1];
      let e=(e00*(1-hu)+e10*hu)*(1-hv)+(e01*(1-hu)+e11*hu)*hv,sw=(HSW[h0]*(1-hu)+HSW[h0+1]*hu)*(1-hv)+(HSW[h0+HA]*(1-hu)+HSW[h0+HA+1]*hu)*hv;
      const dex=((e10-e00)*(1-hv)+(e11-e01)*hv)/HS,dey=((e01-e00)*(1-hu)+(e11-e10)*hu)/HS;
      if(wet){const k00=b*CA+a;let wl=1e9;if(CW[k00]>=0)wl=CW[k00];if(CW[k00+1]>=0&&CW[k00+1]<wl)wl=CW[k00+1];if(CW[k00+CA]>=0&&CW[k00+CA]<wl)wl=CW[k00+CA];if(CW[k00+CA+1]>=0&&CW[k00+CA+1]<wl)wl=CW[k00+CA+1];
        e=wl<1e8?wl:e;sw=0;riv=k===TG_RIVER;WK[fi]=riv?2:1;
        let d=0;{const c0=k00-CA-1,bx=u*4;for(let q=0;q<4;q++){const cq=c0+q*CA;d+=(CP[cq]*BW[bx]+CP[cq+1]*BW[bx+1]+CP[cq+2]*BW[bx+2]+CP[cq+3]*BW[bx+3])*BW[by+q]}}
        const c0=CK[k00]>>5,c1=CK[k00+1]>>5,c2=CK[k00+CA]>>5,c3=CK[k00+CA+1]>>5;
        if(c0===c1&&c0===c2&&c0===c3)wcol(c0,riv,d,to);else{const ws=[(1-fu)*(1-fv),fu*(1-fv),(1-fu)*fv,fu*fv],cs=[c0,c1,c2,c3];let r0=0,g0=0,b0=0;for(let q=0;q<4;q++){wcol(cs[q],riv,d,to);r0+=cl[0]*ws[q];g0+=cl[1]*ws[q];b0+=cl[2]*ws[q]}cl[0]=r0;cl[1]=g0;cl[2]=b0}
        if(d<RIM*.03&&NT[nrow+((ax*3)&NM)]>.55+d*8){const fm=PAL[ci].foam;cl[0]+=(fm[0]-cl[0])*.45;cl[1]+=(fm[1]-cl[1])*.45;cl[2]+=(fm[2]-cl[2])*.45}}
      else{const tex=TX[ky];cl[0]=tex[to];cl[1]=tex[to+1];cl[2]=tex[to+2]}
      // (a river's curve: its water by its depth down the middle, its foam at the banks, its surface; its muddy bank eased to it)
      const rs=RF.S[fi];
      if(rs<0&&WK[fi]!==1){const sg=RF.Q[fi],aa=WY.SP[sg],tt=RF.T[fi],hw=(WY.HW[aa]+(WY.HW[aa+1]-WY.HW[aa])*tt)*r,qq=Math.min(1,(rs+hw)/hw),dp=WY.DP[aa]+(WY.DP[aa+1]-WY.DP[aa])*tt;
        if(!riv){wcol(ci,true,dp*(1-qq*qq)+.04,to);if(-rs<RIM*r*.6&&NT[nrow+((ax*3)&NM)]>.55){const fm=PAL[ci].foam;cl[0]+=(fm[0]-cl[0])*.5;cl[1]+=(fm[1]-cl[1])*.5;cl[2]+=(fm[2]-cl[2])*.5}}
        e=Math.max(0,riverLevel(WY,aa,tt));wet=riv=true;shade=false;WK[fi]=2;sw=0}
      else if(!wet&&rs<bankF){const sv=riverLevel(WY,WY.SP[RF.Q[fi]],RF.T[fi])+.3,tb=rs/bankF;e=sv+(e-sv)*wsm(tb);sw=0;
        const mt=bankT[ci],m=tb<.45?1-tb/.45:0;cl[0]=cl[0]*.86+(mt[to]-cl[0]*.86)*m;cl[1]=cl[1]*.86+(mt[to+1]-cl[1]*.86)*m;cl[2]=cl[2]*.86+(mt[to+2]-cl[2]*.86)*m}
      // (what the game painted over it (yards, trampled patches): its colour, a grain kept, its edge ragged)
      if(!wet){const gx=(fx/r)|0,oy=gy-Y;if(OV[oy*w+gx]&&NT[((ay+37)&NM)*NN+((ax+91)&NM)]<.86){const fo=(oy*w+gx)*4,gr=1+(hs(ax,ay,588)-.5)*T.over.grain;cl[0]=F[fo]*gr;cl[1]=F[fo+1]*gr;cl[2]=F[fo+2]*gr}}
      // (a road: its crown and loose sides stored, the land's colour through it by its climate, its edge ragged; its grade)
      const kg=(gy-Y)*w+((fx/r)|0),dg=DG.S[kg];if(!wet&&dg<shG){const sg=DG.Q[kg],rz=WY.RZ[sg*2]+(WY.RZ[sg*2+1]-WY.RZ[sg*2])*DG.T[kg];e=dg<0?rz:rz+(e-rz)*wsm(dg/shG);sw=0}
      const ds=DF.S[fi];
      if(!wet&&ds<RDR){const sg=DF.Q[fi],hwR=WY.RA[sg*6+4]*r;
        if(ds+(NT[((ay+13)&NM)*NN+((ax+57)&NM)]-.5)*2*edgeF<0){const rt=ds+hwR<hwR*.72?rd0:rd1,m=BM.mix[ci];cl[0]=rt[to]+(cl[0]-rt[to])*m;cl[1]=rt[to+1]+(cl[1]-rt[to+1])*m;cl[2]=rt[to+2]+(cl[2]-rt[to+2])*m}}
      LFF[fi]=wet?Math.max(0,Math.round(e*lh)-(riv?LP:0)):Math.max(0,Math.round((e+(Math.floor(e/SB)*SB-e)*sw)*lh));
      SF[fi]=sw;const s=shade?1+Math.max(-.16,Math.min(.12,(-dex-.6*dey)*lh*T.shade/r)):1;CO[o3]=cl[0]*s;CO[o3+1]=cl[1]*s;CO[o3+2]=cl[2]*s}
    if(!(fy&15))yield}
  /* the land drawn lifted, as terrainChunk's: column by column north to south, each top up the screen by its lift, the nearer over the
     farther; where the next px's top lies lower its south face fills down to it (a stored strip: earth, rock or sand; water falling
     white), the lip lit, the foot shaded */
  const out=new ImageData(W2,H2),O=out.data,DEPF=BF.DEPF.fill(-1),TOP=BF.TOP.fill(0),SH=[],SR=[],RM=T.rim,FC=T.face;
  for(let fx=0;fx<W2;fx++){const ax=X*r+fx;let first=-1;
    for(let fy=0;fy<HE2;fy++){const fi=fy*W2+fx,L=LFF[fi],wt=WK[fi],sy=fy-L,ci3=fi*3;
      if(sy>=0&&sy<H2){const o=(sy*W2+fx)*4;let s=1;const fp=fy>0?fi-W2:fi,fq=fy>1?fi-2*W2:fi;
        if(LFF[fp]>L+3&&!wt)s=.78;else if(LFF[fq]>L+3&&!wt)s=.9;
        else if(!wt){if(fp!==fi&&LFF[fp]<L-RM.drop&&!WK[fp])s=RM.north;else{const fw=fx>0?fi-1:fi,fe=fx<W2-1?fi+1:fi;if(fw!==fi&&LFF[fw]<L-RM.drop&&!WK[fw]||fe!==fi&&LFF[fe]<L-RM.drop&&!WK[fe])s=RM.side}}
        O[o]=CO[ci3]*s;O[o+1]=CO[ci3+1]*s;O[o+2]=CO[ci3+2]*s;O[o+3]=255;DEPF[sy*W2+fx]=fy;TOP[sy*W2+fx]=1;if(first<0)first=sy;
        if(wt===1&&(fx>0&&!WK[fi-1]||fx<W2-1&&!WK[fi+1]||fy>0&&!WK[fi-W2]||fy<HE2-1&&!WK[fi+W2])){SH.push(fx,sy,(nz(ax,fy)*1900)|0);SR.push(fy)}}
      if(fy+1>=HE2)continue;const fN=fi+W2,LN=LFF[fN],syN=fy+1-LN;if(syN<=sy+1)continue;const n=syN-sy-1,wetB=WK[fN];
      // (a small drop on smooth ground, or water onto water: no face, this top shading into the next)
      if(n<=3&&(SF[fi]<.5&&SF[fN]<.5||wt&&wetB)){const c2=fN*3;for(let dz=1;dz<=n;dz++){const yy=sy+dz;if(yy<0||yy>=H2)continue;const f=dz/(n+1),o=(yy*W2+fx)*4;
          O[o]=CO[ci3]+(CO[c2]-CO[ci3])*f;O[o+1]=CO[ci3+1]+(CO[c2+1]-CO[ci3+1])*f;O[o+2]=CO[ci3+2]+(CO[c2+2]-CO[ci3+2])*f;O[o+3]=255;DEPF[yy*W2+fx]=fy;TOP[yy*W2+fx]=1}continue}
      const ty=Math.floor((Y*r+fy)/R2),tx=Math.floor(ax/R2),cc=(ty-B0)*CA+tx-A0,ci=CK[cc]>>5,Q=PAL[ci],lv=L/lh,snowy=lv>=T.snow-1,rock=n>FC.rockN[1]*lh||lv>T.rock-.6||nz(ax+11,fy)<sst(n,FC.rockN[0]*lh,FC.rockN[1]*lh),sand=!rock&&lv<FC.sand[0];
      if(sy>=0&&sy<H2&&!wt){const o=(sy*W2+fx)*4;if(snowy){O[o]=242;O[o+1]=246;O[o+2]=252}else{O[o]=Math.min(255,O[o]*1.12);O[o+1]=Math.min(255,O[o+1]*1.12);O[o+2]=Math.min(255,O[o+2]*1.12)}}
      const ft=TILES.faceOf(ci,wt&&wetB?3:rock?1:sand?2:0),fall=wt&&wetB,ov=fall?0:Math.min(rock?FC.overRock:9,Math.floor(NT[((fy>>3)&NM)*NN+((ax>>1)&NM)]*(FC.over+1))),low=n<=FC.low?FC.lowK*(1-(n-2)/(2*FC.low)):0;
      for(let dz=1;dz<=n;dz++){const yy=sy+dz;if(yy<0)continue;if(yy>=H2)break;const zr=((L-dz)&63),q=(zr*PS+(ax&PM))*3,o=(yy*W2+fx)*4,f=dz/Math.max(1,n);
        if(dz<=ov){const k=FC.overK-.06*dz;O[o]=CO[ci3]*k;O[o+1]=CO[ci3+1]*k;O[o+2]=CO[ci3+2]*k;O[o+3]=255;DEPF[yy*W2+fx]=fy;TOP[yy*W2+fx]=0;continue}
        let k=1-FC.foot*f;if(wetB&&dz>=n-1&&!wt)k*=.72;
        O[o]=ft[q]*k;O[o+1]=ft[q+1]*k;O[o+2]=ft[q+2]*k;if(low>0){O[o]+=(CO[ci3]-O[o])*low;O[o+1]+=(CO[ci3+1]-O[o+1])*low;O[o+2]+=(CO[ci3+2]-O[o+2])*low}O[o+3]=255;DEPF[yy*W2+fx]=fy;TOP[yy*W2+fx]=0;
        if(snowy&&rock&&(zr%FC.band)<1&&nz(ax,yy)<.6){O[o]=Q.snow[1][0];O[o+1]=Q.snow[1][1];O[o+2]=Q.snow[1][2]}}}
    if(first>0){const o0=(first*W2+fx)*4;for(let yy=0;yy<first;yy++){const o=(yy*W2+fx)*4;O[o]=O[o0];O[o+1]=O[o0+1];O[o+2]=O[o0+2];O[o+3]=255}}
    if(!(fx&31))yield}
  rec.fcv=mkcv(W2,H2);rec.fcv.getContext('2d').putImageData(out,0,0);rec.fr=r;
  {const o=[];for(let k=0,j=0;k<SH.length;k+=3,j++)if(DEPF[SH[k+1]*W2+SH[k]]===SR[j])o.push(SH[k],SH[k+1],SH[k+2]);rec.shore=Int16Array.from(o);rec.flow=new Int16Array(0);rec.shoreCut=0;rec.flowCut=0}
  yield* tgRecords(rec,P,F,G,KP,X,Y,w,h,HE,x0,y0,ww,r,CS,WK,LFF,DEPF,TOP,RF,DF,bankF);BF.rec=null}
