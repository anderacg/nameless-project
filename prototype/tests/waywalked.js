'use strict';
// The way drawn ahead of you is the way your band walks (the owner, 2026-12-31: "the ghost path preview is not match with the actual
// path"; gfx/worldui.js wuiWay, world/router.js Router.course, march.js marchAtGuide). Trips over the land, short and long, plain and
// by road, a few men and a company: the way as drawn at the click against each step of the band's guide after it, the furthest px
// between them; and how often the way was laid again on the walk. Before: over 6 px off on 50 trips of 56, laid again up to 45 times a trip.
Kit.suite(({ok,info})=>{const t=T,TL=t.TILE,G=()=>t.G;
 const seg=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,q=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0;return Math.hypot(px-ax-dx*q,py-ay-dy*q)};
 const off=(w,x,y)=>{let b=1e9;for(let i=1;i<w.n;i++)b=Math.min(b,seg(x,y,w.X[i-1],w.Y[i-1],w.X[i],w.Y[i]));return b};
 const good=p=>{const x=Math.floor(p.x/TL),y=Math.floor(p.y/TL);return x>2&&y>2&&x<t.MW-3&&y<t.MH-3&&t.passable(t.terrAt(p.x,p.y))&&t.terrAt(p.x,p.y)!==t.T_FORD&&!t.lotOf(x,y)&&!t.TownWall.at(x,y)};
 // [who, how many, by road, the most px off a trip, the most trips past 8 px]
 for(const [name,n,road,most,few] of [['4 men',4,0,8,0],['4 men by road',4,1,8,0],['60 men',60,0,24,2],['60 men by road',60,1,24,2]]){Kit.begin('soldier',1);const R=t.seeded(77),rows=[];
  for(let k=0,tries=0;k<7&&tries<400;tries++){const a=t.TOWNS[Math.floor(R()*t.TOWNS.length)],an=R()*6.283,d=(6+R()*12)*TL,A={x:a.x+Math.cos(an)*d,y:a.y+Math.sin(an)*d},far=[12,28,55][k%3]*TL,b=R()*6.283,B={x:A.x+Math.cos(b)*far,y:A.y+Math.sin(b)*far};
   if(!good(A)||!good(B)||!t.Router.reach(A,B))continue;k++;
   Kit.clear();Kit.world({encCool:99});G().quietEvents=true;t.setSpeed(1);const P=t.P;P.troops={hum_levy:n};P.bsta=100;P.byRoad=!!road;G().lastTown=null;t.MARCH_ARMIES.delete(P);Kit.goTo(A.x,A.y);P.tx=null;for(let i=0;i<20;i++)t.updateWorld(.05);
   P.tx=B.x;P.ty=B.y;P.stuck=0;G().chase=null;G().byRoad=null;t.WUI.way=null;t.WUI.dest=null;t.wuiSync(performance.now());
   let w=t.WUI.way,laid=0,mx=0;const w0=w;
   for(let i=0;i<3500&&P.tx!=null&&G().mode==='world';i++){t.updateWorld(.05);G().encCool=99;t.wuiSync(performance.now());if(t.WUI.way&&t.WUI.way!==w){w=t.WUI.way;laid++}mx=Math.max(mx,t.marchAtGuide(P,()=>off(w0,P.x,P.y)))}
   rows.push({mx,laid,ok:w0.ok,met:G().mode!=='world'})}
  t.P.byRoad=false;const past=rows.filter(r=>r.mx>8).length,far=Math.max(...rows.map(r=>r.mx)),laid=Math.max(...rows.map(r=>r.laid));
  info(name+': '+rows.map(r=>r.mx.toFixed(0)+'px/'+r.laid+(r.met?' (met someone)':'')).join(', '));
  ok(rows.length===7&&rows.every(r=>r.ok)&&far<=most&&past<=few,name+': the way walked is the way drawn at the click, at most '+far.toFixed(0)+' px off it ('+past+' of '+rows.length+' trips past 8 px)');
  ok(laid<=3,name+': laid again at most '+laid+' times on the walk')}
 // (the same rules: a band that cannot swim is not drawn swimming, and nothing is changed by the asking)
 {const P=t.P,f=(0,eval)('[WAY_FOOT,WAY_NOSWIM,WAY_CLIMB,WAY_FLY].join()'),x=P.x,y=P.y;t.heroCourse(P.x+300,P.y+40);ok((0,eval)('[WAY_FOOT,WAY_NOSWIM,WAY_CLIMB,WAY_FLY].join()')===f&&P.x===x&&P.y===y,'asking for the way ahead moves nobody and leaves the rules as they were')}
});
