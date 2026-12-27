'use strict';
/* ---------- a camp's mounts (the owner, 2026-12-23: "Can you make unit rest according to its type"; doc/UNIT_REST_DESIGN.md step 3) ----------
   Nobody sits in the saddle by a camp's fire: its riders are on foot (campsite.js folkOf; an army camped by a gate, marchdraw.js) and
   their mounts stand at its edge: horses, rams and harts to both sides of a rope between two stakes, wolves and wargs on a line of
   their own across the camp, griffins and the like loose on open ground. Yours first, then those of the men about the fire, no more than the
   limits (data/rest.js REST.camp). When yours is packed its riders fetch them last (campsite.js packWalk). None while the camp goes
   up (your men stand by, mounted), nor while a fight has it. Drawn only, never saved, no chance drawn ---------- */
class Picket{
  static lay=new Map();
  // (camp c's lines, its tents L: [{x, y (the rope's middle), rows, rope, mounts}], kept while the camp and its men are the same)
  static of(c,L){const o=c.o,A=REST.on&&o&&c.folk&&WORLD_BATTLE.on?MarchArmy.of(o):null;if(!A)return [];A.sync();const M=this.lay.get(c.key),sig=c.x+','+c.y+'|'+L.length+'|'+(o===P?P.gear.mount||'':'');
    if(M&&M.sig===sig&&M.rows===marchRows(o)&&M.A===A&&M.only===c.only)return M.lines;const lines=this.make(c,L,A);this.lay.set(c.key,{sig,rows:marchRows(o),A,only:c.only,lines});return lines}
  static make(c,L,A){const X=REST.camp,by={stable:[],pack:[],wild:[]},first=new Set([c.only?null:A.units.find(u=>u.type==='hero'),...CampSite.up(A,c.o,CAMP_SITE.folk.most,c.only)].filter(Boolean));
    for(const u of [...first,...A.units.filter(u=>!first.has(u)&&(!c.only||c.only.has(u.id)))]){const m=!u.dead&&Billets.mountOf(u,c.o);if(!m)continue;const l=by[REST.mounts[m]||'wild'];if(l.length<X.line[REST.mounts[m]||'wild'])l.push(u)}
    const lines=[];let way=0,r0=X.r[0];for(const k of ['stable','pack','wild']){const U=by[k];if(!U.length)continue;const l=this.place(c,L,lines,U.length,k==='wild',k==='pack'?way+Math.PI:way,k==='wild'?r0:X.r[0]);if(!l)continue;if(!lines.length){way=l.way;r0=l.r}
      l.mounts=l.at.slice(0,U.length).map((q,i)=>GateFile.left(c.o,U[i],q));lines.push(l)}
    return lines}
  // (where n of them stand about a rope's middle, or loose: each its place and the side it looks from)
  static slots(x,y,n,loose){const X=REST.camp,rows=Math.ceil(n/2),row=loose?X.loose:X.row;return Array.from({length:n},(_,i)=>{const s=i%2?-1:1;return{x:x+s*(loose?X.loose/2:X.off),y:Math.round(y+((i>>1)-(rows-1)/2)*row),nx:s,ny:0,place:'line'}})}
  // (a line of n's ground: the nearest the fire where all its places are fit, looked for from the way given round; else where the most
  //  are. Open ground before a wood's, where they would stand under its trees; from r0 px out: those loose stand out by the line)
  static place(c,L,lines,n,loose,way,r0){return this.ground(c,L,lines,n,loose,way,r0,true)||this.ground(c,L,lines,n,loose,way,r0,false)}
  static ground(c,L,lines,n,loose,way,r0,open){const X=REST.camp,far=(P,d)=>q=>P.every(p=>Math.hypot(p.x-q.x,p.y-q.y)>=d),tents=far(L,X.tent),others=far(lines.flatMap(l=>l.mounts),X.clear);let best=null;
    const fit=q=>tents(q)&&others(q)&&!(open&&tAt(Math.floor(q.x/TILE),Math.floor(q.y/TILE))===T_FOREST)&&CampSite.tentOk(q.x,q.y);
    for(let r=r0;r<=X.r[1];r+=X.r[2])for(let i=0;i<X.ways;i++){const a=way+(i%2?1:-1)*(i+1>>1)*2*Math.PI/X.ways,x=Math.round(c.x+Math.cos(a)*r),y=Math.round(c.y+Math.sin(a)*r*CAMP_SITE.squash);
        const S=this.slots(x,y,n,loose);if(best&&!fit(S[0]))continue;const at=S.filter(fit);if(at.length<=(best?best.at.length:Math.max(0,Math.ceil(n*X.need)-1))||!Router.reach(c,{x,y}))continue;
        best={x,y,way:a,r,rows:Math.ceil(n/2),rope:!loose,at};if(at.length===n)return best}
    return open&&best&&best.at.length<n?null:best}
  static draw(ents,cam,c,L){const own=c.o===P;for(const l of this.of(c,L)){if(l.rope)ents.push({x:l.x,y:l.y,nf:1,st:inSight(l.x,l.y),f:()=>this.rope(l,cam)});for(const m of l.mounts)if(own||inSight(m.x,m.y))ents.push(GateFile.figure(m,c.o,cam,1))}}
  // (its rope at a horse's breast between two stakes, up the screen, a fine px wide; the 3D view's: siege3d.js picket)
  static rope(l,cam){if(typeof World3D!=='undefined'&&World3D.now&&World3D.siege){World3D.siege.picket(l.x,l.y,l.rows);return}
    const h=l.rows*REST.camp.row/2+2,x=Math.round(l.x-cam.x),y=Math.round(l.y-cam.y),w=1/WORLD_VIEW.fine;ctx.fillStyle='#b59a6a';ctx.fillRect(x,y-h-5,w,2*h);ctx.fillStyle='#5a3e24';for(const s of [-1,1])ctx.fillRect(x-w,y+s*h-6,3*w,7)}
  // (the beasts of an army's own on camp key's lines)
  static beasts(key){return (this.lay.get(key)?.lines||[]).flatMap(l=>l.mounts.filter(m=>!m.mount))}
  // (the mount man u of camp c left: where he fetches it, at its shoulder)
  static mountOf(c,L,u){for(const l of this.of(c,L))for(const m of l.mounts)if(m.id===u.id)return{x:m.x,y:m.y+3};return null}
}
onWorld(()=>Picket.lay.clear());
