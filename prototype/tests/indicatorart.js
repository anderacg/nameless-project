'use strict';
// Changing states preserve their information without the legacy pixel-art renderers.
window.RUN=async()=>{const {ok,exc,out}=Kit.report(),t=T;
 try{
  await Promise.all([...t.UI_ICON_SHEETS.map((_,i)=>t.uiAtlasImage(i).decode())]);
  const pixels=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data,
   hash=c=>{let h=0;for(const v of pixels(c))h=(h*31+v)|0;return h};
  for(const kind of ['eye','water','flag','arrow']){
   const c=t.uiIndicatorCanvas(kind,18,18,'#b8c7a1'),d=pixels(c);
   ok(c.width===72&&c.height===72&&d.some((v,i)=>i%4===3&&v>0)&&d.some((v,i)=>i%4===3&&v>0&&v<255),kind+': shaded artwork has high-resolution curved edges');
   ok(!d[3]&&!d[(c.width-1)*4+3]&&!d[d.length-1],kind+': no opaque square outside its silhouette');
  }
  for(const kind of ['eye','water'])ok(new Set([0,.25,.5,.75,1].map(level=>hash(t.uiIndicatorCanvas(kind,18,18,'#b8c7a1',level)))).size===5,kind+': all five exposure/fill states remain visually distinct');
  const kinds=['stand','fall','squash','home','village','town','city','fort','castle','outpost','boss','cave','camp','ruin','shrine','crypt','quest','report','search','rumor'];
  ok(new Set(kinds.map(k=>hash(t.wuiArrow(k,'#d6b052')))).size===kinds.length,'travel poses, settlement types and landmarks each have distinct artwork');
  const blue=t.WUI_K.col.enc;
  ok(hash(t.wuiArrow('encounter',blue))===hash(t.wuiArrow('rumor',blue))&&hash(t.wuiArrow('encounter',blue))!==hash(t.wuiArrow('rumor',t.RUMOUR_COL)),
    'encounters reuse the rumor silhouette with a blue inset');
  ok(t.mapObjectGlyph({mapKind:'monster',id:'dragon'})==='boss'&&t.mapObjectGlyph({mapKind:'monster',id:'wolf',campaignStage:'trial'})==='boss'&&
    !t.mapObjectGlyph({mapKind:'monster',id:'wolf'})&&t.mapObjectGlyph({mapKind:'site',type:'cave'})==='cave','only mythic and scripted boss targets get the crest');
  {const c=t.wuiArrow('boss',t.MAP_BOSS_COL),d=pixels(c),a=(x,y)=>d[(Math.floor(y)*c.width+Math.floor(x))*4+3];
   ok(c.width===t.WUI_PIN.w*t.WUI_PIN.density&&c.k===1/t.WUI_PIN.density&&c.cx===t.WUI_PIN.w/2,'a mark: a pin '+t.WUI_PIN.w+' game px wide, at '+t.WUI_PIN.density+' px each');
   ok(a(1,1)===0&&a(c.width-2,1)===0&&a(c.width/2,c.height*.5)===255&&a(c.width/2,c.height*.9)>0,'solid silhouette and a pointed foot on transparent pixels');}
  {const H=t.wuiMarkerHeight;ok(H(320,640)===20&&H(1440,900)===30&&H(390,844)===H(844,390),'marker limits follow the short screen edge, with matching portrait and landscape sizing');
   const c=t.wuiArrow('encounter','#58a0e0'),g=t.ctx,r=t.cv.clientWidth/t.cv.width,old=g.drawImage,draws=[];g.save();
   try{g.drawImage=function(pic,...a){if(pic===c)draws.push(a);return old.call(this,pic,...a)};
    for(const z of [.05,1,40]){g.setTransform(z,0,0,z,0,0);const scale=t.wuiMarkerScale(c),css=c.markHeight*z*r*scale;t.wuiPut(c,100,80,c.cx,c.tip);const a=draws.at(-1),k=a[2]/(c.width*c.k);
     ok(css>=t.WUI_MARK.min*t.WUI_MARK.zoomMin-.01&&css<=t.WUI_MARK.max+.01&&Math.abs(a[0]+c.cx*k-100)<.001&&Math.abs(a[1]+c.tip*k-80)<.001,'zoom '+z+': pin remains readable, bounded and anchored to its target')}
   }finally{g.drawImage=old;g.restore()}
  }
  // the leaders' name plates (the owner, 2026-12-02: "font should scale and not too large"): min..max CSS px at any zoom, kept, laid and let go
  {const N=t.NAME_PLATE,g=t.ctx,cv=t.cv,r=cv.clientWidth&&cv.width?cv.clientWidth/cv.width:1;N.q.length=0;g.save();
   try{g.setTransform(40,0,0,40,0,0);t.namePlate('Hagga Mudjaw',1,5,5,'#c44');g.setTransform(.05,0,0,.05,0,0);t.namePlate('Hagga Mudjaw',1,5,5,'#c44');g.setTransform(2,0,0,2,0,0);t.namePlate('Hagga Mudjaw',12,5,5,'#c44')}finally{g.restore()}
   const [big,small,mid]=N.q.map(q=>q.S*r);ok(Math.abs(big-N.max)<=r&&Math.abs(small-N.min)<=r&&mid>=N.min-r&&mid<=N.max+r,'a plate\'s font: '+N.max+' CSS px close in, '+N.min+' far out ('+big.toFixed(1)+', '+small.toFixed(1)+', '+mid.toFixed(1)+')');
   const p1=t.namePlatePic('Hagga Mudjaw',1,'#c44',N.q[0].S);ok(p1===t.namePlatePic('Hagga Mudjaw',1,'#c44',N.q[0].S)&&p1.width>p1.height*3&&pixels(p1).some((v,i)=>i%4===3&&v===255),'painted once, a plate wider than tall');
   t.namePlates();ok(N.q.length===0,'laid over the fight, its queue let go');}
  const rank=new Image();rank.src=t.badgeSrc('steel',3);await rank.decode();ok(rank.width===96&&rank.height===104&&rank.src!==t.badgeSrc('steel',4)&&rank.src!==t.badgeSrc('gold',3),'rank shield preserves metal and chevron differences at high resolution');
  await t.uiAtlasImage(t.UI_ILLUSTRATIONS.castle[4]).decode();const c=document.createElement('canvas');c.width=c.height=100;const g=c.getContext('2d');t.uiCanvasMarker(g,'castle',100,100);const px=pixels(c);
  ok(px[3]===0&&px[(50*100+50)*4+3]>0,'a holding\'s castle badge renders the shared painted artwork, round (its corner clear)');
  const ready=window.uiIconReady;
  try{window.uiIconReady=()=>false;t.WUIP.delete('x');ok(t.wuiSwords()===null,'cold attack marker waits for its local painting without a pixel-art fallback');}
  finally{window.uiIconReady=ready}
  ok(!!t.wuiSwords()?.uiIcon,'attack marker appears once its local illustration is ready');
 }catch(e){exc(e)}finally{out()}
};
