'use strict';
/* ---------- commanding from above (doc/COMMANDER_DESIGN.md step 1; the owner, 2026-12-28: "how about the gameplay like using high
   commander mode where you can control army in big picture etc.") ----------
   Zoomed out (the march, the country, the realm: worldcamera.js) each army of yours has a marker over the land: its flag in a ring of
   your colour, its leader and its men over it, a stem down to where it stands; those standing together side by side. A tap on one
   chooses it; a tap on the land then sends it there at once (Go), on a foe (Attack), on a foe's holding (Besiege), on yours (Defend), on a friend (Escort), on you (Return); its bar at
   the foot of the screen changes the order. With none chosen, or your own band, a tap travels as it always did. The way is a dashed
   line with an arrow and the hours it takes (world/armyorders.js ArmyOrders way, eta). Foes your far armies' scouts see are dotted.
   The lords who serve you (the realm you rule: world/lordorders.js LordOrders) have markers too, in the realm's colour: one chosen, a
   tap on a foe's holding sends him to besiege it, on one of the realm's to defend it, on you to join you; his bar: Join me, Release.
   All of it is drawn over the finished picture, in CSS px, so it is the same in 2D, in 3D and on the paper map (draw: render.js
   frameDraw). The numbers: data/armyorders.js HIGH_COMMAND; the look of the bar and the list: style.css "armies" ---------- */
class HighCommandView{
  constructor(){Object.assign(this,{sel:null,marks:[],was:null,seen:[],seenAt:0,barAt:0,shown:''})}
  // (the map is yours to command on)
  on(){return G.mode==='world'&&!G.modal&&!G.place&&!B}
  armies(){return [P,...ArmyOrders.all(),...LordOrders.all()]}
  // the army chosen: a party (its companion's id), a lord who serves you ('l:' and his id), your own band (P, 'you'), or none
  of(s){if(s==='you')return P;if(!s)return null;if(s.startsWith('l:')){const l=LordOrders.lord(s.slice(2));return LordOrders.serves(l)?l:null}return P.comps[s]?.party||null}
  keyOf(p){return p===P?'you':!p?null:p.mapKind==='lord'?'l:'+p.id:p.cid||null}
  army(){return this.of(this.sel)}
  select(p){const s=this.sel;this.sel=this.keyOf(p);this.was=null;this.bar(true);if(s!==this.sel)CamFocus.picked()}
  // (whose orders its are: a lord's, an army's; its name on a marker)
  cmd(p){return p.mapKind==='lord'?LordOrders:ArmyOrders}
  short(p){return p===P?'You':p.mapKind==='lord'?LordOrders.short(p):COMPS[p.cid].short}
  // (none chosen: true if one was; Esc, input.js)
  drop(){if(!this.sel)return false;this.select(null);return true}
  // chosen and looked at (the list): the view glides to it, seen from above, at the stop it is at or the country's
  show(p){this.select(p);if(!MapCam.live())return;const S=MapCam.stops(),s=MapCam.afar?MapCam.nearest(MapCam.s):S.find(q=>q<MAPZOOM.far-1e-6)??MapCam.end;MapCam.pin=null;MapCam.wheelAt=0;MapCam.own=true;MapCam.glideOn(s,()=>p)}

  // ---- a tap or a click at map point (wx, wy) (input.js worldGo): true if it was an army's, or an order
  tap(wx,wy){if(!this.on())return false;const p=this.army(),m=this.hit(wx,wy),e=m&&this.marks.find(q=>q.p===m);
    if(e?.edge){this.show(m);uiSfx('click');return true}// (one at the screen's edge: shown, ui/armythreat.js)
    if(m){if(m===P&&p&&p!==P)this.order(p.mapKind==='lord'?'join':'return');else this.select(m===p?null:m);uiSfx('click');return true}
    if(RegionView.tap(wx,wy,p))return true;// (a holding's plate, a host's mark: ui/regionview.js)
    if(!p||p===P)return false;
    const t=p.mapKind==='lord'?this.lordTarget(wx,wy):this.target(wx,wy);if(!t)return true;if(t.pick)this.select(t.pick);else this.order(t.k,t.aim);return true}
  // (the army whose marker (wx, wy) is on, as last drawn)
  hit(wx,wy){const q=this.at(wx,wy);let b=null,bd=HIGH_COMMAND.tap;for(const m of this.marks){const d=Math.hypot(q.x-m.x,q.y-m.y);if(d<bd){bd=d;b=m.p}}return b}
  // what the chosen army is told by a tap there: {k, aim}, {pick: another army of yours}, or null (off the map)
  target(wx,wy){const O=ArmyOrders,q=this.at(wx,wy),of=o=>{const r=O.kindOf(o);return r&&{k:r==='foe'?'attack':'escort',aim:O.at(o)}};
    if(!MapCam.afar){let o=pickAt(wx,wy);if(typeof WorldFigure!=='undefined'&&o instanceof WorldFigure)o=o.owner;const k=objKind(o);if(k==='cparty')return{pick:o};const t=of(o);if(t)return t;
      if(k==='town')return{k:ArmySiege.order(o),aim:O.atHold(o)}}
    let best=null,bd=HIGH_COMMAND.tapTo;const near=(o,x=o.x,y=o.y)=>{const s=this.at(x,y),d=Math.hypot(s.x-q.x,s.y-q.y);if(d<bd){bd=d;best=o}};
    const V=vis();for(const o of this.movers())if(O.kindOf(o)&&(O.all().some(p=>O.sees(p,o))||o.inView(V)))near(o);
    if(MapCam.afar){const h=FarView.near(wx,wy);if(h)near(h)}
    if(best)return of(best)||(TOWNS.includes(best)?{k:ArmySiege.order(best),aim:O.atHold(best)}:{k:'go',aim:O.atPoint(best.x,best.y)});
    if(wx<0||wy<0||wx>=MW*TILE||wy>=MH*TILE)return null;// (off the map)
    return{k:'go',aim:UnknownLand.at(wx,wy)?UnknownLand.aim(wx,wy,this.army()):O.atPoint(wx,wy)}}
  // what the chosen lord is told by a tap there: {k, aim: the holding}, {pick: an army or a lord of yours}, or null
  lordTarget(wx,wy){const q=this.at(wx,wy);let h=null;
    if(!MapCam.afar){let o=pickAt(wx,wy);if(typeof WorldFigure!=='undefined'&&o instanceof WorldFigure)o=o.owner;if(objKind(o)==='cparty'||LordOrders.serves(o))return{pick:o};if(objKind(o)==='town')h=o}
    else{const f=FarView.near(wx,wy),s=f&&TOWNS.includes(f)&&this.at(f.x,f.y);if(s&&Math.hypot(s.x-q.x,s.y-q.y)<HIGH_COMMAND.tapTo)h=f}
    if(!h){toast('Tap a holding: a foe’s to besiege, one of your realm’s to defend.');return null}
    const k=LordOrders.kindFor(h);if(!k){toast(h.name+' is neither a foe’s nor your realm’s.');return null}return{k,aim:h}}
  // (whoever an army may be sent to)
  *movers(){yield* bandits;yield* W.lords;yield* W.patrols;yield* W.caravans;for(const m of W.monsters)yield asMonster(m)}
  // the chosen army told k (its older order kept, for Cancel)
  order(k,aim=null){const p=this.army();if(!p||p===P)return false;if(p.mapKind==='lord'){const ok=LordOrders.give(p,k,aim);this.bar(true);return ok}
    const was={k:p.order,aim:p.aim?{...p.aim}:null,base:p.base};
    if(!ArmyOrders.give(p,k,aim))return false;this.was=was;this.bar(true);return true}
  // (Cancel: the order on its way called back, else what it did before the last one again)
  cancel(){const p=this.army(),w=this.was;if(!p||p===P)return;if(p.mapKind==='lord'){LordOrders.recall(p);return this.bar(true)}if(p.next){p.next=null;this.was=null;return this.bar(true)}if(!w)return;
    const t=w.k==='patrol'&&townBy(w.base);if(ArmyOrders.give(p,w.k,t?{x:t.x,y:t.y}:w.aim)){this.was=null;this.bar(true)}}
  act(k){const p=this.army();if(k==='close')this.drop();else if(k==='list')this.list();else if(k==='home')MapCam.home();else if(!p||p===P)return;
    else if(k==='cancel')this.cancel();else if(k==='patrol')this.order(k,{x:p.x,y:p.y});else if(k==='storm')this.order('besiege',{...p.aim,storm:true});else this.order(k)}

  // ---- its bar (Ashmark.html #armyBar): who, what it does and for how long, its buttons; its words brought up to date a few times a second
  bar(now){const el=document.getElementById('armyBar');if(!el)return;const t=performance.now();if(!now&&t-this.barAt<250)return;this.barAt=t;
    if(this.sel&&!this.army())this.sel=null;const p=G.mode==='world'&&!G.modal&&!B?this.army():null;if(el.hidden!==!p)el.hidden=!p;if(!p)return;
    // (before a wall: Storm in Patrol's place)
    const lord=p.mapKind==='lord',sg=p!==P&&!lord&&ArmySiege.camped(p),ks=[sg?'storm':'patrol','follow','return'],key=this.sel+(sg?'!':'');
    if(this.shown!==key){this.shown=key;const b=(k,ic,l)=>'<button type="button" class="ab-btn" data-army="'+k+'" title="'+l+'">'+icon(ic,18)+'<span>'+l+'</span></button>',K=ARMY_ORDERS,KL=LORD_ORDERS.kinds;
      el.innerHTML='<div class="ab-who"><div><strong></strong><small></small></div><button type="button" class="ab-x" data-army="close" aria-label="Close" title="None chosen (Esc)">×</button></div><div class="ab-btns">'+
        (p===P?b('home','hero','Zoom to me')+b('list','banner','Armies'):lord?b('join',KL.join.icon,KL.join.label)+b('free',KL.free.icon,KL.free.label)+b('cancel','exit','Cancel'):b('hold',K.hold.icon,K.hold.label)+ks.map(k=>k==='storm'?b(k,'attack','Storm'):b(k,K[k].icon,K[k].label)).join('')+b('cancel','exit','Cancel'))+'</div>'}
    const [who,what]=this.words(p),q=s=>el.querySelector(s),put=(e,s)=>{if(e.textContent!==s)e.textContent=s};put(q('strong'),who);put(q('small'),what);
    for(const k of ['hold','patrol','follow','return'])q('[data-army="'+k+'"]')?.classList.toggle('on',(p.next?.k||p.order)===k);q('[data-army="join"]')?.classList.toggle('on',!!p.follow);const c=q('[data-army="cancel"]');if(c)c.disabled=lord?!LordOrders.pending(p):!p.next&&!this.was;
    const st=q('[data-army="storm"]');if(st){st.disabled=!ArmySiege.ready(p)||!!p.aim.storm||!!p.next||!!p.fight;st.title=ArmySiege.ready(p)?ArmySiege.words(p):'Not ready yet'}}
  words(p){if(p===P)return['Your band, '+ArmyOrders.men(P),'Tap the map to travel'];
    if(p.mapKind==='lord'){const L=LordOrders,h=L.eta(p);return[p.name+', '+ArmyOrders.men(p),L.status(p)+(h!=null?', '+ArmyOrders.long(h):'')+(L.of(p)||L.pending(p)||p.follow||p.fight?'':'. Tap a holding to send '+pr(p).him)]}
    const O=ArmyOrders,h=O.eta(p),a=(p.next||p).aim,o=(p.next?.k||p.order)==='attack'&&partyBy(a?.uid),
      hard=o&&O.known(p,o)&&o.power()>O.bound(a.uid,p).reduce((s,q)=>s+q.power(),p.power())*ARMY_RULES.dare,wait=o&&O.waits(p,o);// (with the others sent at it)
    return[COMPS[p.cid].short+', '+O.men(p),O.status(p)+(h!=null&&!wait?', '+O.long(h):'')+(hard?'. Too strong for them':ArmySiege.camped(p)&&!p.next&&!p.fight?'. '+ArmySiege.words(p):p.order==='follow'&&!p.next?'. Tap where to send them':'')]}

  // ---- the list of your armies: a window in the frame rule
  list(){RegionView.tab='armies';if(!openOver('armies',this.listHtml()))return false;panel.classList.add('armies');return true}
  listHtml(){const page=RegionView.pageHtml();if(page)return page;// (its other pages, The realm and Seen: ui/regionview.js)
    const O=ArmyOrders,all=[P,...O.all()],lords=LordOrders.all(),row=p=>{const h=p===P?null:this.cmd(p).eta(p);return '<button type="button" class="card armyrow" data-act="hc-pick" data-arg="'+this.keyOf(p)+'"><img src="'+flagUrl(p.banner())+'" alt=""><span><strong>'+
      htmlText(p===P?heroName()||'You':p.mapKind==='lord'?p.name:COMPS[p.cid].short)+'</strong><small>'+O.men(p)+'. '+htmlText(p===P?(Captivity.held?'Held by '+Captivity.held.name:P.stay?'Staying in '+P.stay.town:P.tx!=null?'On the march':'Your own band'):this.cmd(p).status(p))+'</small></span><b>'+(h!=null?O.long(h):'')+'</b></button>'};
    const free=Object.keys(P.comps).filter(id=>compInBand(id)),lead=free.find(canLead),id=lead||free[0];
    const more=lead?'<p>'+COMPS[id].short+' can lead an army too: hand over some soldiers.</p>'+qwBtn('hc-new',id,'Give '+COMPS[id].short+' soldiers'):
      all.length>1?'':id?'<p>You have one army, your own. A companion of level '+COMP_LEAD.lv+' who trusts you (approval '+COMP_LEAD.ap+') can lead another.</p>'+qwBtn('hc-new',id,'See '+COMPS[id].short):'<p>You have one army, your own. A companion can lead another: hire one in a tavern.</p>';
    return '<h2>Your armies</h2>'+RegionView.tabsHtml()+'<div class="armylist">'+all.map(row).join('')+'</div>'+(lords.length?'<div class="lab">The lords who serve you</div><div class="armylist">'+lords.map(row).join('')+'</div>':'')+(more?'<div class="armymore">'+more+'</div>':'')+nav(null,['hc-close',null,'Back to the map'])}

  // ---- drawn over the map
  // map point (x, y), its foot on the land, on the canvas, CSS px of the picture as drawn
  at(x,y){const d=dprOf(),C=MapCam;if(C.afar)return{x:(cv.width/2+(x-C.cx)*C.s)/d,y:(cv.height/2+(y-C.cy)*C.s)/d};
    const Y=liftY(x,y),q=World3D.live()&&World3D.scr(x,Y)||{x:x-G.cam.x,y:Y-G.cam.y};return{x:q.x*VS/d,y:q.y*VS/d}}
  // (once a frame, the map drawn: render.js frameDraw)
  draw(){this.marks.length=0;if(G.mode==='title'||G.mode==='loading'||!P||!P.comps)return;this.bar();const band=MapCam.band(),mine=ArmyOrders.all(),sel=this.army();
    const all=this.armies(),L=band==='street'?sel&&sel!==P?[sel]:[]:band==='march'&&all.length<2?[]:all,off=!this.on()||P.stay&&!MapCam.afar?[]:MapCam.afar?all:mine;if(!L.length&&!off.length)return;
    const K=HIGH_COMMAND,d=dprOf(),W=cv.width/d,H=cv.height/d,g=ctx,now=performance.now();g.save();
    try{g.setTransform(d,0,0,d,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.lineJoin=g.lineCap='round';g.textAlign='center';g.textBaseline='middle';
      if(!MapCam.afar){const r=worldMiniRect(),k=VS/d;g.beginPath();g.rect(0,0,W,H);g.arc((r.x+r.w/2)*k,(r.y+r.h/2)*k,r.w/2*k+8,0,Math.PI*2);g.clip('evenodd')}// (never over the minimap)
      if(MapCam.afar){RegionView.under(g,W,H);this.scouted(g,mine)}// (the region view under the markers: ui/regionview.js)
      SupplyView.draw(g,this);// (the siege camps' supply lines, under the ways: ui/supplyview.js)
      const rows=L.filter(p=>p!==P).map(p=>({p,w:this.cmd(p).way(p)}));for(const r of rows)if(r.w)this.way(g,r.p,r.w,r.p===sel);
      if(sel&&sel!==P)this.prey(g,sel);
      for(const m of this.lay(L,sel,W,H))this.mark(g,m,m.p===sel,now);
      for(const m of ArmyThreat.edges(off,W,H,this.marks)){this.marks.push(m);ArmyThreat.edge(g,m,now)}
      for(const r of rows)if(r.w)this.when(g,r.p,r.w,W,H);
      if(MapCam.afar)RegionView.over(g,this.marks,W,H)}
    finally{g.restore()}}
  // (the foes and friends your far armies see and you do not: a dot each in its colour)
  scouted(g,mine){const now=performance.now(),O=ArmyOrders;if(now-this.seenAt>HIGH_COMMAND.every){this.seenAt=now;const V=vis(),far=mine.filter(p=>!p.inside&&!O.heard(p));this.seen=[];
      if(far.length)for(const o of this.movers())if(O.kindOf(o)&&far.some(p=>O.sees(p,o))&&!spotted(o,V))this.seen.push(o)}
    for(const o of this.seen){if(o.dead||o.gone||o.inside)continue;const q=this.at(o.x,o.y);g.beginPath();g.arc(q.x,q.y,4,0,Math.PI*2);g.fillStyle=WUI_K.col[O.kindOf(o)==='foe'?'foe':wuiKind(o)]||WUI_K.col.neutral;g.fill();g.lineWidth=1;g.strokeStyle=HIGH_COMMAND.ink;g.stroke()}}
  // (where each marker stands: over its army, or beside those over the same ground; one off the screen, none)
  lay(L,sel,W,H){const K=HIGH_COMMAND,[sx,sy]=K.step,out=this.marks,put=[[0,0],[1,0],[-1,0],[0,-1],[1,-1],[-1,-1],[2,0],[-2,0]];
    for(const p of [...L].sort((a,b)=>(b===P)-(a===P)||(b===sel)-(a===sel))){const f=this.at(p.x,p.y);if(f.x<-20||f.y<-20||f.x>W+20||f.y>H+20)continue;let x=f.x,y=f.y-K.stem;
      for(const [i,j] of put){const X=f.x+i*sx,Y=f.y-K.stem+j*sy;if(out.every(m=>Math.abs(m.x-X)>=sx-4||Math.abs(m.y-Y)>=sy-2)){x=X;y=Y;break}}
      out.push({p,x,y,fx:f.x,fy:f.y})}return out}
  // (yours, from afar: short of the map's own mark where you stand, gfx/farview.js)
  // (its edge: how near a fight is, or who is winning it: ui/armythreat.js; your own, from afar, the gauge over your hero)
  mark(g,m,on,now){const K=HIGH_COMMAND,p=m.p,T=p!==P||MapCam.afar?ArmyThreat.of(p,now):THREAT_NONE,you=p===P&&MapCam.afar,r=on?K.on:K.r,col=p.fight?K.fight:FACS[p.mapKind==='lord'?p.fac:'player'].col,b=bannerSprite(p.banner(),0),[x0,y0,x1,y1]=opaqueBox(b),bw=x1-x0+1,bh=y1-y0+1,h=K.flag*(on?1.2:1),w=h*bw/bh;
    g.lineWidth=4;g.strokeStyle=K.halo;g.beginPath();g.moveTo(m.x,m.y);g.lineTo(m.fx,m.fy-(you?8:0));g.stroke();g.lineWidth=1.75;g.strokeStyle=on?K.gold:col;g.stroke();
    if(!you){g.beginPath();g.arc(m.fx,m.fy,2.5,0,Math.PI*2);g.fillStyle=on?K.gold:col;g.fill()}
    g.beginPath();g.arc(m.x,m.y,r+(on?4:2),0,Math.PI*2);g.fillStyle=on?K.gold:K.ink;g.fill();if(on){g.beginPath();g.arc(m.x,m.y,r+1.5,0,Math.PI*2);g.fillStyle=K.ink;g.fill()}
    g.beginPath();g.arc(m.x,m.y,r-1.25,0,Math.PI*2);g.fillStyle=K.face;g.fill();ArmyThreat.ring(g,m.x,m.y,r-1.25,2.5,T,col,now);ArmyThreat.marks(g,p,m.x,m.y,r+(on?4:2),T);
    g.imageSmoothingEnabled=false;g.drawImage(b,x0,y0,bw,bh,m.x-w/2,m.y-h/2,w,h);
    this.text(g,this.short(p)+' '+p.fighters,m.x,m.y-r-(on?12:10)-(T.L.length?6:0),on?K.gold:K.text)}
  text(g,s,x,y,col){const K=HIGH_COMMAND;g.font='700 '+K.font+'px Arial,sans-serif';g.lineWidth=3.5;g.strokeStyle=K.halo;g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y)}
  // (its way: a dark line under a dashed one, creeping the way it goes, an arrow at its end; on: the chosen army's, stronger)
  way(g,p,w,on){const K=HIGH_COMMAND.way,O=this.cmd(p),col=O.col(p),pend=O.pending(p),Q=[];for(const [x,y] of w.pts){const q=this.at(x,y),l=Q[Q.length-1];if(!l||Math.hypot(q.x-l.x,q.y-l.y)>=3)Q.push(q)}
    const e=this.at(...w.pts[w.pts.length-1]);w.end=e;if(Q.length<2)return;Q[Q.length-1]=e;let i=Q.length-2;while(i>0&&Math.hypot(e.x-Q[i].x,e.y-Q[i].y)<K.head)i--;const a=Math.atan2(e.y-Q[i].y,e.x-Q[i].x),W=on?K.w:K.thin,h=K.head*(on?1:.8);
    g.globalAlpha=on?1:.8;g.beginPath();g.moveTo(Q[0].x,Q[0].y);for(const q of Q.slice(1))g.lineTo(q.x,q.y);g.lineWidth=W+2.5;g.strokeStyle=HIGH_COMMAND.halo;g.stroke();
    g.lineWidth=W;g.strokeStyle=col;g.lineCap='butt';g.setLineDash(pend?[2,6]:K.dash);g.lineDashOffset=reducedMotion()||G.paused||pend?0:-(performance.now()/70)%(K.dash[0]+K.dash[1]);g.stroke();g.setLineDash([]);g.lineCap='round';
    g.beginPath();g.moveTo(e.x+Math.cos(a)*3,e.y+Math.sin(a)*3);for(const s of [1,-1])g.lineTo(e.x-Math.cos(a+s*.5)*h,e.y-Math.sin(a+s*.5)*h);g.closePath();g.lineWidth=2.5;g.strokeStyle=HIGH_COMMAND.halo;g.stroke();g.fillStyle=col;g.fill();
    if(w.mark)for(const [c,l] of [[HIGH_COMMAND.halo,4],[col,1.75]]){g.beginPath();g.arc(e.x,e.y,K.head+2,0,Math.PI*2);g.lineWidth=l;g.strokeStyle=c;g.stroke()}// (the place you marked on land never seen: world/unknown.js)
    g.globalAlpha=1}
  // (the hours it takes, by its arrow, kept on the screen)
  when(g,p,w,W,H){const e=w.end;if(!e||e.x<0||e.y<0||e.x>W||e.y>H)return;const up=w.pts.length>1&&this.at(...w.pts[w.pts.length-2]).y<e.y?1:-1;
    const O=this.cmd(p);this.text(g,O.pending(p)?'order on its way':ArmyOrders.long(O.eta(p)),clamp(e.x,46,W-46),clamp(e.y+up*(w.mark?HIGH_COMMAND.way.head+15:15),12,H-12),O.col(p))}
  // (corners round the foe the chosen army is after, where it was last seen)
  prey(g,p){const n=p.next||{k:p.order,aim:p.aim};if(n.k!=='attack'||!n.aim)return;const q=this.at(n.aim.x,n.aim.y),r=11;g.lineWidth=2.5;for(const [c,w] of [[HIGH_COMMAND.halo,4.5],[ARMY_ORDERS.attack.col,2]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();
      for(const [i,j] of [[1,1],[1,-1],[-1,1],[-1,-1]]){g.moveTo(q.x+i*r,q.y+j*(r-5));g.lineTo(q.x+i*r,q.y+j*r);g.lineTo(q.x+i*(r-5),q.y+j*r)}g.stroke()}}
  // (the Armies button over the map, #camArmies: with more than one army; from afar always. worldcamera.js button)
  button(){RegionView.button();const n=this.armies().length;return n>1||MapCam.afar?'Armies '+n:''}
}
const HighCommand=new HighCommandView();
onWorld(()=>{HighCommand.sel=null;HighCommand.was=null;HighCommand.seen=[]});
document.getElementById('armyBar')?.addEventListener('click',e=>{const b=e.target.closest('[data-army]');if(b&&!b.disabled)HighCommand.act(b.dataset.army)});
document.getElementById('camArmies')?.addEventListener('click',()=>HighCommand.list());
// (hc-: army- is the Army screen's own, character.js charAct: claimed here, all its buttons (Manage Group, Battle duty, Company rules, Auto Reinforce) did nothing, 2026-12-28 to 12-31)
onAct('hc-',(a,arg)=>{if(G.mode!=='armies')return;closeOver();if(a==='hc-pick'){const p=HighCommand.of(arg);if(p)HighCommand.show(p)}else if(a==='hc-new'){act('cm-open',arg);act('cm-army')}});
