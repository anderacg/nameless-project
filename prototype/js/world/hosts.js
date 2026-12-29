'use strict';
/* ---------- hosts: armies that march together (doc/HOSTS_DESIGN.md, phases 1 and 2) ----------
   A host is a leader and the armies that follow him, each still drawn and fighting as itself, never merged. On the march they walk
   in a column on the leader's own path: his trail (a point every HOSTS.crumb px, kept for each leader while he leads, never saved),
   each member making for its place back along it (Host#back: the owner's rule for rings, "big army, bigger interaction
   touchpoint, otherwise the army units may collide": each army's ring behind the one ahead of it, HOSTS.gap px between the two
   rings, so armies never stand inside one another), so on a long road they string out along it, through a ford or round a wood
   as he went; standing still, they stand in that column behind him. A member behind its place hurries (HOSTS.catch); one farther
   than HOSTS.far past its place (back from a patrol, a stay) makes straight for the leader first. The host goes at its slowest
   member's pace: the leader is slowed to it (paceOf). A member keeps its place: it runs off after no prey.
   Phase 1: your host, you and your companions' parties with the order Follow (world/brains.js CompanionBrain), in the order
   they were given it (fseq); each within HOSTS.join past its place in the column of a battle of yours joins it (joinReach,
   battle/engage.js).
   Phase 2 (HOSTS.lord): lords. Who may march with you: a lord of your realm, of a realm allied to it, or one whose relation with
   you is lord.rel or more (Host.friend); never one hostile to you.
   - A lord follows you (l.follow: {since, until, seq}, saved with him): asked in his talk (story/conversation.js LordSpeaker, the
     check 'follow' of DIALOGUE.checks: by his relation, your honour with his realm, your renown, Charisma and Persuasion, his
     temper; refused while he has fewer than lord.troops men, a siege to lay or to break, or your host has lord.max lords), or
     offering it himself (a day's chance, lord.offer, a friend within lord.near: his page, Accept or Decline). He keeps his place
     (world/brains.js LordBrain); his days up, he takes his leave; turned hostile, no longer a friend, his men too few: he goes.
     In a battle of yours each decides as any lord near would (battle/engage.js lordWhy: his realm at war with your foe's, a
     friend), within HOSTS.join; he stands aside when you attack those his realm is at peace with (and leaves your host for it,
     relation lord.peace lower) or when the odds are hopeless (lord.hopeless) and his temper cautious; the battle's page names him.
   - You follow a lord (Host.under: {id, since, until}, saved: the piece hosts): Follow on a friend's ring (world.js followStart)
     makes you a member of his host; your band keeps its place in his column (world.js followStep), waits at his gate while he is
     inside, and takes it up again after a battle or a talk. His battle near: its page, Join or Stand aside (relation lord.aside
     lower). His days up, he lets you go (relation, renown, honour: lord.end); Stop following before that, or gone far from him
     (lord.desert × far), costs relation lord.leave and honour lord.honor.
   Phase 3 (HOSTS.camp): realm campaigns. Each day a realm at war with no campaign under way may begin one (camp.start): its
   strongest free lord its marshal (l.campaign: {tgt, since, until}), camp.members of its free lords nearest him (within
   camp.reach, camp.troops men or more) his host (l.with: his id; wseq, their places); they march on its enemy holding nearest
   him, at the host's pace, and lay siege together: the marshal resolves it with all their strength (realms.js resolveSiege,
   Host.besiegers), the members never alone. It ends: the holding taken (or no longer an enemy's), the marshal beaten, or its
   days up (camp.days); its members go their own way. Serving the realm, you are summoned (a page: Ride with his host, his
   days; Decline, honour camp.refuse lower). ---------- */
// (lagTol: px a member may stand past its place before those behind count it as lagging and wait on it: a fraction of a px, as men
// filling their places leave it, is no lag; core/assign.js)
const HOSTS={crumb:6,gap:22,lagTol:2,catch:1.3,far:160,join:220,
  lord:{rel:20,max:3,troops:6,days:[5,10],near:150,offer:.03,leave:6,honor:2,end:{rel:5,renown:3,honor:2},hopeless:2.5,cautious:['greedy','cunning'],aside:3,peace:6,desert:3},
  camp:{start:.12,min:3,members:[2,4],troops:9,reach:700,days:20,refuse:3}};
// (an army's ring in a host's column: its outer ring, march.js marchOuter; none with world battles off)
const hostRing=o=>WORLD_BATTLE.on?marchOuter(o):0;
class Host{
  constructor(lead,members){this.lead=lead;this.members=members}
  // ---- your host: you, your companions' parties that follow you and the lords that do (none: no host)
  static yours(){const ps=cparties().filter(p=>p.order==='follow'&&!p.inside&&!p.fight),ls=this.lords().filter(l=>!l.fight),seq=o=>o.cid?o.fseq||0:o.follow.seq||0;
    const m=[...ps,...ls].sort((a,b)=>seq(a)-seq(b));return m.length?new Host(P,m):null}
  static lords(){return W.lords.filter(l=>l.follow&&!l.dead&&!l.gone&&!l.held)}
  // (how many lords your host holds: a ruler's more, world/crown.js)
  static most(){return Crown.rules?CROWN.summon.max:HOSTS.lord.max}
  // (the host an army is in, or leads: yours, or the lord's you follow)
  static of(o){const h=this.yours();if(h&&(h.lead===o||h.members.includes(o)))return h;const u=this.leader();if(u&&(o===P||o===u))return new Host(u,[...this.campMembers(u),P]);
    const L=o.campaign?o:o.with&&W.lords.find(l=>l.id===o.with&&l.campaign&&!l.dead);return L?new Host(L,this.campMembers(L)):null}
  // (a marshal's host: the lords with him, in their places)
  static campMembers(L){return W.lords.filter(l=>l.with===L.id&&!l.dead&&!l.gone&&!l.held).sort((a,b)=>(a.wseq||0)-(b.wseq||0))}
  // (a lord's pace in his host: a marshal's, slowed to his host's slowest)
  static paceFor(l){return l.campaign?this.of(l)?.paceOf()??1:1}
  // (the next place in your column)
  static seq(){return Math.max(0,...cparties().map(p=>p.fseq||0),...this.lords().map(l=>l.follow.seq||0))+1}
  // ---- the leader's trail: a point each time he has gone crumb px, as long as the column needs
  // (where he stands: a column's middle, not its head, march.js marchPoint)
  static trailOf(o){let t=this.trails.get(o);if(!t){const p=marchPoint(o);this.trails.set(o,t=[[p.x,p.y]])}return t}
  mark(){const o=marchPoint(this.lead),t=Host.trailOf(this.lead),l=t[t.length-1],d=Math.hypot(o.x-l[0],o.y-l[1]);if(d<HOSTS.crumb)return;if(d>HOSTS.far)t.length=0;t.push([o.x,o.y]);// (a leap, out of a gate: a fresh trail)
    const keep=Math.ceil((this.back(this.members.at(-1))+2*HOSTS.gap)/HOSTS.crumb)+2;if(t.length>keep)t.splice(0,t.length-keep)}
  // (how far back along the trail a member's place is: each ring (march.js marchOuter; none with world battles off) behind the
  // one ahead of it, HOSTS.gap px between them; the leader's 0)
  back(o){let s=0,a=this.lead;for(const m of this.members){s+=hostRing(a)+hostRing(m)+HOSTS.gap;if(m===o)return s;a=m}return o===this.lead?0:s}
  // (every member's place: back along the trail from the leader, each where its ring stands HOSTS.gap px clear of the ring of the
  // place ahead of it, straight, so round a bend too; one lagging behind its place holds those behind it back past it, more the more
  // it lags past HOSTS.lagTol (2026-11-14, the owner: "lord army still moving back and forth": it was all at once past lagTol, so a
  // place behind jumped back and forward again as the one ahead lagged and caught up); the trail
  // shorter, on past its oldest point the way it went, none yet: straight back from the leader toward the member)
  places(){
    const L=this.lead,at0=marchPoint(L),lx=at0.x,ly=at0.y,t=Host.trailOf(L),pts=[{x:lx,y:ly}];for(let k=t.length-1;k>=0;k--){const q=pts.at(-1);if(Math.hypot(t[k][0]-q.x,t[k][1]-q.y)>1e-6)pts.push({x:t[k][0],y:t[k][1]})}
    const out=new Map();let i=0,c=pts[0],prev=pts[0],a=L;
    for(const m of this.members){const need=hostRing(a)+hostRing(m)+HOSTS.gap,far=a!==L?Math.hypot(a.x-lx,a.y-ly):0;
      // (its place with no one lagging; then, the one ahead lagging past lagTol, as much farther from the leader as it lags past it)
      const find=lag=>{let j=i,cc=c,place=null;const ok=p=>Math.hypot(p.x-prev.x,p.y-prev.y)>=need&&Math.hypot(p.x-lx,p.y-ly)>=lag;
        while(!place){let r=pts[j+1],end=!r;if(end){const q=pts[j-1]||{x:lx,y:ly},u=j||cc!==pts[0]?{x:cc.x-q.x,y:cc.y-q.y}:{x:m.x-lx,y:m.y-ly},d=Math.hypot(u.x,u.y)||1,k=need+lag+Math.hypot(cc.x-prev.x,cc.y-prev.y)+Math.hypot(cc.x-lx,cc.y-ly)+1;
            r=j||Math.hypot(u.x,u.y)>1e-6?{x:cc.x+u.x/d*k,y:cc.y+u.y/d*k}:{x:cc.x-k,y:cc.y}}
          if(!ok(r)&&!end){cc=r;j++;continue}let lo=0,hi=1;const at=s=>({x:cc.x+(r.x-cc.x)*s,y:cc.y+(r.y-cc.y)*s});if(ok(cc))hi=0;else for(let n=0;n<30;n++){const s=(lo+hi)/2;if(ok(at(s)))hi=s;else lo=s}
          place=at(hi);cc=place}return{place,j,cc}};
      let f=find(0);const over=far-Math.hypot(prev.x-lx,prev.y-ly)-HOSTS.lagTol;if(over>0)f=find(Math.hypot(f.place.x-lx,f.place.y-ly)+over);
      const place=f.place;i=f.j;c=f.cc;
      out.set(m,place);prev=place;a=m}
    return out}
  // a member's place (places)
  slot(o){return this.members.includes(o)?this.places().get(o):null}
  // ---- a member's moment (go(x, y, step): its brain's way of moving there, its step at its own pace sp)
  static keep(o,sp,go){const h=this.of(o);if(!h)return false;h.mark();const L=marchPoint(h.lead),far=Math.hypot(L.x-o.x,L.y-o.y)>h.back(o)+HOSTS.far,s=far?{x:L.x,y:L.y}:h.slot(o),d=Math.hypot(s.x-o.x,s.y-o.y);
    if(d>1.5)go(s.x,s.y,Math.min(d,sp*(far||d>HOSTS.gap/2?HOSTS.catch:1)));return true}
  // ---- the leader's pace: slowed to its slowest member near (within far), never faster. Their own paces, before the ground
  // (they walk where he walked a moment later: the ground slows them as it slowed him); a multiplier of his
  static base(o){return o===P?bandPace():paceRatio(listSpeeds(o.troops))*sizeMul(o.troops.length)*EscapeStamina.factor(o)*(o.mapKind==='lord'&&mountedShare(listSpeeds(o.troops))<.5?.85:1)}
  paceOf(){const own=Host.base(this.lead);let m=1;for(const o of this.members)if(Math.hypot(o.x-this.lead.x,o.y-this.lead.y)<=this.back(o)+HOSTS.far)m=Math.min(m,Host.base(o)/Math.max(.01,own));return Math.max(.3,m)}
  // (your pace, as world.js moves you: your host's slowest member's, or yours)
  static yourPace(){const h=this.yours();return h?h.paceOf():1}
  // (is o one of your host's members, near enough a battle of yours to join it)
  static joins(o){const h=this.yours();return !!h&&h.members.includes(o)&&Math.hypot(o.x-P.x,o.y-P.y)<this.joinReach(o)}
  // (how near you one of your host's members joins a battle of yours: HOSTS.join past its place in your column, so a long column's
  // last joins as its first does)
  static joinReach(o){const h=this.yours();return HOSTS.join+(h&&h.members.includes(o)?h.back(o):0)}

  // ---- phase 2: who may march with you: your realm's, its ally's, a friend; never one hostile to you
  static friend(l){return !!l&&!hostileTo(l.fac)&&(!!P.fac&&(P.fac===l.fac||relOf(P.fac,l.fac).s==='ally')||relWith(l)>=HOSTS.lord.rel)}
  // (why he will not follow you now: '' he may; false: not to be asked)
  static askWhy(l){const X=HOSTS.lord;if(!l||l.dead||l.follow||hostileTo(l.fac)||this.leader()===l)return false;const w=pr(l);if(!this.friend(l))return w.He+' does not know you well enough';
    if(this.lords().length>=this.most())return 'Your host has lords enough';if(l.troops.length<X.troops)return w.He+' has too few men';if(l.state==='siege'||l.state==='relieve')return w.He+' has a siege to see to';return ''}
  // he follows you, for days; his line
  static lead(l,days){const X=HOSTS.lord,n=days||rint(...X.days);if(l.inside)l.leave();l.follow={since:G.day,until:G.day+n,seq:this.seq()};log(lordName(l)+' follows you for '+n+' days.','good','war');return n}
  static release(l,why){if(!l.follow)return;l.follow=null;if(!l.dead)lordThink(l);if(why)log(why,'gold','war')}
  // ---- a lord's moment while he follows you (world/brains.js LordBrain): his place in your column
  static lordStep(l,d,brain){if(l.inside)l.leave();if(inFight(l))return true;brain.cool(l,d);const ox=l.x;
    this.keep(l,moveStep(lordSpeed(l),d),(x,y,s)=>Router.travel(l,{x,y},s));brain.face(l,ox);return true}
  // ---- a battle of yours: each lord of your host decides (engage.js, after its helpers are asked): the odds hopeless and his
  // temper cautious, he stands aside; left out (lordWhy: his realm at peace with your foe's), he stands aside, and for an attack
  // on those at peace with his realm he leaves your host. The ones standing aside, with why: e.asides
  static decide(e){const X=HOSTS.lord,fr=foeRealm(e),out=[];if(e.kind==='tourney')return;
    const foe=rating(e.list||[],e.lv||1)+e.foes.reduce((a,o)=>a+(o.power?o.power():power(o.troops)),0),ours=partyPower()+e.allies.reduce((a,o)=>a+(o.power?o.power():power(o.troops)),0);
    for(const l of this.lords()){if(Math.hypot(l.x-P.x,l.y-P.y)>this.joinReach(l)||l===e.ref)continue;const i=e.allies.indexOf(l),temper=l.temper||'';
      if(i>=0&&foe>ours*X.hopeless&&X.cautious.includes(temper)){e.allies.splice(i,1);out.push([l,'the odds are hopeless']);continue}
      if(i>=0)continue;const peace=fr&&fr!=='player'&&FACS[fr]&&!atWar(l.fac,fr)&&l.fac!==fr,w=pr(l);
      if(peace&&!(P.fac&&atWar(P.fac,fr))){out.push([l,w.his+' realm is at peace with the '+FACS[fr].n]);changeRel(l,-X.peace,'you attacked those at peace with '+w.his+' realm');this.release(l,lordName(l)+' will not ride with one who attacks the friends of '+w.his+' realm. '+w.He+' leaves your host.')}
      else if(fr===l.fac)out.push([l,'they are '+w.his+' own realm']);else out.push([l,w.he+' has no quarrel with them'])}
    e.asides=out}
  static asidesHtml(e){return e.asides?.length?'<p class="bad">Standing aside: '+e.asides.map(([l,w])=>lordName(l)+' ('+w+')').join('; ')+'.</p>':''}
  // ---- you follow a lord: his host (Host.under), its leader now
  static leader(){const u=this.under;return u&&W.lords.find(l=>l.id===u.id&&!l.dead&&!l.gone&&!l.held)||null}
  static follows(o){return !!this.under&&this.leader()===o}
  static canFollow(o){return o?.mapKind==='lord'&&this.friend(o)&&!o.follow&&!this.under&&!o.dead&&o.troops.length>0}
  static join(o,days){const X=HOSTS.lord,n=days||rint(...X.days);this.under={id:o.id,since:G.day,until:G.day+n};log('You join the host of '+lordName(o)+' for '+n+' days.','gold','war');return n}
  // (you leave him: before his days are up, relation and honour; his days up, his thanks; why: its line)
  static leave(early,why){const l=this.leader(),X=HOSTS.lord;this.under=null;if(!l)return;
    const w=pr(l);if(early){changeRel(l,-X.leave,'you left '+w.his+' host');addHonor(l.fac,-X.honor,true);log(why||'You leave the host of '+lordName(l)+' before '+w.he+' lets you go.','bad','war')}
    else{changeRel(l,X.end.rel,'you marched with '+w.him);P.renown+=X.end.renown;addHonor(l.fac,X.end.honor,true);log(lordName(l)+' lets you go with '+w.his+' thanks.','good','war')}}
  // (your place in his column: world.js followStep; he inside a holding, at its gate)
  static yourSlot(l){if(l.inside){const t=townBy(l.inside);return t?gateGoal(t):{x:l.x,y:l.y}}const h=this.of(P);h.mark();return h.slot(P)}
  // (each moment on the map: your place taken up again after a battle or a talk; his battle near, its page)
  static watch(){const l=this.leader();if(!l){if(this.under)this.under=null;return}if(G.mode!=='world'||G.modal)return;
    if(!G.follow&&this.paused&&(followable(l)||l.inside)){this.paused=false;G.follow={o:l,crumbs:[[l.x,l.y]],host:true}}// (paused till he can be followed again: his fight's page shut while he still fought dropped you from his column, a deserter)
    const f=l.fight&&W.fights.find(x=>x.id===l.fight);if(f&&this.asked!==f.id&&Math.hypot(f.x-P.x,f.y-P.y)<HOSTS.join+(this.of(P)?.back(P)||0)){this.asked=f.id;fightMeet(f)}}
  // (his battle's page: Stand aside, in place of Watch from afar)
  static asideAct(f){const l=this.leader();return l&&f.sides.some((_,i)=>sideParties(f,i).includes(l))?['hs-aside',null,'Stand aside']:null}
  // ---- each day: lords that follow you, their days up or no longer friends, go; his host: its days, or you gone far from it;
  // a friend near may offer to follow you
  static day(){const X=HOSTS.lord;this.campaignDay();
    for(const l of this.lords()){if(G.day>=l.follow.until)this.release(l,lordName(l)+' takes '+pr(l).his+' leave of your host.');else if(!this.friend(l)||l.troops.length<3)this.release(l,lordName(l)+' leaves your host.')}
    if(this.under){const l=this.leader();if(!l||hostileTo(l.fac))this.under=null;else if(G.day>=this.under.until)this.leave(false);
      else if(!G.follow&&!this.paused&&Math.hypot(l.x-P.x,l.y-P.y)>(this.of(P)?.back(P)||0)+HOSTS.far*X.desert)this.leave(true,'You have gone far from the host of '+lordName(l)+': '+pr(l).he+' counts you gone.')}
    if(G.quietEvents||G.mode!=='world'||G.modal||Captivity.held)return;
    const o=W.lords.find(l=>!this.askWhy(l)&&!l.inside&&!l.fight&&Math.hypot(l.x-P.x,l.y-P.y)<X.near);if(o&&Math.random()<X.offer)this.offer(o)}
  // (his offer: a page, Accept or Decline)
  // (said in the dialogue box: story/conversation.js PieceSpeaker)
  static offer(l){G.mode='dialog';G.hostOffer=l;new Conversation(new PieceSpeaker({role:'lord',o:l,key:'host:'+l.id,name:lordName(l),sub:'Of the '+FACS[l.fac].n,replies:[{act:'hs-accept',label:'Accept',why:this.askWhy(l)||'',primary:true}]}))
    .say(lordName(l)+' of the '+FACS[l.fac].n+' rides up beside you.',true).say('The road is safer for two hosts than one. May I ride with you for a while?').show({close:['hs-decline',null,'Decline']})}
  // ---- phase 3: each day, the realms' campaigns under way kept to their aim, ended when done; a realm at war may begin one
  static campaignDay(){const C=HOSTS.camp;
    for(const L of W.lords.filter(l=>l.campaign)){const c=L.campaign,t=townBy(c.tgt),ms=this.campMembers(L);
      if(L.dead||L.gone||L.held)this.disband(L,'The host of '+L.name+' breaks up.');
      else if(t&&t.owner===L.fac)this.disband(L,'With '+t.name+' taken, the host of '+L.name+' breaks up.');
      else if(!t||!atWar(L.fac,t.owner)||G.day>c.until||!ms.length)this.disband(L,'The host of '+L.name+' disperses.');
      else{if(L.state!=='siege'){L.state='march';L.tgt=c.tgt}for(const m of ms){if(m.troops.length<3){this.part(m);continue}m.state=L.state==='siege'?'siege':'march';m.tgt=L.tgt}}}
    for(const l of W.lords.filter(l=>l.with&&(l.dead||!W.lords.some(L=>L.id===l.with&&L.campaign&&!L.dead))))this.part(l);
    for(const f of FIDS){if(W.dead[f]||!realmOf(f).enemies().length||W.lords.some(l=>l.campaign&&l.fac===f)||Math.random()>=C.start)continue;this.campaign(f)}}
  // (a realm's campaign begun: its marshal, his host, his aim; its news; you summoned, serving it)
  // (inside a besieged holding of his realm: he does not leave one he is defending, realms.js lordThink; a campaign called him out)
  static defending(l){const h=l.inside&&townBy(l.inside);return !!h&&besieged(h)&&h.owner===l.fac}
  static campaign(f){const C=HOSTS.camp,free=lordsOf(f).filter(l=>!l.dead&&!l.gone&&!l.held&&!l.follow&&!l.with&&!l.campaign&&!l.fight&&!LordOrders.of(l)&&l.troops.length>=C.troops&&!['siege','relieve'].includes(l.state)&&this.leader()!==l&&!Host.defending(l));
    if(free.length<C.min)return null;const L=free.reduce((a,b)=>b.power()>a.power()?b:a),foes=TOWNS.filter(t=>!t.gone&&t.owner&&atWar(f,t.owner)),t=nearestReach(L,foes);if(!t)return null;
    const ms=free.filter(l=>l!==L&&Math.hypot(l.x-L.x,l.y-L.y)<=C.reach&&Router.reach(l,L)).sort((a,b)=>Math.hypot(a.x-L.x,a.y-L.y)-Math.hypot(b.x-L.x,b.y-L.y)).slice(0,C.members[1]);if(ms.length<C.members[0])return null;
    if(L.inside)L.leave();L.campaign={tgt:t.name,since:G.day,until:G.day+C.days};L.state='march';L.tgt=t.name;ms.forEach((m,i)=>{m.with=L.id;m.wseq=i+1;m.state='march';m.tgt=t.name});
    worldEvent({text:'The '+FACS[f].n+' make '+L.name+' their marshal: '+(ms.length+1)+' lords march on '+t.name+'.',fac:[f,t.owner],x:L.x,y:L.y,towns:[t],cls:t.owner===P.fac||t.owner==='player'?'bad':f===P.fac?'good':'',
      past:L.name+' of the '+FACS[f].n+' led '+(ms.length+1)+' lords on '+t.name});
    if(P.fac===f&&!this.under&&!G.quietEvents&&G.mode==='world'&&!G.modal&&!Captivity.held)this.summon(L);return L}
  static summon(L){G.mode='dialog';G.hostSummon=L;const c=L.campaign;new Conversation(new PieceSpeaker({role:'lord',o:L,key:'host:'+L.id,name:lordName(L),sub:'Marshal of the '+FACS[L.fac].n,
      facts:'<p class="muted">Declining costs honour with the '+FACS[L.fac].n+' ('+HOSTS.camp.refuse+').</p>',replies:[{act:'hs-summon',label:'Ride with '+pr(L).his+' host',why:this.under?'You follow another':'',primary:true}]}))
    .say('A rider brings word from '+lordName(L)+'.',true).say('The lords of the '+FACS[L.fac].n+' march with me on '+c.tgt+'. You serve the realm: ride with my host.').show({close:['hs-decline-summon',null,'Decline']})}
  // (a member gone its own way; a campaign ended, its line, its members released)
  // (one laying siege goes on with it: thinking afresh began his siege again from its first day)
  static part(l){l.with=null;l.wseq=null;if(!l.dead&&l.state!=='siege')lordThink(l)}
  static disband(L,why){for(const m of this.campMembers(L))this.part(m);L.campaign=null;if(!L.dead&&L.state!=='siege'){L.state='home';lordThink(L)}
    if(why)worldEvent({text:why,fac:[L.fac],x:L.x,y:L.y,past:why.replace(/\.$/,'')})}
  // (the lords besieging t with l: his host's, there; or him alone)
  static besiegers(l,t){if(!l.campaign)return[l,...LordOrders.beside(l,t)];const h=new Host(l,this.campMembers(l));return[l,...h.members.filter(m=>!m.fight&&Math.hypot(m.x-t.x,m.y-t.y)<h.back(m)+HOSTS.far*1.5)]}
  static save(){return this.under?{under:this.under}:null}
  static load(v){this.under=v?.under||null;this.paused=!!this.under}
}
Host.trails=new WeakMap();Host.under=null;
onWorld(()=>{Host.trails=new WeakMap();Host.under=null;Host.paused=false;Host.asked=null});
onAct('hs-',a=>{
  if(a==='hs-accept'||a==='hs-decline'){const l=G.hostOffer;G.hostOffer=null;G.mode='world';hidePanel();if(a==='hs-accept'&&l&&!Host.askWhy(l))Host.lead(l);else if(l)log('You thank '+lordName(l)+', and ride on alone.','gold','war');return}
  if(a==='hs-summon'||a==='hs-decline-summon'){const L=G.hostSummon;G.hostSummon=null;G.mode='world';hidePanel();if(!L||!L.campaign)return;
    if(a==='hs-summon'&&!Host.under){Host.join(L,Math.max(1,L.campaign.until-G.day));Host.paused=false;G.follow={o:L,crumbs:[[L.x,L.y]],host:true}}else{addHonor(L.fac,-HOSTS.camp.refuse,true);log('You do not answer the call of '+lordName(L)+'.','bad','war')}return}
  if(a==='hs-aside'){const l=Host.leader();if(l)changeRel(l,-HOSTS.lord.aside,'you stood aside from '+pr(l).his+' battle');G.fg=null;G.mode='world';hidePanel();if(l)log('You stand aside while '+lordName(l)+' fights.','bad','war')}});
Systems.add({name:'hosts',order:{day:177},day:()=>Host.day()});
Saves.add({key:'hosts',order:345,defaults:null,save:()=>Host.save(),load:v=>Host.load(v)});
