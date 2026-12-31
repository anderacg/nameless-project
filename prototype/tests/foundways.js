'use strict';
// The ways found are remembered (the owner, 2026-12-31: "Can we optimize the path finding etc. like remember the used roads or paths";
// world/router.js FoundWays, findPath): the same trip again, and one begun on a way already found to the same goal, take it without a
// search, no dearer than one looked for afresh; a tile shut on it since, the ways changed or other rules (no swimming), and it is looked for again.
Kit.suite(({ok,info})=>{const t=T,ev=(0,eval),TL=t.TILE,MW=t.MW,MH=t.MH,F=t.FoundWays;Kit.begin('soldier',1);const R=t.seeded(5),J=JSON.stringify,mid=k=>t.wayCentre(k);
 const trips=[];for(let k=0;k<600&&trips.length<60;k++){const w=t.TOWNS[Math.floor(R()*t.TOWNS.length)],x0=w.x+(R()-.5)*50*TL,y0=w.y+(R()-.5)*50*TL,x1=x0+(R()-.5)*70*TL,y1=y0+(R()-.5)*70*TL;if([x0,x1].some(v=>v<0||v>=MW*TL)||[y0,y1].some(v=>v<0||v>=MH*TL))continue;
  F.at.clear();const p=t.findPath(x0,y0,x1,y1);if(p&&p.length>12)trips.push([x0,y0,x1,y1,p])}
 ok(trips.length===60,'60 trips found');
 let same=0,rest=0,dear=0,ms=0,ms2=0,searched=0;
 for(const [x0,y0,x1,y1,p] of trips){F.at.clear();const a=performance.now();t.findPath(x0,y0,x1,y1);const b=performance.now(),n=F.searches,q=t.findPath(x0,y0,x1,y1);ms2+=performance.now()-b;ms+=b-a;if(J(q)===J(p))same++;
  q.length=0;const i=p.length>>1,[mx,my]=mid(p[i]),u=t.findPath(mx,my,x1,y1);if(J(u)===J(p.slice(i+1)))rest++;searched+=F.searches-n;
  F.at.clear();const v=t.findPath(mx,my,x1,y1);if(t.wayCost(p[i],u)>t.wayCost(p[i],v)*1.02+1e-9)dear++}
 info('a search '+(ms/60).toFixed(3)+' ms, a remembered way '+(ms2/60).toFixed(4)+' ms');
 ok(same===60&&rest===60&&!searched,'the same trip again is the same way, and one begun half-way along it the rest of it, no search made ('+same+', '+rest+', '+searched+')');
 ok(!dear,'the rest of a way found is no dearer than one looked for from there ('+dear+' over 2%)');
 // (a tile shut on it; the ways changed; other rules; none found)
 {const [x0,y0,x1,y1,p]=trips.find(q=>q[4].length>20&&!t.bridgeSide(q[4][8])),k=p[8];F.at.clear();t.findPath(x0,y0,x1,y1);const had=ev('SHUT');if(!had)ev('SHUT=new Uint8Array(MW*MH)');const S=ev('SHUT'),was=S[k];let q;try{S[k]|=1;q=t.findPath(x0,y0,x1,y1)}finally{S[k]=was;if(!had)ev('SHUT=null')}
  ok(!q||!q.includes(k),'a tile shut on it since: another way is found round it');
  F.at.clear();t.findPath(x0,y0,x1,y1);let n=F.searches;t.findPath(x0,y0,x1,y1);const kept=F.searches===n;ev('WAYV++');t.findPath(x0,y0,x1,y1);ok(kept&&F.searches===n+1,'the ways changed: all are forgotten, and looked for again');
  n=F.searches;ev('WAY_NOSWIM=true');try{t.findPath(x0,y0,x1,y1)}finally{ev('WAY_NOSWIM=false')}ok(F.searches===n+1,'one who cannot swim does not take a swimmer’s way: his own is looked for')}
 {const T0=t.TOWNS[0];let i=-1;for(let k=0;k<MW*MH;k++)if(!t.walkTile(k)&&t.tiles[k]!==t.T_MOUNT){i=k;break}
  if(i>=0){const n=F.searches,[x,y]=mid(i);t.findPath(T0.x,T0.y+20,x,y);ok(F.searches===n,'a goal none may stand on: no way at once, none searched')}else ok(true,'no such goal in this world')}
 {const keep=t.WAY.kept;F.at.clear();for(let k=0;k<keep+20;k++)F.put('k'+k,1,false,[2,3]);ok(F.at.size===keep,'at most '+keep+' goals are kept');F.at.clear()}
});
