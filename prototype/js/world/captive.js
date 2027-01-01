'use strict';
/* ---------- held, on the map (the owner, 2027-01-01: "When you in the prison you should in the prison and the game run in real time"): what
   Captivity's terms (world/captivity.js) look like while they last. No day is skipped: the map runs on, its speeds and Pause yours.
   - In their cage (held.prison): you sit in it, a guard by it: a hideout's own cage (sites.js Hideout layout), anywhere else one set up
     on clear ground by the place (find), none of it on a road, a stream, a building or a wall. The guard changes every CAPTIVE.watch
     hours, and then what the day used to bring comes (Captivity.watch): their ask lower, your realm, your friends, a piece of news.
   - In their service (held.work {until, lead}): you go with them: a band of theirs near, or the lord himself, your place behind them (lead);
     none near, you work at their place. Their fights are not yours. Beaten or gone, they hold you no more.
   You are not your own master meanwhile (bide.js heroKept): no order moves you, nobody hunts you, none of the road's meetings are yours.
   A tap on you or the cage, or Talk under the minimap, opens the talk with who holds you (story/conversation.js). ---------- */
const CAPTIVE={watch:4,tap:30,lag:5,lost:22,find:40,slip:1.5,
  cell:{r:[2,16],pad:1,dx:-3.5,dy:-5},guard:{dx:21,dy:4},stance:{cell:'rest',work:'tend',lie:'lie'}};
class Captive{
  static own=null;// (where its own step sends you, {x, y}: behind your lead)
  static hero={id:3,type:'hero',afoot:true,walking:false,dir:Math.PI/2};
  static guard={id:7,afoot:true,walking:false,dir:Math.PI};
  // in one place, the cage's or the work's: not when you march with them
  static still(){const c=Captivity.held;return !!c&&!c.work?.lead}
  // who you go with in their service: the nearest band of theirs, or the lord; null: none near
  static leadFor(c){const near=o=>Math.hypot(o.x-P.x,o.y-P.y);
    if(c.k==='band'){const b=bandits.filter(b=>!b.dead&&!b.gone&&!b.inside&&!b.fight&&!b.qid&&!b.wave&&(b.kind||'bandits')===(c.band||'bandits')&&near(b)<CAPTIVE.find*TILE).sort((a,b)=>near(a)-near(b))[0];if(!b)return null;b.holds=true;return{k:'band'}}
    const l=Captivity.lord(c);return l&&!l.dead&&near(l)<CAPTIVE.find*TILE?{k:'lord',id:l.id}:null}
  static lead(c=Captivity.held){const L=c?.work?.lead;if(!L)return null;return (L.k==='band'?bandits.find(b=>b.holds&&!b.dead&&!b.gone):W.lords.find(l=>l.id===L.id&&!l.dead&&!l.gone))||null}
  static done(){for(const b of bandits)delete b.holds}
  // ---- the cage: where (c.cell {x, y: the middle of its floor, own: the place's own, drawn with it})
  static find(s){const H=s?.site,q=H?.layout?.()?.find?.(q=>q.k==='cage');if(q&&!H.cleared)return{x:q.x,y:q.y,own:true};
    const X=CAPTIVE.cell,K=s?.town?GiverFigure.keep(s.town):null,x0=Math.floor((s||P).x/TILE),y0=Math.floor((s||P).y/TILE),[lo,hi]=X.r,m=X.pad;
    const ok=(x,y)=>{for(let j=y-1-m;j<=y+m;j++)for(let i=x-m;i<=x+1+m;i++){const own=i>=x&&i<=x+1&&j>=y-1&&j<=y,k=tAt(i,j),n=j*MW+i;
        if(occAt(i,j)>0||!walkAt((i+.5)*TILE,(j+.5)*TILE)||K&&(K.shut.has(n)||K.doors.has(n))||(own?k!==T_OPEN||FootGrid.at((i+.5)*TILE,(j+.5)*TILE):k!==T_OPEN&&k!==T_ROAD))return false}
      const l=x*TILE,u=(y-1)*TILE;return !WorldGround.stream(l,u,l+2*TILE,u+2*TILE)&&!K?.posts.some(p=>Math.hypot(p.x-l-TILE,p.y-u-TILE)<TILE*1.5)};
    for(let r=s?lo:1;r<=hi;r++){const at=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))===r)at.push([i,j]);
      at.sort((a,b)=>b[1]-a[1]||Math.abs(a[0])-Math.abs(b[0]));for(const [i,j] of at)if(ok(x0+i,y0+j))return{x:(x0+i+1)*TILE,y:(y0+j+.5)*TILE}}
    return{x:P.x,y:P.y}}
  static seat(c){if(!c.cell){const s=c.at&&Captivity.spot(c.at);c.cell=this.find(s)}P.x=c.cell.x;P.y=c.cell.y;P.tx=P.ty=null;P.stuck=0}
  // ---- a moment of it (before your march): true when it opened a talk
  static step(d){const c=Captivity.held;if(!c)return false;if(Sneak.now)return Sneak.step(d);
    if(G.chase||P.tx!=null&&(P.tx!==this.own?.x||P.ty!==this.own?.y))this.no();
    this.own=null;G.chase=null;G.pitch=null;G.encCool=Math.max(G.encCool,.5);followStop();P.tx=P.ty=null;if(G.modal)return false;
    if(!c.prison&&!c.work){Captivity.open();return true}
    const now=Clock.hours(),q=c.prison;
    if(c.work){if(now>=c.work.until){Captivity.served();return true}
      if(!c.work.lead){this.seat(c);return false}
      const o=this.lead(c);if(!o){Captivity.served('Those you went with are beaten and scattered, and nobody is left to hold you.');return true}
      return this.along(o,d)}
    this.seat(c);if(c.paid&&now>=c.paid){Captivity.paidFor();return true}
    if(now<(q.next??(q.next=now+CAPTIVE.watch)))return false;q.next=now+CAPTIVE.watch;Captivity.watch();return !Captivity.held}
  // (behind them, out of the way of their ranks; lagging, at a run; at a holding's gate while they are in it; fallen too far behind, free)
  static along(o,d){if(o.fight)return false;const t=o.inside&&townBy(o.inside),p=t?gateGoal(t):marchPoint(o),by=FOLLOW.trail*TILE+(!t&&marchLive(o)?marchOuter(o):0),l=Math.hypot(p.x-P.x,p.y-P.y);
    if(l>CAPTIVE.lost*TILE+by){Captivity.served('You fall so far behind that nobody comes back for you.');return true}
    if(l<=by)return false;this.own={x:P.tx=p.x,y:P.ty=p.y};if(l>by+CAPTIVE.lag*TILE)heroWay(P,p.x,p.y,moveStep(MAP_BASE*CAPTIVE.slip,d));return false}
  // ---- drawn: you in it, the cage round you (unless it is the place's own) and the guard by it
  static guardOf(c){const s=c.at&&Captivity.spot(c.at),t=s?.town;this.guard.type=c.k==='band'?c.band==='goblins'?GOBLINS.mix[0][0]:'militia':RACES[t?.races?.[0]||'human']?.melee||'hum_foot';
    return t?watchArmy(t):this.men||(this.men={x:0,y:0,fac:null,faction:null,mapKind:'band',look:()=>({col:'#8a6a4a',dir:1}),banner:()=>null})}
  static pic(c){const k=climAt(c.x,c.y),key='heldcage'+k;if(spr[key])return spr[key];const mk=d=>PX.clusterModel({kind:'banditcage',seed:3,env:k,snow:k==='frost'?1:0,detail:d}),m=mk(1);return spr[key]=siteCanvas(m,m.cell/2,m.cell,mk)}
  static ents(ents,cam){const u=this.hero,c=Captivity.held,lie=!!Bide.now?.lie,S=CAPTIVE.stance;u.stance=lie?S.lie:c.work?S.work:S.cell;u.x=P.x;u.y=P.y;
    if(!lie&&!c.work&&c.cell){const q=c.cell,G0=CAPTIVE.guard,g=this.guard,men=this.guardOf(c),s=Sneak.now;if(!q.own)siteEnt(ents,cam,()=>this.pic(q),q.x,q.y,q.y+7,WORLD_VIEW.house,()=>false,()=>null,3);
      if(s){u.stance=undefined;u.walking=s.moved;u.dir=s.face??u.dir;Sneak.ents(ents,cam)}// (out of it, past its guards: sneak.js)
      else{u.x=q.x+CAPTIVE.cell.dx;u.y=q.y+CAPTIVE.cell.dy;u.walking=false;g.x=q.x+G0.dx;g.y=q.y+G0.dy;ents.push(GateFile.figure(g,men,cam,1))}}
    ents.push(GateFile.figure(u,P,cam,1))}
  // a tap on the map while you are held: you, or the cage: the talk; anywhere else, a word why not
  static tap(wx,wy){if(Bide.now?.lie){toast('You lie where you fell. You cannot move yet.');return true}if(Sneak.now)return Sneak.tap(wx,wy);
    if(Math.hypot(wx-P.x,wy-P.y)<CAPTIVE.tap){Captivity.open();return true}
    this.no();return true}
  static no(){const now=performance.now();if(now-(this.nag||-1e9)>2500){this.nag=now;toast('You are held by '+Captivity.held.name+'. Tap yourself to talk.')}}
}
Systems.add({name:'captive',order:{frame:11},frame:d=>Captive.step(d),ends:true});
