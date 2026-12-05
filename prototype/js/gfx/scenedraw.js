'use strict';
/* ---------- drawing the walkable scenes (their rules: scene/scene.js): the place painted once, then people, labels and light each frame, zoomed in ---------- */
// sceneCv(S) paints the ground, streets, walls, water, buildings and decorations into one canvas (kept on S); drawScene
// draws its view around you at SCENE_ZOOM, the people sorted by depth, a mark over everyone who keeps a shop, the name of
// whoever is near and how to talk to them, and the night with lit windows.
function sceneCv(S){
  const ready=Object.values(SCENE_ROLES).every(r=>uiIconReady(r.icon));if(S.cv&&S.iconArt===ready)return S.cv;S.iconArt=ready;const W=S.W,H=S.H,G0=SCENE_GROUND[S.clim]||SCENE_GROUND.grass,ST0=SCENE_STYLE[S.style]||SCENE_STYLE.human;S.lights=[];
  return S.cv=mkc(W*TILE,H*TILE,g=>{
    const r=(c,x,y,w,h)=>rect(g,c,x,y,w||1,h||1),n=(x,y,k)=>hs(x,y,S.seed*31+k);
    // ground and speckles
    r(G0[0],0,0,W*TILE,H*TILE);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=sceneAt(S,x,y),px=x*TILE,py=y*TILE;
      if(v===S_GROUND||v===S_SOLID){for(let k=0;k<5;k++)r(n(x,y,k)<.5?G0[1]:G0[2],px+Math.floor(n(x,y,k+9)*15),py+Math.floor(n(x,y,k+19)*15),1+(k&1),1)}
      if(v===S_PATH){r('#8f8474',px,py,TILE,TILE);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const s=n(x*4+i,y*4+j,3);r(s<.33?'#a39886':s<.66?'#9a8f7e':'#8a7f6e',px+i*4,py+j*4,3,3)}}
      if(v===S_WATER){r('#3a6a9a',px,py,TILE,TILE);if(n(x,y,7)<.5)r('#5a8aba',px+Math.floor(n(x,y,8)*10),py+Math.floor(n(x,y,9)*14),5,1)}
      if(v===S_PIER){r('#3a6a9a',px,py,TILE,TILE);r('#8a6a3a',px,py+1,TILE,TILE-2);for(let i=0;i<TILE;i+=4)r('#6a4a2a',px+i,py+1,1,TILE-2)}}
    // walls: stone, a palisade, or a fence, on every tile of its ring (scene/settlement.js: the gates' tiles open); its towers
    const wl=S.wall,wc=wl>=2?'#8a8e98':'#7a5a32',wd=wl>=2?'#5a5e68':'#4a3420',RG=S.lay.ring;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!RG[y*W+x])continue;const px=x*TILE,py=y*TILE;
      if(!wl){r('#7a5a32',px,py+10,TILE,2);r('#5a3a20',px+2,py+6,2,8);r('#5a3a20',px+10,py+6,2,8)}
      else if(wl===1){for(let i=0;i<TILE;i+=4){r(wc,px+i,py+2,3,13);r(wd,px+i+2,py+2,1,13);r('#9a7a4a',px+i,py+1,3,2)}}
      else{r(wc,px,py+2,TILE,13);r(wd,px,py+14,TILE,1);for(let i=0;i<TILE;i+=8)r('#a8acb6',px+i,py,5,3);r(wd,px+4,py+7,6,1)}}
    for(const q of S.lay.towers){const px=q.x*TILE-2,py=q.y*TILE-8;r('rgba(10,12,18,.3)',px+2,py+22,20,3);r(wc,px,py+4,20,20);r(wd,px,py+21,20,3);r(wd,px+19,py+4,1,20);
      if(wl>=2){for(let i=0;i<20;i+=8)r('#a8acb6',px+i,py,5,5);r('#2a2e38',px+9,py+10,2,6)}else{r('#9a7a4a',px-1,py+2,22,3);for(let i=1;i<20;i+=4)r(wd,px+i,py+5,1,16)}
      if(q.gate)S.lights.push({x:px+10,y:py+10,r:12})}
    // (what an assault left, not yet mended (scene/settlement.js Scars): the gate stormed without its doors, splinters in its mouth;
    // rubble where its wall was brought down, either hand of it)
    {const sc=Scars.of(townBy(S.ref)),gq=sc&&S.gates.find(q=>q.side===sc.side),L=S.lay,rub=(x,y)=>{const px=x*TILE,py=y*TILE;r(G0[0],px,py,TILE,TILE);for(let k=0;k<7;k++)r(k%2?wc:wd,px+Math.floor(n(x,y,40+k)*12),py+3+Math.floor(n(x,y,50+k)*10),3+(k%3),2+(k%2))};
      if(gq){if(sc.gate)for(let k=0;k<9;k++)r(k%2?'#6a4a2a':'#3a2614',gq.x*TILE+Math.floor(n(gq.x,k,61)*(gq.w*TILE-6)),gq.y*TILE+Math.floor(n(gq.y,k,62)*(gq.h*TILE-3)),5+(k%3),2);
        for(let k=0;k<sc.holes;k++){const a=gq.a+(k%2?-1:1)*(4+3*(k>>1)),[x,y]=L.edge(gq.side,a,1);if(L.ring[y*W+x]&&!L.towers.some(q=>q.x===x&&q.y===y)){rub(x,y);const [x2,y2]=L.edge(gq.side,a+1,1);if(L.ring[y2*W+x2])rub(x2,y2)}}}}
    // decorations under the buildings' line
    for(const d of S.deco){const px=d.x*TILE,py=d.y*TILE;
      if(d.k==='well'){r('#6a6e78',px+1,py+6,14,9);r('#8a8e98',px+1,py+6,14,2);r('#2a4a6a',px+3,py+8,10,3);r('#5a3a20',px+2,py-2,1,8);r('#5a3a20',px+13,py-2,1,8);r('#8a3d2d',px,py-4,16,3)}
      if(d.k==='lamp'){r('#3a3a40',px+7,py+3,2,12);r('#e8c060',px+6,py+1,4,3);S.lights.push({x:px+8,y:py+2,r:10})}
      if(d.k==='stall'){const aw=['#c84a3a','#3a74c8','#c8a03a','#4a9a4a'][d.v%4];r('#6a4a2a',px+2,py+6,28,9);r('#8a6a3a',px+2,py+6,28,2);r(aw,px,py-1,32,6);for(let i=0;i<32;i+=6)r('#f0ece0',px+i,py-1,3,6);r('#6a4a2a',px+1,py+4,1,11);r('#6a4a2a',px+30,py+4,1,11);
        for(let i=0;i<4;i++)r(['#c8a03a','#e05a3a','#78c474','#e8e4d0'][(d.v+i)%4],px+5+i*6,py+7,4,3)}
      // (a field: tilled rows, its crop by its draw)
      if(d.k==='field'){const c=[['#b89a4a','#d8c060'],['#6a8a3a','#8aa84a'],['#8a6a3a','#a8884a']][d.v%3];r('#6a5234',px,py,d.w*TILE,d.h*TILE);for(let j=1;j<d.h*TILE-1;j+=4){r(c[0],px+1,py+j,d.w*TILE-2,2);for(let i=2;i<d.w*TILE-2;i+=5)r(c[1],px+i,py+j,2,1)}}
      // (a tree: the battlefield's small one of the climate's species (engine/ground.js PX.smallTree), its shadow to the lower right)
      if(d.k==='tree'){const P=PX.GROUND_PAL[S.clim]||PX.GROUND_PAL.grass,sp=P.species.length?P.species[d.v%P.species.length][0]:'palm';g.drawImage(PX.battleShadow(14),px+5,py+11);g.drawImage(PX.smallTree(PX.GROUND_PAL[S.clim]?S.clim:'grass',sp,d.v%3),px,py)}}
    // the pier's boat
    if(S.pier){const px=(S.pier.x+3)*TILE,py=(S.pier.y+2)*TILE+2;r('#6a4a2a',px,py,24,6);r('#8a6a3a',px+2,py,20,2);r('#e8e4d0',px+10,py-14,1,14);r('#e8e4d0',px+11,py-12,8,9)}
    // buildings: each one's ground and shadow here, its picture standing (drawScene: sorted with the people by its feet)
    for(const b of S.blds)sceneBld(g,S,b);
  });
}
/* one building: its holding's builders' model (engine/buildmodels.js PX.buildingModel, as the map's and the siege's are), b.n px
   across, its feet on its footprint's south edge; kept on it (b.pic at b.px, b.py); a lit doorway by night */
function sceneBld(g,S,b){let m=null;try{m=PX.buildingModel({type:b.type,people:'human',culture:S.cul,seed:(S.seed+b.x+b.y*7)%4,yaw:0,env:S.clim||'grass',snow:S.clim==='frost'})}catch(e){m=null}
  const n=b.n,X=Math.round(b.x*TILE+b.w*TILE/2-n/2),Y=(b.y+b.h)*TILE-n;b.px=X;b.py=Y;b.pic=null;if(!m||!m.img)return rect(g,'#6a4a2a',b.x*TILE,b.y*TILE,b.w*TILE,b.h*TILE);
  b.pic=mkc(n,n,q=>{q.imageSmoothingEnabled=false;q.drawImage(m.img,0,0,n,n);if(m.snow&&m.snow.img)q.drawImage(m.snow.img,0,0,n,n)});
  g.save();g.imageSmoothingEnabled=false;if(m.shadow)g.drawImage(m.shadow,X,Y,n,n);if(m.ground)g.drawImage(m.ground,X,Y,n,n);g.restore();
  S.lights.push({x:(b.door[0]+.5)*TILE,y:b.door[1]*TILE-4,r:10})}
// tiny 3x3 marks for signs and the markers over people
function signIcon(g,name,x,y,col){uiCanvasIcon(g,name,x-1,y-1,5,5)}
function sceneServiceIcon(g,name,x,y){g.save();g.translate(x,y);uiCanvasMarker(g,name,9,9);g.restore()}
// townsfolk and the people who work in town, in their own clothes (no weapons): a seeded look per person, with the trade's
// clothes and tools for a role. pose: 0-1 standing, 2-5 walking, like unitSprite
// a townsperson: the template figure in its trade's clothes (people.js), walking or standing
function personSprite(look,race,v,pose){
  const k='ps'+look+race+v+'p'+pose+(DRESS.clim||'');if(spr[k])return spr[k];
  return spr[k]=cellOf(peopleSprite(folkLook(look,race,v),pose));
}
// (the same person at a chore: a tool in his hand (people.js WPN), a load on his back (LOADS); neither: as he is. A camp's
// people at their chores: world/encampments.js CampFolk.draw)
function personAt(look,race,v,pose,tool,load){if(!tool&&!load)return personSprite(look,race,v,pose);const k='pa'+look+race+v+'p'+pose+(tool||'')+'|'+(load||'')+(DRESS.clim||'');
  return spr[k]||(spr[k]=cellOf(peopleSprite({...folkLook(look,race,v),weapon:tool||null,shield:null,load:load||null},pose)))}
function drawScene(){
  const S=G.scene;if(!S)return;const Z=SCENE_ZOOM,c=sceneCv(S),cam=sceneCam(S),p=S.p,now=performance.now();
  ctx.fillStyle='#0b0d14';ctx.fillRect(0,0,VW,VH);
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.scale(Z,Z);ctx.translate(-cam.x,-cam.y);ctx.drawImage(c,0,0);
  const T0=townBy(S.ref),race=T0.races[0],ents=[...S.npcs,...S.folk,p,...S.blds.filter(b=>b.pic).map(b=>({bld:b,y:(b.y+b.h)*TILE-1}))].sort((a,b)=>a.y-b.y);DRESS.clim=dressClimAt(T0.x,T0.y);// (its folk in their land's clothes: sprites.js DRESS; back to none at the end)
  for(const o of ents){if(o.bld){ctx.drawImage(o.bld.pic,o.bld.px,o.bld.py);continue}const hero=o===p,look=o.role?SCENE_ROLES[o.role].look:o.guard||o.lord?'guard':'folk',pose=o.moving?2+Math.floor((hero?p.t:o.t)*8)%4:Math.floor(now/600+(o.ph||0))%2;
    const s=hero?unitSprite('hero',0,true,0,pose):look==='guard'?unitSprite(RACES[o.race||race].melee,0,false,o.role?1:o.lord?0:3,pose):personSprite(look,o.race||race,o.v||(o.role||'').length,pose);
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(Math.round(o.x-5),Math.round(o.y-1),10,2);
    ctx.save();ctx.translate(Math.round(o.x),Math.round(o.y));if((o.dir||1)<0)ctx.scale(-1,1);ctx.drawImage(s,-Math.floor(s.width/2),-s.height+2);ctx.restore();
    if(o.lord){const bx=Math.round(o.x)-4,by=Math.round(o.y)-26+(Math.floor(now/500+o.ph)%2);sceneServiceIcon(ctx,'crown',bx-1,by-1)}
    if(o.role&&!o.guard){const R=SCENE_ROLES[o.role],bx=Math.round(o.x)-4,by=Math.round(o.y)-26+(Math.floor(now/500+o.ph)%2);sceneServiceIcon(ctx,R.icon,bx-1,by-1)}}
  DRESS.clim=null;
  if(GRID.on)drawGrid(cam.x,cam.y,VW/Z,VH/Z,0,0,1/Z);
  // night: the dark, and warm light from windows and lamps
  const dk=darkness();if(dk>0){ctx.fillStyle='rgba(10,14,50,'+(dk*.55).toFixed(3)+')';ctx.fillRect(cam.x,cam.y,VW/Z,VH/Z);
    ctx.globalCompositeOperation='lighter';
    for(const l of S.lights){const c=l.col||'255,190,90',gr=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r);gr.addColorStop(0,'rgba('+c+','+(dk*.5).toFixed(3)+')');gr.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=gr;ctx.fillRect(l.x-l.r,l.y-l.r,l.r*2,l.r*2)}
    ctx.globalCompositeOperation='source-over'}
  ctx.restore();
  // who is near, and how to talk to them
  const n=!G.modal&&sceneNear(S);
  const nameOf=o=>o.role?SCENE_ROLES[o.role].n:o.lord?lordName(W.lords.find(x=>x.id===o.lord)):'';
  for(const o of S.npcs)if((o.role||o.lord)&&Math.hypot(o.x-p.x,o.y-p.y)<70)txt(nameOf(o),Math.round((o.x-cam.x)*Z),Math.round((o.y-cam.y)*Z)-58,o===n?'#ffe08a':'#e4e0cf','center');
  txt(S.ref,6,14,'#e8b94a');
  if(n){const lab=n.folk?'Talk':n.guard?'Talk to the guard':n.lord?'Talk to '+nameOf(n):'Talk to the '+SCENE_ROLES[n.role].n.toLowerCase()+(SCENE_ROLES[n.role].tab?' ('+(townTabs(townBy(S.ref)).find(x=>x[0]===SCENE_ROLES[n.role].tab)||['',''])[1]+')':'');
    ctx.fillStyle='rgba(11,13,20,.8)';ctx.fillRect(VW/2-130,VH-26,260,18);txt('E, '+lab,VW/2,VH-13,'#ffe08a','center')}
  else if(GUIDE.on&&S.gates.some(q=>Math.hypot((q.x+q.w/2)*TILE-p.x,(q.y+q.h/2)*TILE-p.y)<5*TILE))txt('Walk out of the gate to leave',VW/2,VH-13,'#c8c2ae','center');
}
