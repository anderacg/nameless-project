'use strict';
/* ---------- the guards met where they stand (the owner, 2026-12-21: "Make sure that guard or garrison can be interact to attack or
   help defense somethings"; data/wallwatch.js GUARD_TALK) ----------
   A man of a holding's watch (townwatch.js TownMan: at its roads, before its centre, on its rounds, at its estates; wallwatch.js
   WallMan: on its walls, towers and gates) is a world object while he is out in your sight (GuardFigure): walked up to, he talks (a
   man up on a wall or a tower calls down to you at its foot, GUARD_TALK.call). Help defend, while his holding has a threat
   (GuardTalk.threat): a siege (you ride at the besiegers: the garrison sallies beside you, engage.js startEncounter), a battle near
   it with its realm's men in it (you ride to it and take a side: fights.js), a band or a beast near it (you ride at it, and the
   guards come out beside you: a sortie of the garrison, its fallen its own, GuardTalk.sortie). Attack: the guards at his post and
   those beside it (GUARD_TALK.near, most; a man up on a wall alone, one man), his realm hostile, fought on the map where they stand
   (GuardTalk.posts; the owner, 2026-12-22: "Attacking guards or garrison should not open a separated battle map"); won, the fallen
   are off the garrison (an estate's own off its guards), their posts empty GUARD_TALK.empty days, and the holding remembers, told in
   the log and the chronicle, whether you won, withdrew or were beaten (engage.js ON_WIN.guards; the owner, 2026-12-24: "The guard or
   garrison consequences is not recorded after battle"). A free folk's guards (no realm) the same, the folk hostile
   a while and every realm thinking less of you (siege.js provokeFolk); the barracks' sentry (gfx/barracks3d.js) and the captain of the
   watch who gives work (world/giverfigure.js) as well (the owner, 2026-12-24: "These guards or garrison should be able to attacked by
   player right?"). A holding that wants you (a crime) has them ask its fine first; your own fief's
   speak as your men. The men themselves stay art (never saved): only what you do with them is the world's ---------- */
class GuardFigure extends WorldObject{
  constructor(m,t){super();this.m=m;this.t=t}
  // (where he shows: up on a wall, over his ground by its height)
  get x(){return this.m.x} get y(){return this.m.y-(this.m.z||0)}
  get mapKind(){return 'guard'}
  get fac(){return this.t.owner} get faction(){return this.t.owner}
  get meetsAnyTime(){return true}
  here(){const m=this.m,t=this.t;return !m.hid&&!m.inside&&!t.gone&&(TownWatch.men(t).includes(m)||!!WallWatch.of.get(t)?.men.includes(m)||GuardFigure.sentry(t)===m)}
  inView(V){return this.here()&&yourSight(V).sees(this.m.x,this.m.y,1.3)}
  pick(at){if(this.inView(at.V))at.add(this,5,5)}
  // (up on a wall or a tower: he calls down from it, and is fought alone)
  up(){return (this.m.z||0)>0}
  reachRadius(){return this.up()?GUARD_TALK.call:REACH}
  meet(){GuardTalk.meet(this)}
  name(){const r=(this.t.races||[])[0],N=FOLK_NAMES[r]||FOLK_NAMES.human;return N[(this.m.id>>>3)%N.length]}
  tip(){return '<b>'+htmlText(ST[this.m.type]?.n||'Guard')+'</b><small>'+GuardTalk.post(this)+'</small><span class="act">Click: talk'+(GuardTalk.threat(this.t)?', help defend':'')+'</span>'}
  // (each man's one figure, kept while he is; all those out now: the watches near you)
  static of=new WeakMap();
  static fig(m,t){let f=this.of.get(m);if(!f||f.t!==t)this.of.set(m,f=new GuardFigure(m,t));return f}
  static all(){if(!GUARD_TALK.on)return [];const out=[];for(const W0 of [TownWatch.of,WallWatch.of])for(const [t,w] of W0)for(const m of w.men)if(!m.hid&&!m.inside)out.push(this.fig(m,t));
    for(const t of this.shown.keys()){const m=this.sentry(t);if(m)out.push(this.fig(m,t))}return out}
  // (the barracks' sentry, drawn by his building: a guard like any while he is drawn (shown at (x, y), within half a second))
  static shown=new Map();
  static show(t,x,y){let m=this.shown.get(t);if(!m)this.shown.set(t,m=this.man(t,'barracks',t.seed|0));m.x=x;m.y=y;m.at=performance.now()}
  static sentry(t){const m=this.shown.get(t);return m&&performance.now()-m.at<500?m:null}
  // (a man of t's foot who is none of its watches': the barracks' sentry, the captain in his talk)
  static man(t,kind,id){return{key:kind,kind,id,type:levyOf((t.races||[])[0]),x:0,y:0,z:0,hid:false,inside:false}}
}
class GuardTalk{
  // (what he guards, in a line)
  static post(f){const m=f.m,t=f.t,k=m.post0?.est;return k?'Guard of the '+ESTATES[k].n.toLowerCase()+' of '+t.name:m.kind==='round'?'On his rounds of '+t.name:m.kind==='beat'?'Walking the road into '+t.name:
    m.kind==='barracks'?'Sentry of the barracks of '+t.name:m.kind==='captain'?'Captain of the watch of '+t.name:m.kind==='sentry'?'Sentry on the walls of '+t.name:m.kind==='archer'?'Archer in a tower of '+t.name:m.kind==='warden'?'At a tower door of '+t.name:'Of the watch of '+t.name}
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
  static meet(f){const t=f.t,own=t.owner==='player',hostile=!own&&foeAt(t),c=!own&&crimeAt(t),T=hostile?null:this.threat(t),fc=FACS[t.owner];
    G.gd=f;P.tx=null;G.chase=null;G.mode='dialog';const R=[],L=this.party(f);
    if(T)R.push({act:'gd-help',label:T.k==='siege'?'Ride against the besiegers':T.k==='fight'?'Ride to the battle':'Ride at them, the guards with you',why:T.why,primary:true});
    if(c&&!hostile)R.push({act:'gd-pay',label:'Pay '+c.fine+' gold',why:P.gold<c.fine?'Not enough gold':''});
    if(this.foes(t))R.push({act:'gd-attack',label:this.attackSay(t,L.length)});
    const line=this.say(own?'mine':hostile?'hostile':c?'crime':T?T.k:'quiet',t,T),cr=c&&!hostile?' You owe '+c.fine+' gold.':'';
    new Conversation(new PieceSpeaker({role:'guard',t,key:'guard:'+t.name,name:f.name(),sub:this.post(f),
      facts:'<p class="muted">'+(f.up()?'He calls down from the wall. ':'')+L.length+' guard'+(L.length>1?'s':'')+' at his post'+(fc?', of the <span style="color:'+fc.col+'">'+fc.n+'</span>':'')+' (power '+rating(L)+' vs your '+partyPower()+').'+cr+'</p>',replies:R}))
      .say(line).show({close:['dlg-close',null,'Leave']})}
  // (whether you may turn on t's guards (not your own, nor your realm's), and the choice's words)
  static foes(t){return t.owner!=='player'&&!(t.owner&&P.fac===t.owner)}
  static attackSay(t,n){return (n>1?'Attack the guards':'Attack him')+(foeAt(t)?'':t.owner?' (the '+FACS[t.owner].n+' turns hostile)':' (its free folk turn hostile)')}
  // (the guards at his post and beside it, his kind first; a man up on a wall alone, fought as one man (the owner, 2026-12-21: "You
  //  can attack them as well it's the same as 1 unit"))
  static party(f){return this.men(f).map(m=>m.type)}
  static men(f){const t=f.t,m0=f.m,X=GUARD_TALK;if(f.up())return [m0];
    const ms=[...TownWatch.men(t),...(WallWatch.of.get(t)?.men||[]),GuardFigure.sentry(t)].filter(m=>m&&m!==m0&&!m.hid&&!m.inside&&!(m.z>0)&&Math.hypot(m.x-m0.x,m.y-m0.y)<=X.near);
    ms.sort((a,b)=>Math.hypot(a.x-m0.x,a.y-m0.y)-Math.hypot(b.x-m0.x,b.y-m0.y));return [m0,...ms].slice(0,X.most)}
  // (where each of them starts the fight on the map (worldbattle.js WorldBattleArea place): where he stands; a man up on a wall
  //  comes down to you, down px before you at its foot)
  static posts(f){const X=GUARD_TALK;if(!f.up())return this.men(f).map(m=>({x:m.x,y:m.y,type:m.type}));
    const m=f.m,d=Math.hypot(m.x-P.x,m.y-P.y)||1,k=Math.min(X.down,d)/d;return [{x:P.x+(m.x-P.x)*k,y:P.y+(m.y-P.y)*k,type:m.type}]}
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
    if(a==='gd-attack')return this.attack(f)}
  // (turned on: hostile, and fought where they stand)
  static attack(f){const t=f.t;if(!this.foes(t))return;const L=this.party(f),Q=this.posts(f),men=this.men(f).map(m=>({key:m.key,type:m.type,est:m.post0?.est})),was=foeAt(t);G.gd=null;closeDialog();
    if(!was&&!t.owner)provokeFolk(t);else if(!was&&realmOf(t.owner).provoke(20,10))log('The '+FACS[t.owner].n+' turns hostile to you.','bad','war');
    return startEncounter({kind:'guards',mine:true,ref:{town:t.name,fac:t.owner,x:Q[0].x,y:Q[0].y,n:L.length,cool:0,postsAt:Q,men},list:L,word:'guards',title:'The guards of '+t.name})}
  /* the fallen of fight e (slain: their kinds): each off his garrison, an estate's own off its guards (estates.js guardsFell), his post
     empty GUARD_TALK.empty days (t.gp, kept in the save); {n: of them, gar: of its garrison} */
  static fell(e,slain){const t=townBy(e.ref.town),L=e.ref.men.slice(),N={n:0,gar:0},E={};
    for(const k of slain||[]){const i=L.findIndex(m=>m.type===k);if(i<0)continue;const m=L.splice(i,1)[0];N.n++;if(m.est)E[m.est]=(E[m.est]||0)+1;else{N.gar++;Timed.of(t,'gp').extend(m.key,GUARD_TALK.empty)}}
    for(const k in E)estateOf(t,k).guardsFell(E[k]);t.gar=Math.max(0,(t.gar|0)-N.gar);return N}
  // (whether post key of holding t's watch stands empty, its man slain; how many do)
  static vacant(t,key){return !!t.gp&&t.gp[key]>G.day}
  static empty(t){let n=0;if(t.gp)for(const k in t.gp)if(t.gp[k]>G.day)n++;return n}
  // (what the holding holds against you for it: conduct.js wrong, and its watch's fine)
  static price(t){const s=wrong(t,{rep:GUARD_TALK.rep}),c=crimeAt(t);return cap1(s)+(c?'; its watch wants '+c.fine+' gold of you':'')}
  // won (engage.js ON_WIN.guards)
  static won(e,slain){const t=townBy(e.ref.town);if(!t)return '';const N=this.fell(e,slain);
    return ' The guards of '+t.name+' are cut down'+(N.gar?': its garrison is '+N.gar+' fewer, '+t.gar+' left':N.n?': '+N.n+' dead':'')+'. '+this.price(t)+'.'}
  // withdrawn or beaten: those you slew stay dead, and the holding wants you all the same
  static lost(e,slain){const t=townBy(e.ref.town);if(!t)return;const N=this.fell(e,slain);
    log('The guards of '+t.name+' hold their ground'+(N.n?', '+N.n+' of them dead'+(N.gar?' ('+t.gar+' left in its garrison)':''):'')+'. '+this.price(t)+'.','bad','war')}
}
onAct('gd-',a=>GuardTalk.act(a));
onWorld(()=>{if(typeof G!=='undefined'){G.gd=null;G.aid=null}GuardFigure.shown.clear()});
