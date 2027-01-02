'use strict';
/* ---------- the guards met where they stand (the owner, 2026-12-21: "Make sure that guard or garrison can be interact to attack or
   help defense somethings"; data/wallwatch.js GUARD_TALK) ----------
   A man of a holding's watch (townwatch.js TownMan: at its roads, before its lord's door, on its rounds, at its estates; wallwatch.js
   WallMan: on its walls, towers and gates) is a world object while he is out in your sight (GuardFigure): walked up to, he talks (a
   man up on a wall or a tower calls down to you at its foot, GUARD_TALK.call). Help defend, while his holding has a threat
   (GuardTalk.threat): a siege (you ride at the besiegers: the garrison sallies beside you, engage.js startEncounter), a battle near
   it with its realm's men in it (you ride to it and take a side: fights.js), a band or a beast near it (you ride at it, and the
   guards come out beside you: a sortie of the garrison, its fallen its own, GuardTalk.sortie). Attack: the guards at his post and
   those beside it (GUARD_TALK.near, most; a man up on a wall alone, one man, and he stays up there: battle/highpost.js), his realm hostile, fought on the map where they stand
   (GuardTalk.posts; the owner, 2026-12-22: "Attacking guards or garrison should not open a separated battle map"); won, the fallen
   are off the garrison (an estate's own off its guards), their posts empty GUARD_TALK.empty days, and the holding remembers, told in
   the log and the chronicle, whether you won, withdrew or were beaten (engage.js ON_WIN.guards; the owner, 2026-12-24: "The guard or
   garrison consequences is not recorded after battle"). A free folk's guards (no realm) the same, the folk hostile
   a while and every realm thinking less of you (siege.js provokeFolk); the barracks' sentry (gfx/barracks3d.js) and the captain of the
   watch who gives work (world/giverfigure.js) as well (the owner, 2026-12-24: "These guards or garrison should be able to attacked by
   player right?"). A holding that wants you (a crime) has them ask its fine first; your own fief's
   speak as your men. Turned on, they are your foes in deed (the owner, 2026-12-24: "Attacking guards or garrison still not hostile.
   Also they keep respawn at the same position without any penalty from previous fight or dead"): while the holding is your foe its
   watch, its gates' guards (the owner, 2026-12-27: "Make sure there's a guard defends gates") and its estates' guards who see you leave their posts and come at you (roused, chase, fallOn), its garrison
   sallies at you (defence.js atYou), and each fight more with them costs you honour and hostility anew; each man's own post stands
   empty by how he fared, slain or fled (fell); one who got away is still out there, running for his holding (guardrun.js). He runs from
   you once (known, giveUp; the owner, 2027-01-02, in Thai: what follows a fight "doesn't feel connected ... it's like he can run away again"): beaten
   again he yields, and is yours to take prisoner, let go or cut down (take, free, slay). The men themselves stay art (never saved): only what you do with them is the world's ---------- */
class GuardFigure extends Person{
  constructor(m,t){super();this.m=m;this.t=t}
  // (where he shows: up on a wall, over his ground by its height; up on his lord's house (lorddecks.js) he is met from beside it, at his
  //  ground, and picked where he shows)
  get x(){return this.m.x} get y(){return this.m.y-(this.m.deck?0:this.m.z||0)}
  get mapKind(){return 'guard'}
  // (his realm: his holding's, or his lord's who rests there: guestwatch.js; yours: one of your own men, or a companion's)
  get fac(){return this.m.fac} get ofHolding(){return this.m.ofHolding}
  get yours(){return GuestWatch.yours(this.m.src)}
  get meetsAnyTime(){return true}
  here(){const m=this.m,t=this.t;return !m.hid&&!m.inside&&!t.gone&&(TownWatch.men(t).includes(m)||!!WallWatch.of.get(t)?.men.includes(m)||GuardRun.out.includes(m)||GuardFigure.sentry(t)===m)}
  inView(V){return this.here()&&yourSight(V).sees(this.m.x,this.m.y,1.3)}
  pick(at){const m=this.m;if(this.inView(at.V))at.add(this,5,5+(m.deck?footView()===3?m.up*World3D.V.rise:m.z:0))}
  // (up on a wall or a tower: he calls down from it, and is fought alone)
  up(){return (this.m.z||0)>0}
  reachRadius(){const l=this.m.deck&&WatchPosts.lord(this.t);return l?boxReach(this,LordDecks.box(l))+GUARD_TALK.down+4:this.up()?GUARD_TALK.call:REACH}
  meet(){GuardTalk.meet(this)}
  name(){const r=(this.t.races||[])[0],N=FOLK_NAMES[r]||FOLK_NAMES.human;return N[(this.m.id>>>3)%N.length]}
  tip(){return '<b>'+htmlText(ST[this.m.type]?.n||'Guard')+'</b><small>'+GuardTalk.post(this)+'</small><span class="act">Click: talk'+(GuardTalk.threat(this.t)?', help defend':'')+'</span>'}
  // (him as he is drawn, standing: a watch's man (wallwatch.js draw), the barracks' sentry (gfx/barracks3d.js): his portrait's)
  sprite(){const m=this.m,t=this.t;return m.w?.o?marchSprite(m,m.army,0):m.key==='barracks'?figFollower(facCol(t),2,t.races[0],false,0):null}
  // (each man's one figure, kept while he is; all those out now: the watches near you)
  static of=new WeakMap();
  static fig(m,t){let f=this.of.get(m);if(!f||f.t!==t)this.of.set(m,f=new GuardFigure(m,t));return f}
  static all(){if(!GUARD_TALK.on)return [];const out=[];for(const W0 of [TownWatch.of,WallWatch.of])for(const [t,w] of W0)for(const m of w.men)if(!m.hid&&!m.inside)out.push(this.fig(m,t));
    for(const m of GuardRun.out)if(!m.hid)out.push(this.fig(m,m.t));
    for(const t of this.shown.keys()){const m=this.sentry(t);if(m)out.push(this.fig(m,t))}return out}
  // (the barracks' sentry, drawn by his building: a guard like any while he is drawn (shown at (x, y), within half a second))
  static shown=new Map();
  static show(t,x,y){let m=this.shown.get(t);if(!m)this.shown.set(t,m=this.man(t,'barracks',t.seed|0));m.x=x;m.y=y;m.at=performance.now()}
  static sentry(t){const m=this.shown.get(t);return m&&performance.now()-m.at<500?m:null}
  // (a man of t's foot who is none of its watches': the barracks' sentry, the captain in his talk)
  static man(t,kind,id){return new PostMan(t,kind,id)}
}
// (a guard who is none of its watches', of holding t: the barracks' sentry (kind barracks), the captain in his talk (captain))
class PostMan extends Person{
  constructor(t,kind,id){super();Object.assign(this,{t,key:kind,kind,id,type:levyOf((t.races||[])[0]),x:0,y:0,z:0,hid:false,inside:false})}
  get ofHolding(){return this.t}
}
class GuardTalk{
  // (what he guards, in a line)
  static post(f){const g=this.duty(f),o=f.m.src;return o?cap1(GuestWatch.label(o))+' man: '+g[0].toLowerCase()+g.slice(1):g}
  static duty(f){const m=f.m,t=f.t,k=m.post0?.est;return m instanceof GuardRun?'Guard of '+(m.site?'the '+m.site.name:t.name)+(m.yielded?', beaten':m.home?', on his way back':m.spared?', on his way home':', on the run'):k?'Guard of the '+ESTATES[k].n.toLowerCase()+' of '+t.name:m.kind==='hall'?'Guard of the '+TOWN_WATCH.hall.of[WatchPosts.lord(t)?.type||'village']+' of '+t.name:m.kind==='about'?'On his rounds of the '+TOWN_WATCH.hall.of[WatchPosts.lord(t)?.type||'village']+' of '+t.name:m.kind==='deck'?'Up on the '+TOWN_WATCH.hall.of[WatchPosts.lord(t)?.type||'village']+' of '+t.name:m.kind==='round'?'On his rounds of '+t.name:m.kind==='beat'?'Walking the road into '+t.name:
    m.kind==='drill'?'Of the garrison of '+t.name+(m.now==='rest'?', at rest':m.now==='in'?', off to bed':', at drill'):m.kind==='in'?'Of the garrison of '+t.name:m.kind==='barracks'?'Sentry of the barracks of '+t.name:m.kind==='captain'?'Captain of the watch of '+t.name:m.kind==='sentry'?'Sentry on the walls of '+t.name:m.kind==='archer'?'Archer in a tower of '+t.name:m.kind==='warden'?'At a tower door of '+t.name:'Of the watch of '+t.name}
  /* (the threat to holding t now, the first of: its besieger; a battle near it with its realm's men in it (s: their side); the nearest
     band or beast near it, in no fight. {k, o, n: its name, why: why you can't help}; null none) */
  static threat(t){const X=GUARD_TALK.threat,d=o=>Math.hypot(o.x-t.x,o.y-t.y);if(t.ruined?.())return null;
    for(const l of W.lords)if(!l.dead&&l.state==='siege'&&l.tgt===t.name)return{k:'siege',o:l,n:lordName(l),why:P.fac&&P.fac===l.fac?'Your own realm besieges it':''};
    for(const f of W.fights){if(d(f)>X.fight*TILE)continue;const s=f.sides.findIndex((_,i)=>sideParties(f,i).some(o=>t.owner&&o.faction===t.owner||o.home===t.name));
      if(s>=0){const o=sideParties(f,s)[0];return{k:'fight',o,f,s,n:'A battle',why:joinWhy(f,s)}}}
    let b=null;for(const o of bandits)if(!o.gone&&!o.dead&&!inFight(o)&&d(o)<X.foe*TILE&&(!b||d(o)<d(b)))b=o;
    for(const r of W.monsters){const o=asMonster(r);if(!o.dead&&!inFight(o)&&o.here()&&d(o)<X.foe*TILE&&(!b||d(o)<d(b)))b=o}
    return b?{k:'foe',o:b,n:b.label?b.label():'Raiders',why:''}:null}
  // (their words: the holding's, the threat's and the realm's names in them)
  static say(k,t,T){const S=GUARD_TALK.say,L=S[k],l=Array.isArray(L)?L[(G.day+t.name.length)%L.length]:L;return l.replace(/\{t\}/g,t.name).replace(/\{n\}/g,T?T.n:'').replace(/\{f\}/g,FACS[t.owner]?.n||'free folk')}
  // met: his words and what you may do (G.gd: him)
  static meet(f){const t=f.t,own=t.owner==='player'||f.yours,hostile=!own&&foeAt(t),c=!own&&crimeAt(t),T=hostile?null:this.threat(t),fc=FACS[t.owner];
    G.gd=f;P.tx=null;G.chase=null;G.mode='dialog';const R=[],L=this.party(f),K=own?[]:this.held(f),n=K.length;
    if(n)R.push({act:'gd-take',label:n>1?'Take them prisoner':'Take him prisoner',why:this.noTake(K),primary:true},{act:'gd-free',label:n>1?'Let them go':'Let him go'});
    if(T)R.push({act:'gd-help',label:T.k==='siege'?'Ride against the besiegers':T.k==='fight'?'Ride to the battle':'Ride at them, the guards with you',why:T.why,primary:true});
    if(f.m.yielded)R.push({act:'gd-slay',label:'Cut '+(n>1?'them':'him')+' down (honour −'+(GUARD_TALK.slain.honor*n+GUARD_TALK.beaten.mercy.honor)+')'});
    if(c&&!hostile&&!n)R.push({act:'gd-pay',label:'Pay '+c.fine+' gold',why:P.gold<c.fine?'Not enough gold':''});
    if(!f.yours&&this.foes(t)&&!f.m.yielded)R.push({act:'gd-attack',label:this.attackSay(t,L.length),why:this.beyond(f)});
    const line=this.say(own?'mine':f.m.yielded?'yield':f.m.spared?'spared':n?'caught':f.m instanceof GuardRun&&!f.m.home?'run':T&&!hostile?T.k:this.known(t,f.m)?'known':hostile?'hostile':c?'crime':T?T.k:'quiet',t,T),cr=c&&!hostile?' You owe '+c.fine+' gold.':'';
    new Conversation(new PieceSpeaker({role:'guard',t,key:'guard:'+t.name,name:f.name(),sub:this.post(f),fig:()=>f.sprite(),
      facts:'<p class="muted">'+(f.up()?'He calls down from '+(f.m.deck?'above':'the wall')+'. ':'')+L.length+' guard'+(L.length>1?'s':'')+(n?' beaten':' at his post')+(L.length===1&&Wounds.post(t,f.m.key)<GUARD_TALK.fit?', he is wounded':'')+(fc?', of the <span style="color:'+fc.col+'">'+fc.n+'</span>':'')+' (power '+rating(L)+' vs your '+partyPower()+').'+cr+'</p>',replies:R}))
      .say(line).show({close:['dlg-close',null,'Leave']})}
  // (whether you may turn on t's guards (not your own, nor your realm's), and the choice's words)
  static foes(t){return t.owner!=='player'&&!(t.owner&&P.fac===t.owner)}
  static attackSay(t,n){return (n>1?'Attack the guards':'Attack him')+(foeAt(t)?'':t.owner?' (the '+FACS[t.owner].n+' turns hostile)':' (its free folk turn hostile)')}
  // (the guards at his post and beside it, his kind first, one you let go on his way home never one of them; a man up on a wall alone, fought as one man (the owner, 2026-12-21: "You
  //  can attack them as well it's the same as 1 unit"))
  static party(f){return this.men(f).map(m=>m.type)}
  static men(f){const t=f.t,m0=f.m,X=GUARD_TALK;if(f.up())return [m0];if(m0.yielded)return this.held(f);
    const ms=[...TownWatch.men(t),...(WallWatch.of.get(t)?.men||[]),...GuardRun.at(t).filter(m=>!m.yielded&&!m.spared),GuardFigure.sentry(t)].filter(m=>m&&m!==m0&&GuestWatch.yours(m.src)===f.yours&&!m.hid&&!m.inside&&!(m.z>0)&&Math.hypot(m.x-m0.x,m.y-m0.y)<=(m0.off&&m.off?X.chase.see:X.near));// (those after you with him too)
    ms.sort((a,b)=>Math.hypot(a.x-m0.x,a.y-m0.y)-Math.hypot(b.x-m0.x,b.y-m0.y));
    // (at his lord's door: the bowmen up on the house over him shoot for him, their places on it kept: battle/highpost.js)
    const H=HIGH_POST,bows=H.on&&TownWatch.household(m0)&&!m0.off?TownWatch.men(t).filter(m=>m.deck&&!m.hid&&ST[m.type].range&&GuestWatch.yours(m.src)===f.yours&&Math.hypot(m.x-m0.x,m.y-m0.y)<=H.watch.px).slice(0,H.watch.most):[];
    return [m0,...ms].slice(0,X.most-bows.length).concat(bows)}
  /* (where each of them starts the fight on the map (worldbattle.js WorldBattleArea place): where he stands; a man up high at his
     place up there: up, px; face; room: how many foes can fight him there; foot: where one goes up to him, way: [[x, y, z, unseen]]
     from it along the wall (none: by the stairs inside his house): battle/highpost.js. HIGH_POST off: he comes down to you, down px
     before you at its foot) */
  static posts(f){const X=GUARD_TALK;if(!f.up()||HIGH_POST.on)return this.men(f).map(m=>m.z>0?this.perch(f.t,m):{x:m.x,y:m.y,type:m.type,key:m.key});
    const m=f.m,d=Math.hypot(m.x-P.x,m.y-P.y)||1,k=Math.min(X.down,d)/d;return [{x:P.x+(m.x-P.x)*k,y:P.y+(m.y-P.y)*k,type:m.type,key:m.key}]}
  static perch(t,m){const R=HIGH_POST.room,d3=footView()===3,q={x:m.x,y:m.y+(d3&&!m.deck?m.dz||0:0),up:m.z,face:m.deck?m.face:m.dir,type:m.type,key:m.key,room:m.deck?.wide?R.wide:R.one,foot:null,way:null};
    if(m.deck){const l=WatchPosts.lord(t),e=l&&LotDoors.at(t,l);if(e)q.foot={x:e.x,y:e.y};return q}
    const W=WallWays.of(m.w),py=n=>n.y+(d3?n.dz||0:0);if(!W)return q;const n=W.lanes.filter(n=>n.g===m.g).reduce((a,b)=>!a||Math.hypot(b.x-m.x,b.y-m.y)<Math.hypot(a.x-m.x,a.y-m.y)?b:a,null);if(!n)return q;
    // (the way up nearest you, by a foot on your side of the ring, or, its gate open to you, any)
    const R0=W.reach([[n,0]]),r=TownWall.of(t),side=o=>!!r&&TownWall.inside(r,Math.floor(o.x/TILE),Math.floor(o.y/TILE)),mine=side(P),open=!Gates.stops(t),f=W.feet.filter(f=>R0.D.has(f)&&(open||side(f)===mine)).sort((a,b)=>WallWalk.cost(R0,a)-WallWalk.cost(R0,b))[0];
    if(f){q.foot={x:f.x,y:f.y};const w=WallWays.path(R0,f).reverse();q.way=w.map((n,i)=>[n.x,py(n),n.z,!!n.hid||i>0&&!!w[i-1].to.find(e=>e[0]===n)?.[2]])}return q}
  /* ---- one you have beaten before (GUARD_TALK.beaten) ----
     known: whether t's man m ran from you once, his post's memory of it (t.gf, kept in the save) or he on the run himself; giveUp: such a
     one broken again in the fight (worldbattle.js escape, morale.js withdrawStep): out of it, his weapon down, on his knees there; true: so;
     held: those in your hands with f: who yielded, near him; or he caught up with on the run, none but runners by him */
  static known(t,m){return m instanceof GuardRun?!m.home:Timed.of(t,'gf').has(m.key)}
  static giveUp(u){const r=u.post.rec,t=r&&r.beaten&&townBy(G.enc?.ref?.town);if(!t||u.post.up||!battleEnemy(0,u))return false;const q=B.world.world(u);
    u.yields=true;r.gave=(r.run||new GuardRun(t,r,q,{told:false})).give(q);B.floats.push({x:u.x,y:u.y-fxUp(22),t:'Yields',life:1.2,c:'#e8d8a0'});leaveField(u);return true}
  static held(f){const m0=f.m,t=f.t;if(!(m0 instanceof GuardRun)||!m0.caught)return [];const near=m=>Math.hypot(m.x-m0.x,m.y-m0.y)<=GUARD_TALK.near;
    if(m0.yielded)return [m0,...GuardRun.at(t).filter(m=>m!==m0&&m.yielded&&near(m))];const L=this.men(f);return L.every(m=>m instanceof GuardRun&&m.caught)?L:[]}
  // (why none of men L can be led off: no room with your prisoners, or all of too high a rank (parley.js cage); '' they can)
  static noTake(L){return prisonerCount()>=prisonCap()?'No room for prisoners':L.every(m=>!ST[m.type]||ST[m.type].tier>=4)?'Veterans of this rank are not led off':''}
  // (those in your hands with f led off, let go or cut down)
  static take(f){const t=f.t,L=this.held(f).filter(m=>cage([m.type]));if(!L.length)return;const gar=this.gone(t,L);wrong(t,{rep:GUARD_TALK.beaten.taken.rep*L.length});
    log((L.length>1?L.length+' guards':'A guard')+' of '+t.name+(L.length>1?' are':' is')+' your prisoner'+(L.length>1?'s':'')+(gar?'. Its garrison is '+gar+' fewer, '+t.gar+' left':'')+'.','good','war')}
  static free(f){const t=f.t,L=this.held(f),X=GUARD_TALK.beaten.spare;for(const m of L){m.rise();m.spared=m.disarmed=true;m.mLook=null}
    addRep(t.name,X.rep,true);mood('release');log('You let '+(L.length>1?'them':'him')+' go. '+(L.length>1?'They':'He')+' will say nothing of you in '+t.name+'.','good','war')}
  static slay(f){const t=f.t,L=this.held(f),X=GUARD_TALK,n=L.length,gar=this.gone(t,L),s=wrong(t,{rep:X.slain.rep*n,honor:X.slain.honor*n+X.beaten.mercy.honor});mood('cruel');
    log('You cut down '+(n>1?'men':'a man')+' who had yielded.'+(s?' '+cap1(s)+'.':'')+avengeGuards(t,n)+(gar?' The garrison of '+t.name+' is '+gar+' fewer, '+t.gar+' left.':''),'bad','war')}
  // (men L of t's gone for good, off the map, each as one slain at his post; how many of them its garrison's)
  static gone(t,L){let n=0;for(const m of L)if(this.lose(t,this.record(m,t)))n++;t.gar=Math.max(0,(t.gar|0)-n);GuardRun.out=GuardRun.out.filter(m=>!L.includes(m));return n}
  // (why you can't turn on him: up high, no way up to him and none of yours to shoot at him; '' you can)
  static beyond(f){if(!f.up()||!HIGH_POST.on||this.perch(f.t,f.m).foot||heroRange()>0||Object.keys(P.troops).some(k=>P.troops[k]>0&&ST[k]?.range))return '';return 'No way up to him from here, and no bow of yours to reach him'}
  // (the guards who come out beside you against a threat: a sortie of its garrison (fights.js garrisonForce), its fallen its own)
  // (they come out of a door (worldbattle.js DoorOut.gate), never made among its houses, where a man may stand walled in by them and
  //  never reach the fight (the owner, 2026-12-21: "The defenders seem to stuck and not attack enemy"): its gate nearest the fight,
  //  an open holding's hall door, e the fight)
  static sortie(t,e){const L=garList(t).slice(0,Math.max(1,Math.min(GUARD_TALK.most*2,Math.floor((t.gar|0)/2))));return{kind:'garrison',src:t,name:'the guards of '+t.name,fac:t.owner,troops:L,part:L.length,door:this.door(t,e)}}
  static door(t,e){const a=e&&fightArea(e)||e?.ref||P,r=TownWall.of(t);let best=null,bd=Infinity;
    for(const i of r?.gates||[]){const x=(i%MW+.5)*TILE,y=(Math.floor(i/MW)+.5)*TILE,d=Math.hypot(x-a.x,y-a.y);if(d<bd){bd=d;best={x,y}}}
    if(best)return best;const l=lotCentre(t);if(!l)return{x:t.x,y:t.y+TILE};const [dx,dy]=lotDoor(l);return{x:(dx+.5)*TILE,y:(dy+.5)*TILE}}
  // its gd- actions: help defend, pay the fine, attack
  static act(a){const f=G.gd;if(!f){closeDialog();return}const t=f.t,c=crimeAt(t);
    if(a==='gd-pay'&&c&&P.gold>=c.fine){P.gold-=c.fine;t.crime=null;addRep(t.name,2,true);G.gd=null;return notice('Fine paid','The guards take '+c.fine+' gold. The matter is closed.','good')}
    if(a==='gd-help'){const T=this.threat(t);if(!T||T.why)return;G.gd=null;closeDialog();
      // (a band or a beast: the guards come out beside you when you meet it, G.aid (engage.js startEncounter), dropped at any other fight)
      if(T.k==='foe')G.aid={t,ref:T.o};log(T.k==='siege'?'You ride against the besiegers of '+t.name+'.':T.k==='fight'?'You ride to the battle by '+t.name+'.':'You ride at '+T.n.toLowerCase()+' near '+t.name+'. Its guards come out to meet them with you.','good');
      return approach(T.o)}
    if(a==='gd-take'||a==='gd-free'||a==='gd-slay'){G.gd=null;closeDialog();if(a==='gd-take')this.take(f);else if(a==='gd-free')this.free(f);else if(f.m.yielded)this.slay(f);updateHUD();return}
    if(a==='gd-attack')return this.attack(f)}
  // (turned on: hostile, and fought where they stand)
  static attack(f){if(!f.yours&&this.foes(f.t)&&!this.beyond(f))return this.fight(f,true)}
  // (whether t's guards come at you now: you its foe (foeAt), out on the map and free to be met, no siege nor raid of yours on)
  static roused(t){return GUARD_TALK.on&&GUARD_TALK.chase.on&&G.mode==='world'&&!G.modal&&!G.dead&&!B&&!P.stay&&!heroKept()&&!(G.encCool>0)&&t.owner!=='player'&&foeAt(t)&&!besieged(t)&&!mySiege(t)&&!myRaid(t)&&!t.ruined()}
  /* (you the foe of watch w's holding (WallWatch or TownWatch), out near it (roused): who of its men on the ground comes at you now,
     {L: one of its men sees you, up on a wall or not: all on the ground whose posts are near enough to you, dare: they are a match
     for you (engage.js stance), else only one you come close to, and none (yield) when you make for its hall: they fight there with
     its militia (siege.js), one fight}; null: none. Looked at every GUARD_TALK.chase.look s) */
  static chase(w,d){const X=GUARD_TALK.chase,t=w.t;if(!this.roused(t))return w.foe=null;if(w.foe&&(w.look-=d)>0)return w.foe;w.look=X.look;
    const see=X.see*(hiddenAt(P.x,P.y)?X.cover:1),S=w.men.find(m=>!m.hid&&Math.hypot(m.x-P.x,m.y-P.y)<see),L=S?w.men.filter(m=>m.afoot&&Math.hypot(m.px-P.x,m.py-P.y)<X.leash):[],dare=L.length>0&&stance(rating(L.map(m=>m.type)))!=='afraid';
    if(L.length)this.shout(S,t,dare);
    return w.foe={L,dare,yield:G.chase===t||Math.hypot(P.x-t.x,P.y-t.y)<X.hall}}
  /* (the band or beast nearest man m of watch w, within GUARD_TALK.chase.face px of him: he turns to it (the garrison sallies at it:
     defence.js); null none. The land's threats near the holding looked up every look s, off the watches' grid) */
  static menace(w,m){const X=GUARD_TALK.chase,now=performance.now();if(!w.bad||now-w.badAt>X.look*1000){w.badAt=now;const t=w.t,g=LandDefence.grid;w.bad=g?g.within(t.x,t.y,GUARD_TALK.threat.foe*TILE+X.face).filter(o=>LandDefence.isThreat(o)&&o.here()):[]}
    let b=null,bd=X.face;for(const o of w.bad){const l=Math.hypot(o.x-m.x,o.y-m.y);if(l<bd){bd=l;b=o}}return b}
  // (one of its watch come at you has reached you)
  static fallOn(m){const t=m.w.t;log('The guards of '+t.name+' fall on you.','bad','war');return this.fight(GuardFigure.fig(m,t),false)}
  static said=new WeakMap();
  // (his shout as they see you: coming at you, or holding their ground)
  static shout(m,t,dare){const n=performance.now()/1000;if(n-(this.said.get(t)??-1e9)<GUARD_TALK.chase.shout)return;this.said.set(t,n);Speech.say(GuardFigure.fig(m,t),this.say(dare?'arms':'hostile',t))}
  // (what a fight keeps of man m of a watch: his post, his kind, whose he is)
  // (beaten: he ran from you before)
  static record(m,t){return{beaten:this.known(t,m),key:m.key,type:m.type,id:m.id,kind:m.kind,run:m instanceof GuardRun?m:null,est:m.post0?.est,lord:m.src?.id,hall:TownWatch.household(m)}}
  // (mine: you turned on them; else they fell on you)
  static fight(f,mine){const t=f.t,L=this.party(f),Q=this.posts(f),G0=this.men(f),men=G0.map(m=>this.record(m,t)),was=foeAt(t);Q.forEach(q=>{q.rec=men.find(m=>m.key===q.key)});G.gd=null;GuardRun.out=GuardRun.out.filter(m=>!G0.includes(m));closeDialog();frighten(t,GUARD_TALK.city.fear.base);
    if(!mine);else if(!was&&!t.owner)provokeFolk(t);else if(!was&&realmOf(t.owner).provoke('guards'))log('The '+FACS[t.owner].n+' turns hostile to you.','bad','war');
    return startEncounter({kind:'guards',mine,again:mine&&was,ref:{town:t.name,fac:t.owner,x:Q[0].x,y:Q[0].y,n:L.length,cool:0,postsAt:Q,men,alone:f.up()&&!f.m.deck},list:L,word:'guards',title:'The guards of '+t.name})}
  /* what fight e with them (slain: the kinds slain) leaves at their posts (t.gp, kept in the save), each man's own by how he fared
     (e.fates: battle/resolution.js postFates; settled by chance, the slain by their kinds, the rest fled): a slain one off the
     garrison, an estate's own off its guards (estates.js guardsFell), one of the lord's household off neither (TOWN_WATCH.hall), a man of a lord at rest there off his army (guestwatch.js), his post empty GUARD_TALK.empty days, each more slain a day
     longer; won, one who ran, his empty GUARD_TALK.fled days, or till his wounds let him stand there again (rest) ('~' before a post's key: no man fewer in the garrison for it), and he
     runs for his holding from where he was (guardrun.js; one who yielded, up on his post, goes home quietly); not
     won, he walks back to it from there (homeward; the barracks' sentry and the captain too: GuardRun home). One caught on the run
     in a fight you did not win runs on; won, he or one who ran from you before yields where he is (gave). An outpost's, none of t's garrison, has no post here. {n: slain, gar: of them of its garrison, gave: who yielded} */
  static rest(hp){return Math.max(GUARD_TALK.fled,Math.ceil((GUARD_TALK.fit-hp)/WOUNDS.heal))}
  static fell(e,slain,won){const t=townBy(e.ref.town),X=GUARD_TALK,S=(slain||[]).slice(),V=Timed.of(t,'gp'),N={n:0,gar:0,gave:0},back={},word={told:false};
    const fate=e.fates?new Map(e.fates.map(f=>[f.key,f])):null,dead=m=>{if(fate)return !!fate.get(m.key)?.slain;const i=S.indexOf(m.type);if(i>=0)S.splice(i,1);return i>=0};
    for(const m of e.ref.men){if(dead(m)){N.n++;if(this.lose(t,m))N.gar++}
      else{const f=fate?.get(m.key),p=e.ref.postsAt?.find(q=>q.key===m.key),q=f||m.run||p,up=!!p?.up;if(f&&f.hp!=null)Wounds.setPost(t,m.key,f.hp);/* (his wounds his own: world/wounds.js) */if((won||m.gave)&&!m.run?.site)V.extend('~'+m.key,this.rest(f?.hp??1));
        if(m.gave||won&&m.beaten&&!up){N.gave++;if(!m.gave&&q)(m.run||new GuardRun(t,m,q,word)).give(q)}else if(m.run&&!(won&&m.run.home))m.run.again(q);else if(won){Timed.of(t,'gf').extend(m.key,X.beaten.known);if(q&&!f?.yields)GuardRun.begin(t,m,q,word,{up})}else if(f&&!up){if(m.kind==='barracks'||m.kind==='captain'||p?.home)GuardRun.begin(t,m,f,word,{home:p.home||{x:p.x,y:p.y}});else back[m.key]=f}}}
    this.away.set(t,back);e.ref.settled=true;t.gar=Math.max(0,(t.gar|0)-N.gar);return N}
  /* (record m of t's men gone for good: off the garrison (true; its caller takes him off t.gar), an estate's own off its guards, a lord's off
     his army, one of the household off neither; his post empty a while, the next man at it with no wound nor memory of his) */
  static lose(t,m){const X=GUARD_TALK,V=Timed.of(t,'gp');Wounds.setPost(t,m.key,1);if(t.gf)delete t.gf[m.key];if(m.run?.site)return false;
    if(m.est){if(m.run?.raid)estateOf(t,m.est).runnerFell(m.run.till);else estateOf(t,m.est).guardsFell(1);V.set('~'+m.key,t.gd[m.est][t.gd[m.est].length-1]-G.day);return false}
    if(m.lord!=null){W.lords.find(l=>l.id===m.lord)?.remove(m.type);V.set('~'+m.key,X.empty);return false}
    if(m.hall){V.set('~'+m.key,X.empty);return false}
    let last=G.day+X.empty-1;for(const k in t.gp||{})if(k[0]!=='~'&&t.gp[k]>G.day)last=Math.max(last,t.gp[k]);V.set(m.key,last+1-G.day);return true}
  static away=new WeakMap();
  // (man m of t's watch made afresh after a fight he came out of: from where he stood at its end, on his way back to his post)
  static homeward(t,m){const L=this.away.get(t),q=L&&L[m.key];if(q){delete L[m.key];m.x=q.x;m.y=q.y;m.off=true}return m}
  // (whether post key of holding t's watch stands empty, its man slain, fled or not back at it yet; how many do, their men off the garrison; all: any)
  static vacant(t,key){return WatchCall.out(t,key)||!!t.gp&&(t.gp[key]>G.day||t.gp['~'+key]>G.day)||GuardRun.homing(t,key)}
  static empty(t,all){let n=0;if(t.gp)for(const k in t.gp)if((all||k[0]!=='~')&&t.gp[k]>G.day)n++;return n}
  /* (what the holding holds against you for fight e, n of them slain: conduct.js wrong, its watch's fine, and its realm's honour;
     turned on when already your foe, its hostility runs anew. They fell on you: the slain alone) */
  static price(t,e,n){const X=GUARD_TALK,A=e.again?X.again:null,s=wrong(t,{rep:(e.mine?X.rep:0)+X.slain.rep*n,honor:X.slain.honor*n+(A?A.honor:0)}),c=crimeAt(t),k=this.city(t,n);
    if(A){if(t.owner)realmOf(t.owner).hostility.extend(t.owner,A.days);else t.angry=G.day+FREE_FOE.days}
    const anger=avengeGuards(t,n);
    return (s?' '+cap1(s)+(c?'; its watch wants '+c.fine+' gold of you':'')+'.':'')+anger+k}
  /* (what the fight leaves in the holding itself, n of its guards slain (GUARD_TALK.city; the owner, 2026-12-30: "The city should have some
     consequence"): its people shut in and its fields and workshops at half for days, prosperity gone; in words) */
  static city(t,n){const X=GUARD_TALK.city,of=q=>Math.min(q.most,q.base+q.slain*n),p0=t.pros,days=of(X.fear);wrong(t,{fear:days,pros:of(X.pros)});const lost=Math.round(p0-t.pros);
    return ' Its people bar their doors: its fields and workshops at half for '+Math.ceil(days)+' day'+(days>1?'s':'')+(lost>0?', its prosperity −'+lost:'')+'.'}
  // won (engage.js ON_WIN.guards)
  static won(e,slain){const t=townBy(e.ref.town);if(!t)return '';const N=this.fell(e,slain,true),ran=e.ref.men.length-N.n-N.gave;
    return ' The guards of '+t.name+(N.n?' are cut down':' are driven off')+(N.gar?': its garrison is '+N.gar+' fewer, '+t.gar+' left':N.n?': '+N.n+' dead':'')+(ran&&N.n?', '+ran+' fled':'')+(N.gave?', '+N.gave+(N.gave>1?' yield and wait':' yields and waits')+' on your word':'')+'.'+this.price(t,e,N.n)}
  // withdrawn or beaten: those you slew stay dead, and the holding wants you all the same
  static lost(e,slain){const t=townBy(e.ref.town);if(!t)return;const N=this.fell(e,slain,false);
    log('The guards of '+t.name+' hold their ground'+(N.n?', '+N.n+' of them dead'+(N.gar?' ('+t.gar+' left in its garrison)':''):'')+'.'+this.price(t,e,N.n),'bad','war')}
}
onAct('gd-',a=>GuardTalk.act(a));
onWorld(()=>{if(typeof G!=='undefined'){G.gd=null;G.aid=null}GuardFigure.shown.clear()});
