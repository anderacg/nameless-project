'use strict';
// A building's ground holds against the shore (the owner, 2026-11-29, a house at a lake's edge with the water under its corner: "make
// sure there's no bug collapse between water and lands"; gfx/worldterrain.js heldT, heldN, calm; data/world.js WORLD_TERRAIN.shore
// hold, calm): the sea's and the lakes' shore is a curve wandering shore.warp px either side of the tiles' edge, and it ran under
// the buildings on the land tiles by the water (24 of seed 1's first 60 lots by water, a house 30% of its ground). Now no px of a
// building's own tile is painted the sea's or a lake's water, and the water is still there beside it.
Kit.suite(({ok,info})=>{const t=T,G=t.G,TILE=t.TILE,MW=t.MW,MH=t.MH,SH=t.WORLD_TERRAIN.shore;
 Kit.begin('soldier',1);Kit.clear();Kit.world();G.mode='world';G.modal=false;
 const water=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&t.tAt(x,y)===t.T_WATER,open=(x,y)=>water(x,y)&&!(t.WM.river[y*MW+x]&3),L=[];
 // (the built lots with the sea's or a lake's water on a tile beside their box, none of their own tiles water)
 for(const h of t.TOWNS)for(const l of h.lots||[]){if(l.st&&l.st!=='built')continue;let by=0,own=0;for(let j=-1;j<=l.n;j++)for(let i=-1;i<=l.n;i++){const inn=i>=0&&j>=0&&i<l.n&&j<l.n;if(inn?water(l.x+i,l.y+j):open(l.x+i,l.y+j))inn?own++:by++}
   if(by&&!own&&t.occAt(l.x,l.y))L.push({h,l})}
 const pick=L.slice(0,10);let wet=0,px=0,beside=0,painted=0;const rows=[];
 for(const {h,l} of pick){const cx=(l.x+l.n/2)*TILE,cy=(l.y+l.n/2)*TILE;Kit.goTo(cx,cy+30);for(let i=0;i<80;i++){t.drawWorld();t.WorldArt.step(60)}
   const c=t.WorldArt.chunks.get(Math.floor(cy/t.CHUNK)*t.WorldArt.cols+Math.floor(cx/t.CHUNK));if(!c||!c.wet)continue;painted++;let w=0;
   for(let y=l.y*TILE;y<(l.y+l.n)*TILE;y++)for(let x=l.x*TILE;x<(l.x+l.n)*TILE;x++){px++;if(t.drawnWater(x,y)===1)w++}
   // (the water by it still painted: within a tile and a half of its box)
   let near=0;for(let y=(l.y-1.5)*TILE;y<(l.y+l.n+1.5)*TILE;y+=2)for(let x=(l.x-1.5)*TILE;x<(l.x+l.n+1.5)*TILE;x+=2)if(t.drawnWater(x,y)===1)near++;
   wet+=w;if(near)beside++;if(w)rows.push(h.name+' '+l.k+' '+l.x+','+l.y+': '+w+' px')}
 ok(SH.hold>1&&SH.calm>0&&SH.calm<=1,'a building\'s tile weighs '+SH.hold+' as land in the shore\'s field, the shore\'s wandering calmed by '+SH.calm+' about it');
 ok(L.length>0&&painted>=Math.min(5,pick.length),'buildings by the sea or a lake on seed 1: '+L.length+' ('+painted+' of the first '+pick.length+' painted and checked)');
 ok(wet===0,'no px of a building\'s own ground is painted the sea\'s or a lake\'s water ('+wet+' of '+px+' px'+(rows.length?': '+rows.slice(0,4).join('; '):'')+')');
 ok(beside>=Math.ceil(painted*.7),'and the water is still there beside them ('+beside+' of '+painted+' with it within a tile and a half)');
});
