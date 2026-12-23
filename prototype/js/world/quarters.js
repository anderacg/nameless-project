'use strict';
/* ---------- an army at rest inside a holding (the owner, 2026-12-23: "Ok go for step 2"; doc/UNIT_REST_DESIGN.md) ----------
   While you stay, or a lord or a companion rests inside, near you: its mounts stand in the stable's yard or tied (world/billets.js),
   a few of your men are about: two by the barracks' door and one at a mount by day, one on watch by night. Handed over by the file that
   went in (world/gatefile.js keep), or laid out as you come near, a game is loaded, its men change or the view does. Coming out,
   they start from here. Drawn only, never saved, no chance drawn; numbers: data/rest.js REST ---------- */
class Quarters{
  static of=new Map();static wait=0;
  // (the holding o rests inside, its men within it and in no fight, near enough you to be seen; null: none)
  static place(o){const t=o===P?!P.stay?.camp&&stayTown():!o.dead&&o.inside&&townBy(o.inside);return t&&REST.on&&WORLD_BATTLE.on&&!fightHolds(o)&&Math.hypot(t.x-P.x,t.y-P.y)<=vis()+MARCH_MOVE.active?t:null}
  // (the mounts others than o have standing in t)
  static stood(t,o){const L=[];for(const q of this.of.values())if(q.t===t&&q.o!==o)L.push(...q.mounts);return L}
  static mounted(t){for(const q of this.of.values())if(q.t===t&&q.mounts.some(m=>m.place==='yard'))return true;return GateFile.list.some(f=>f.t===t&&f.men.some(u=>u.legs?.some(q=>q.place==='yard'||q.home?.some(p=>p.place==='yard'))))}
  // (kept for o in t: mounts, each where it stands; b the billets they were laid by)
  static put(o,t,b,mounts){const q={o,t,mounts,men:[],view:footView(),rows:marchRows(o)};if(o===P)this.about(q,b);this.of.set(o,q)}
  // (file f all in: the mounts with a place are kept here, the rest handed back)
  static keep(f){if(this.place(f.o)!==f.t)return f.men;this.put(f.o,f.t,f.b,f.men.filter(u=>u.place));return f.men.filter(u=>!u.place)}
  // (o found inside: laid out as if it had gone in)
  static make(o,t){const U=MarchArmy.of(o).units.filter(u=>!u.dead);if(!U.length)return;const b=new Billets(o,t,U,gateGoal(t)),L=[];
    for(const u of U.slice(0,GATE_FILE.most)){const q=b.from(u);if(q.place)L.push(GateFile.left(o,u,q))}
    this.put(o,t,b,L)}
  // (your men about, each where he is by day; the first of them the watch)
  static about(q,b){const A=REST.about,men=MarchArmy.of(P).units.filter(u=>!u.dead&&u.type!=='hero'&&!ST[u.type]?.beast&&!u.character),d=b.doors('barracks').find(d=>b.ok(d))||{...gateGoal(q.t),nx:0,ny:1},m=q.mounts[0];
    const at=[A.by,-A.by].map(a=>({x:d.x-d.ny*a,y:d.y+d.nx*a,dir:Math.atan2(d.ny,d.nx)}));if(m)at.push({x:m.x+Math.sin(m.dir)*A.near,y:m.y-Math.cos(m.dir)*A.near,dir:m.dir+Math.PI/2,own:m.place==='yard'});
    at.forEach((p,i)=>{const u=men[i];if(!u)return;const s=p.own?p:b.nav.snap(p,b.reach);if(s)q.men.push({...u,...p,x:s.x,y:s.y,afoot:true,walking:false,gateAt:0,out:false,seen:0})})}
  static drop(o){const q=this.of.get(o);this.of.delete(o);return q}
  static step(d){const X=REST;for(const q of this.of.values())if(q.men.length){const n=darkness()>.5?X.about.night:X.about.day;q.men.forEach((u,i)=>{u.seen=clamp(u.seen+(i<n?d:-d)/X.about.show,0,1)})}
    if((this.wait-=d)>0)return;this.wait=X.every;let one=false;
    for(const q of [...this.of.values()])if(this.place(q.o)!==q.t||q.view!==footView()||q.rows!==marchRows(q.o))this.of.delete(q.o);
    for(const o of [P,...W.parties]){if(one||this.of.has(o))continue;const t=this.place(o);if(t&&!GateFile.list.some(f=>f.o===o)){one=true;this.make(o,t)}}}
  static draw(ents,cam){for(const q of this.of.values())if(!fightHolds(q.o))for(const u of [...q.mounts,...q.men])if(u.seen!==0&&inSight(u.x,u.y))ents.push(GateFile.figure(u,q.o,cam,u.seen??1))}
}
onWorld(()=>Quarters.of.clear());
