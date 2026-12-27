'use strict';
/* ---------- a big camp's guard (the owner, 2026-12-27: "make a realistic display where your army will require to stay military camp ...
   Some of them may display as guards or patrol around that stayed area"; doc/UNIT_REST_DESIGN.md §12) ----------
   A camp of CAMP_GUARD.from men and more (yours, yours by a holding's gate, a lord's or a companion's there) sets sentries past its
   tents, in pairs looking out, more the bigger it is; one of patrol.from and more has two men besides walking round it, standing a
   while on every side of it (there and back where rock or water bars the way round). One of each pair has a torch after dark. They
   are the army's own men on foot, others than those by the fire (campsite.js folkOf) and at drill (drill.js); by a lord's camp a tap on one is a tap
   on him. None till the fire burns, nor while a fight has the camp. Drawn only, never saved, no chance drawn; numbers: data/wallwatch.js CAMP_GUARD ---------- */
class CampGuard{
  static lay=new Map();
  // (camp c's guard, its tents L: {men: the sentries, walk: the patrol's round, or null}; null: none. Kept while the camp and its men are the same)
  static of(c,L){const X=CAMP_GUARD,o=c.o||P,A=X.on&&REST.on&&c.folk&&WORLD_BATTLE.on&&!fightHolds(o)?MarchArmy.of(o):null;if(!A)return null;A.sync();
    const folk=CampSite.folkOf(c,L),drill=Drill.of(c,L),M=this.lay.get(c.key),sig=c.x+','+c.y+'|'+L.length;if(M&&M.sig===sig&&M.folk===folk&&M.drill===drill&&M.rows===marchRows(o)&&M.A===A&&M.only===c.only)return M.g;
    const men=CampSite.those(A,o,c.only).filter(u=>!u.character),busy=new Set([...folk,...drill?.men||[]].map(u=>u.id)),free=men.filter(u=>!busy.has(u.id));free.sort((a,b)=>!!ST[a.type]?.mounted-!!ST[b.type]?.mounted);
    const g=men.length>=X.from&&free.length>1?this.make(c,L,men.length,free,drill):null;this.lay.set(c.key,{sig,folk,drill,rows:marchRows(o),A,only:c.only,g});return g}
  static make(c,L,n,free,drill){const X=CAMP_GUARD,W=X.patrol,r=Math.max(CAMP_SITE.ring,...L.map(q=>Math.hypot(q.x-c.x,(q.y-c.y)/CAMP_SITE.squash))),things=[...Picket.of(c,L).flatMap(l=>l.mounts),...drill?.props||[]];
    const far=(P,x,y,d)=>P.every(p=>Math.hypot(p.x-x,p.y-y)>=d),open=(x,y)=>walkAt(x,y)&&!FootGrid.at(x,y)&&!WorldGround.stream(x-1,y-1,x+1,y+1)&&far(L,x,y,X.clear[0])&&far(things,x,y,X.clear[1]),at=(a,r)=>({x:Math.round(c.x+Math.cos(a)*r),y:Math.round(c.y+Math.sin(a)*r*CAMP_SITE.squash),a});
    const men=[],pairs=Math.min(X.most,Math.max(2,2*Math.round(n/X.per/2)),free.length)>>1,who=(u,x,y,dir,lit)=>({...u,x,y,dir,tg:null,walking:false,walk:0,gateAt:0,out:false,afoot:true,stance:'',guard:u,brand:lit});
    // (each pair on its own side, the first before the fire: the nearest way round to it where both can stand, off the roads and the
    //  lots; else a little farther out)
    const post=s=>open(s.x,s.y)&&!lotOf(Math.floor(s.x/TILE),Math.floor(s.y/TILE))&&(RoadBand.at(s.x,s.y)&63)<CAMP_SITE.road*63&&far(men,s.x,s.y,X.pair*2);
    for(let j=0;j<pairs;j++)for(let i=0;i<X.ways*X.out.length;i++){const a=Math.PI/2+(j/pairs+(i%2?1:-1)*((i%X.ways)+1>>1)/X.ways)*2*Math.PI,q=at(a,r+X.out[Math.floor(i/X.ways)]),d=Math.atan2(q.y-c.y,q.x-c.x),S=[-1,1].map(s=>({x:q.x-Math.sin(d)*X.pair/2*s,y:q.y+Math.cos(d)*X.pair/2*s,d:d+s*.25}));
      if(!S.every(post)||!Router.reach(c,q))continue;S.forEach((s,k)=>men.push(who(free.shift(),s.x,s.y,s.d,!k)));break}
    let walk=n>=W.from&&free.length>1?this.round(Array.from({length:W.points},(_,i)=>at(Math.PI/2+i/W.points*2*Math.PI,r+W.out)).map(q=>open(q.x,q.y)&&Router.reach(c,q)?q:null),open):null;
    if(walk)walk.men=[0,1].map(i=>who(free.shift(),walk.pts[0].x,walk.pts[0].y,0,!i));
    return men.length||walk?{men,walk}:null}
  // (the round over places Q (null: no standing there), each to the next where the ground between is open: {pts, at: px along to each,
  //  len, ring: all the way round}; else its longest stretch, there and back; null: too short a one)
  static round(Q,open){const n=Q.length,on=(a,b)=>{if(!a||!b)return false;const l=Math.hypot(b.x-a.x,b.y-a.y),k=Math.ceil(l/3);for(let i=1;i<k;i++)if(!open(a.x+(b.x-a.x)*i/k,a.y+(b.y-a.y)*i/k))return false;return true},ok=Q.map((q,i)=>on(q,Q[(i+1)%n]));
    const ring=ok.every(Boolean);let best=ring?[...Q,Q[0]]:[];if(!ring)for(let i=0;i<n;i++){if(ok[(i+n-1)%n]||!Q[i])continue;const p=[Q[i]];for(let j=i;ok[j%n]&&p.length<=n;j++)p.push(Q[(j+1)%n]);if(p.length>best.length)best=p}
    const at=[0];for(let i=1;i<best.length;i++)at.push(at[i-1]+Math.hypot(best[i].x-best[i-1].x,best[i].y-best[i-1].y));const len=at[at.length-1]||0;return len*(ring?1:2)>=CAMP_GUARD.patrol.least?{pts:best,at,len,ring,men:[]}:null}
  // (the patrol where it is now: a quarter of its round, then stop s standing, looking out; the second a gap behind)
  static step(c,w){const W=CAMP_GUARD.patrol,v=footStep(W.gait,1),all=w.ring?w.len:w.len*2,leg=all/4,T=leg/v+W.stop,t=Time.t%(T*4),k=Math.floor(t/T),go=(t-k*T)*v,d0=k*leg+Math.min(go,leg);
    w.men.forEach((u,i)=>{let d=(d0-i*W.gap+all)%all,s=1;if(!w.ring&&d>w.len){d=all-d;s=-1}let j=1;while(j<w.at.length-1&&w.at[j]<d)j++;const a=w.pts[j-1],b=w.pts[j],f=(d-w.at[j-1])/((w.at[j]-w.at[j-1])||1);
      u.x=a.x+(b.x-a.x)*f;u.y=a.y+(b.y-a.y)*f;u.walking=go<leg;u.walk=Time.t*v;u.dir=u.walking?Math.atan2((b.y-a.y)*s,(b.x-a.x)*s):Math.atan2(u.y-c.y,u.x-c.x)})}
  static draw(ents,cam,c,L){const g=this.of(c,L),o=c.o||P,own=o===P||!!c.yours;if(!g)return;if(g.walk)this.step(c,g.walk);
    for(const u of this.on(c.key))if(own||inSight(u.x,u.y))ents.push({x:u.x,y:u.y,own:own||o.faction==='player',f:()=>drawMarcher(u,o,cam)})}
  // (the men on guard at camp key, as last laid out)
  static on(key){const g=this.lay.get(key)?.g;return g?[...g.men,...g.walk?.men||[]]:[]}
}
onWorld(()=>CampGuard.lay.clear());
