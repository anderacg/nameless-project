'use strict';
/* ---------- outposts (doc/OUTPOSTS_DESIGN.md, phase 1; the owner, 2026-11-10: "every factions will also have a static flag in
   their territory, and around that they may have tower or buildings to defense ... This tower and flag can be captured"): a
   realm's outpost on its land, at a road crossing, a pass, a ford or a natural resource (Outposts.place), a site of its own kind
   in W.sites (saved with them). Its level (1-3): its flag alone, a wooden watchtower by it, a stone tower; its guards
   (OUTPOST.guards) by it, back a day while its realm holds it. You take one by beating its guards and staying by it OUTPOST.hold
   hours: for the realm you serve (P.fac), for yourself once you hold a holding of your own, else for a realm near it you hand it
   to, or no one. Phase 1: placed, drawn, held, saved, taken by you. Phase 2: its sentries walking their beat round it; held in
   peace it grows a level, paid in timber and stone from its realm's nearest holding (OUTPOST.grow); taken, its tower is broken
   (fewer guards) and mended slowly, again on timber and stone (OUTPOST.repair) ---------- */
// (what stands there by its level, in words: the owner, 2026-11-10, "can we rename it to something more straightforward?": an outpost;
// in the code too since 2026-11-12, "refactor the name standards to outpost", and its sites' saved type since 2026-11-14: OUTPOST_TYPE)
const OUTPOST_LV=['','a flag post','a flag post and a watchtower','a flag post and a stone tower'];
class Outpost extends Site{
  get T(){return OUTPOST.T}
  get screen(){return PAGE_SCREEN}
  get scoutable(){return false}
  get empties(){return false}
  // (known once you have seen its ground, as a holding is)
  known(){return this.seen||seenAt(this.x,this.y)}
  // (its realm: a realm of the world's, yours ('player'), or none; band: the bandits, raiders, bog raiders or goblins who hold it
  // as their lair, phase 3)
  get realm(){return this.owner&&(this.owner==='player'||FACS[this.owner])?this.owner:null}
  get band(){return OUTPOST.lair.kinds.includes(this.owner)?this.owner:null}
  ownerName(){const f=this.realm,b=this.band;return f==='player'?'yours':f?'the '+FACS[f].n:b?LAIR_SAY[b].toLowerCase():''}
  col(){const f=this.realm,b=this.band;return f?FACS[f].col:b?(b==='goblins'?GOBLINS.col:BAND_FLAG[b]||BAND_FLAG.bandits):OUTPOST_ART.rag}
  banner(){const f=this.realm,b=this.band;return f?{k:'banner',col:FACS[f].col,dev:facDev(f)}:b?{k:'rag',col:this.col(),dev:'skull'}:null}
  flag(){return this.banner()||{k:'rag',col:OUTPOST_ART.rag,dev:null}}
  // (yours to keep: your realm's, or your employer's)
  get ours(){const f=this.realm;return !!f&&(f==='player'||f===P.fac)}
  // (as many guards as its level keeps: one level fewer while its tower lies broken)
  get most(){return OUTPOST.guards[Math.max(1,this.lv-(this.broken?1:0))]||0}
  // (its tower standing to fight from (phase 5): its level, 0 for a flag post alone or a tower lying broken, its top gone)
  get towerLv(){return this.lv>=2&&!this.broken?this.lv:0}
  // its guards, as its realm's soldiers
  guardList(){return SiteLife.roster(this)}
  guardDraw(){const f=this.realm,b=this.band,t=this.supplier();if(this.guards<=0)return [];if(b)return b==='goblins'?goblinList(this.guards,true):makeEnemies(this.guards,true,b);
    return f==='player'?(t?garList({...t,gar:this.guards}):[]):f?armyOf(f,this.guards):[]}
  // (beaten off or withdrawn from: those of its guards you slew stay dead: engage.js ON_WIN.outpost lost)
  held(slain){const anger=this.avenge(slain);if(anger)log(anger.trim(),'bad','war');const n=(slain||[]).filter(k=>ST[k]&&!ST[k].beast&&k!=='chief').length;this.guards=Math.max(0,this.guards-n)}
  // (of its realm's men so many slain by you: hostile the longer (realms.js); a band's: no one's)
  avenge(slain){const f=this.realm;return this.band||!f||f==='player'?'':realmOf(f).avenge((slain||[]).length)}
  whyText(){return this.why==='deposit'||this.why==='fish'?'by the '+(GOODS[this.g]?GOODS[this.g].n.toLowerCase():'')+' '+(this.why==='fish'?'waters':'deposit'):'at the '+OUTPOST_WHY[this.why]}
  // the day: its realm fallen, it is no one's; else its realm sends a guard back while it holds it in peace
  day(){const f=this.realm;if(f&&f!=='player'&&W.dead[f]){this.owner=null;this.guards=0;return}
    if(this.taking||this.choose)return;if(this.band){this.raid();return}if(!f)return;
    if(this.guards<this.most){if(f!=='player')this.guards=Math.min(this.most,this.guards+OUTPOST.regrow);
      else{const t=this.supplier();if(t&&t.gar>OUTPOST.own.keep){t.gar--;this.guards++}}}// (yours: a man a day from your nearest holding's garrison, while it keeps OUTPOST.own.keep)
    this.work()}
  /* (a band's lair, phase 3: every OUTPOST.lair.every days, while fewer than OUTPOST.lair.most of its raiders are out, a band
     rides out of it to raid the roads round it (world.js bandits; a goblins' warband), its own men left at the lair) */
  raid(){const L=OUTPOST.lair,b=this.band;if(G.day-(this.raided||0)<L.every)return;const out=bandits.filter(o=>o.lair===this.i&&!o.gone).length;if(out>=L.most)return;this.raided=G.day;
    const n=rint(...L.n)+Math.floor(G.day/15),x=this.x,y=this.y+20,ld=newChief(b,1+Math.floor(G.day/25));
    bandits.push(asParty(b==='goblins'?{x,y,n,kind:'goblins',list:goblinList(n,false),t:0,a:0,idle:false,cool:0,ld,haunt:{x:this.x,y:this.y},lair:this.i}:{x,y,n,kind:b,list:makeEnemies(n,false,b),t:0,a:0,idle:false,cool:0,ld,lair:this.i}))}
  /* (the world's captures, phase 3, once a day: a lord at war with its realm, or come for a lair or an outpost no one holds, with
     OUTPOST.capture.more times its guards or more within capture.r tiles takes it for his realm (his realm's again, if it was
     theirs); a band within reach of one held by OUTPOST.capture.weak guards or fewer, of its realm or of no one, takes it for its
     lair, its men its guards, its chieftain theirs) */
  contest(){const C=OUTPOST.capture,R=C.r*TILE,f=this.realm,b=this.band;if(this.taking||this.choose)return;
    const near=o=>Math.hypot(o.x-this.x,o.y-this.y)<R,want=l=>!l.dead&&!l.inside&&!l.fight&&l.fac!==f&&(b||!f||f!=='player'&&atWar(l.fac,f)||f==='player'&&hostileTo(l.fac))&&near(l)&&l.troops.length>=Math.max(1,this.guards)*C.more;
    const L=W.lords.find(want);if(L&&Math.random()<C.chance)return this.taken(L.fac,lordName(L));
    if(b||f==='player'||this.guards>C.weak)return;const B=bandits.find(o=>!o.gone&&OUTPOST.lair.kinds.includes(o.kind)&&near(o)&&o.troops.length>this.guards&&!o.lair&&!o.qid);// (not a quest's quarry: it stays on the map for you)
    if(B&&Math.random()<C.chance){const n=B.troops.length,ld=B.ld;bandits=bandits.filter(o=>o!==B);this.taken(B.kind,null);this.guards=Math.min(C.lairMost,n);this.ld=ld||null}}
  // (taken in the world: its new holder, its tower broken, word of it to you as the world's news go: worldlog.js worldEvent)
  taken(to,who){const was=this.realm||this.band;this.owner=to;this.choose=false;this.taking=null;this.guards=this.realm&&this.realm!=='player'?Math.max(1,this.guards>>1):0;
    if(this.lv>=2)this.broken=true;this.fix=0;this.since=G.day;this.need=null;worldEmit('outpost:taken',{outpost:this,from:was,to,by:who||to});
    const W0=n=>n&&FACS[n]?'the '+FACS[n].n:n?LAIR_SAY[n]||n:'no one',text=(who?who+' takes':cap1(W0(to))+' take')+' the '+this.name+(was?' from '+W0(was):'')+'.';
    worldEvent({text,cls:to===P.fac||was===P.fac&&!!was?(to===P.fac?'good':'bad'):'',fac:[to,was].filter(k=>FACS[k]),x:this.x,y:this.y,kind:'war'})}
  // (an hour: your banner going up; and yours and your employer's lifting the fog round them, OUTPOST.sight tiles)
  watch(){if(this.ours)revealDisk(this.x,this.y,OUTPOST.sight*TILE)}
  // (the holding of its realm that pays for its works: the nearest of its realm's)
  supplier(){const f=this.realm;if(!f)return null;const F=fiefsOf(f);return F.length?Spatial.nearest(F,this.x,this.y):null}
  // (its works this day: a broken tower mended, OUTPOST.repair days on, once its goods are paid; else, held in peace long enough,
  // the next level, once paid. need: what it waits for, for its page)
  work(){const R=OUTPOST.repair,Gw=OUTPOST.grow,t=this.supplier();this.need=null;
    if(this.broken){this.fix=(this.fix||0)+1;if(this.fix>=R.days){if(this.pay(t,R.cost)){this.broken=false;this.fix=0}else this.need=R.cost}return}
    if(this.lv>=3||G.day-(this.since||0)<Gw.days[this.lv])return;const c=Gw.cost[this.lv+1];
    if(this.pay(t,c)){this.lv++;this.since=G.day;Outposts.reserve();worldEmit('outpost:grown',{outpost:this})}else this.need=c}
  // (its goods out of a holding's stores: all or none)
  pay(t,cost){if(!t||!t.stock)return false;for(const g in cost)if((t.stock[g]||0)<cost[g])return false;for(const g in cost)t.stock[g]-=cost[g];return true}
  costText(c){return Object.entries(c).map(([g,n])=>n+' '+GOODS[g].n.toLowerCase()).join(' and ')}
  // put back after a load: its point, and its tiles kept free of building (Outposts.reserve)
  placed(){super.placed();Outposts.reserve()}
  // (its tiles: its plinth's, the tile in front, its tower's beside it)
  tiles(){const [x0,y0,x1,y1]=OUTPOST_PLACE.body,L=[];for(let j=y0;j<=y1;j++)for(let i=this.lv>=2?x0:-1;i<=x1;i++)L.push([this.tx+i,this.ty+j]);return L}
  mapDot(V){return this.known()?[this.col(),2]:null}
  tip(){const f=this.ownerName();return '<b>'+Discovery.nameOf(this)+'</b><small>'+(f?'Held by '+f:'Held by no one')+', '+OUTPOST_LV[this.lv]+(this.broken?' (broken)':'')+(this.guards?', '+roughly(this.guards)+' guards':'')+'</small><span class="act">Click: go there</span>'}
  sprite(){return outpostSprite(this)}
  // (on the map: it, and its sentries walking their beat round it in your sight (OutpostWatch), each as the map's men are drawn,
  // the battle's figure with his weapon in hand (march.js drawMarcher); not while a battle is fought on the map: its guards are in
  // it, OutpostTower)
  draw(ents,cam,V,models){
    if(!this.inView(V))return;
    if(models)models.place(this);else super.draw(ents,cam,V);
    if(this.residents){if(SiteLife.inBattle(this))return;const S=yourSight(V),o=SiteLife.force(this);for(const p of SiteLife.fighters(this)){const a=SeenFade.of(p,p.mode!=='sleep'&&S.sees(p.x,p.y,1.2));if(a>0)ents.push({x:p.x,y:p.y,f:SeenFade.wrap(a,()=>drawMarcher(p,o,cam))})}return}const w=OutpostWatch.of.get(this);if(!w||!this.realm||!FACS[this.realm]||B&&B.world||!yourSight(V).sees(this.x,this.y,1))return;
    const o=this.sentryOwner();for(const u of w.men)ents.push({x:u.x,y:u.y,f:()=>drawMarcher(u,o,cam)})}
  // (who the sentries march for, as drawMarcher reads an army: its realm's colours, where it stands)
  sentryOwner(){const f=this.realm,col=FACS[f].col;return{x:this.x,y:this.y,fac:f,faction:f,mapKind:'patrol',look:()=>({col,dir:1}),banner:()=>this.banner()}}
  // (its beat: the posts round the flag, each outpost's turned by its seed; its tower's door, where a sentry goes in to rest, or the
  // flag's foot with no tower standing)
  // (its beat's posts: an arc in front of it (the map draws its sentries over the outpost, so none may stand behind the flag or the
  // tower), r px either side and a little forward, each outpost's arc shifted by its seed)
  posts(){const X=OUTPOST.sentries,k=X.posts,sh=((this.seed||0)%7-3)*.03;
    return Array.from({length:k},(_,j)=>{const a=Math.PI*(.12+.76*(j+.5)/k+sh);return{x:this.x+Math.cos(a)*X.r,y:this.y+11+Math.sin(a)*X.r*.3}})}
  // (where its watch rests: by its tower's door; with no tower standing, below the flag's foot (i of n: a spot of one's own there))
  door(i=0,n=1){const f=this.towerLv&&this.towerBox();return f?{x:f.x+f.w/2,y:f.y+f.h+1,tower:true}:{x:this.x+(i-(n-1)/2)*9,y:this.y+13,tower:false}}
  // (its yard's gate's guards (the owner, 2026-12-27: "Make sure there's a guard defends gates", "Guard should be atleast two person
  // right?"): before the gate's posts, east then west, out of its way; none: no gate standing (OUTPOST.foot yard, gfx/outposts3d.js))
  gatePosts(){const f=this.towerLv&&this.towerBox(),Y=OUTPOST.foot.yard.gate;return f?[1,-1].map(k=>({x:f.x+f.w/2+k*(Y.half+Y.guard[0]),y:f.y+f.h/2+Y.z+Y.guard[1]})):[]}
  // (how many stand there of its n men: the second only once three are left for the rounds)
  gateMen(n){return !this.gatePosts().length||n<2?0:Math.max(1,Math.min(OUTPOST.sentries.gate,n-OUTPOST.sentries.most))}
  // (the posts of those on their rounds: all but those the gate's guards stand at)
  rounds(){const g=this.gatePosts();return this.posts().filter(p=>g.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>OUTPOST.foot.yard.gate.clear))}
  // (the corners to walk by from a to b, if the straight way crosses its plinth or tower: [] none, else those of the box in the way
  // (4 px clear of it))
  around(a,b){const F=this.footing(),inB=(f,x,y,m)=>x>f.x-m&&x<f.x+f.w+m&&y>f.y-m&&y<f.y+f.h+m,cross=(p,q,m)=>{for(let u=0;u<=1;u+=.05){const x=p.x+(q.x-p.x)*u,y=p.y+(q.y-p.y)*u;if(F.some(f=>inB(f,x,y,m)))return true}return false};
    if(!cross(a,b,0))return [];const f=F.find(f=>{for(let u=0;u<=1;u+=.05)if(inB(f,a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,0))return true;return false}),e=4;
    // (one corner, else two along a side of it; the shortest of the ways that are clear)
    const K=[[f.x-e,f.y-e],[f.x+f.w+e,f.y-e],[f.x+f.w+e,f.y+f.h+e],[f.x-e,f.y+f.h+e]].map(([x,y])=>({x,y})),len=w=>w.reduce((n,p,j)=>n+Math.hypot(p.x-(j?w[j-1]:a).x,p.y-(j?w[j-1]:a).y),0)+Math.hypot(b.x-w[w.length-1].x,b.y-w[w.length-1].y);
    const ok=w=>[a,...w,b].every((p,j,L)=>!j||!cross(L[j-1],p,0)),ways=[...K.map(c=>[c]),...K.flatMap((c,j)=>[[c,K[(j+1)%4]],[K[(j+1)%4],c]])].filter(ok);
    return ways.length?ways.reduce((m,w)=>len(w)<len(m)?w:m):[]}
  // (who they are: its realm's foot soldiers, as its nearest holding's garrison is made: realms.js garList)
  sentryType(){if(this._st&&this._st[0]===this.realm)return this._st[1];const t=this.supplier(),k=t?garList({...t,gar:1})[0]:'militia';Object.defineProperty(this,'_st',{value:[this.realm,k],configurable:true,writable:true});return k}
  // (what stands in the way, world px: its plinth, and its tower beside it (its picture's sizes: outpostSprite, its tower's model
  //  tw px a side, the pole's foot tw + gap px in, 2 px up; tw from the builders' size table, so its footing never makes its picture:
  //  an outpost's watch near you began with its tower's model, 40-55 ms in a frame; the owner, 2026-12-18: "Go with all three"); in
  //  the 3D view, which stands a stake fence either side behind its tower, a guard hut by it and, while it stands whole, a gate
  //  before it between two stretches of fence, those too. Its sizes: OUTPOST.foot)
  plinthBox(){const [x,y,w,h]=OUTPOST.foot.plinth;return{x:this.x+x,y:this.y+y,w,h}}
  towerBox(){if(this.lv<2)return null;const T=OUTPOST.foot.tower,tw=outpostCell(this),X=this.x-tw-T.gap;return{x:X+tw*(1-T.w)/2,y:this.y+T.base-tw*T.back,w:tw*T.w,h:tw*T.d}}
  yardBoxes(t=this.towerBox()){if(!t||footView()!==3)return [];const Y=OUTPOST.foot.yard,x=t.x+t.w/2,z=t.y+t.h/2,box=(o,u)=>({x:u-o.w/2,y:z+o.z-o.d/2,w:o.w,h:o.d});
    const G=Y.gate,span=(a,b)=>({x:x+a,y:z+G.z-G.d/2,w:b-a,h:G.d});// (its gate's two stretches of fence, a post at each one's end by the way in)
    return Y.fence.runs.map(([a,b])=>({x:x+a,y:z+Y.fence.z-Y.fence.d/2,w:b-a,h:Y.fence.d})).concat(this.lv>=Y.shelter.lv?[box(Y.shelter,x+Y.shelter.x)]:[],this.broken?[]:[span(-G.half-G.west,-G.half+G.post),span(G.half-G.post,G.half+G.east)])}
  footing(){const f=[this.plinthBox()],t=this.towerBox();if(t)f.push(t,...this.yardBoxes(t));return f}
  footSig(out){out.push(this,this.known()?this.lv:null,this.broken)}// (its level and state, never its picture: as its footing)
  pick(at){if(this.pickable()&&!at.outpost?.(this))this.box(at.box,at.camp)}
  box(box,camp){camp(this,this.sprite())}
  // (a realm's military post, not a place to explore (the owner, 2026-12-24: "make sure the outpost is not a site but actually a
  //  military buildings and player can attack it even 1 unit"): its window's line, and what it is)
  under(r){const f=this.realm,b=this.band;return (f==='player'?'Your military post':f?'Military post of the '+FACS[f].n:b?LAIR_SAY[b]+'\' lair':'Abandoned military post')+', '+r.name}
  // (who does a deed there: your men, or you alone)
  us(v){return (partySize()>0?'Your men ':'You ')+v}
  // (its garrison's strength against yours, as a siege's page says it: ui, world/siege.js showSiege)
  strength(){const e=rating(this.guardList()),p=partyPower(),r=e/Math.max(1,p);return '<p>Its garrison\'s power <strong>'+e+'</strong> vs yours <strong>'+p+'</strong>, threat <strong>'+(r<.6?'<span class="good">Easy</span>':r<1?'<span class="gold">Even</span>':r<1.5?'<span class="bad">Risky</span>':'<span class="bad">Deadly</span>')+'</strong></p>'}
  /* its page: whose it is, what stands there, its garrison and how strong it is; Attack the outpost, alone too (an act of war on a realm at peace with you) or, none
     left, raise your banner; while your banner goes up, how long yet; once up, with no realm of your own and no employer, the
     realms near it to hand it to, or no one */
  page(r){const s=this,f=s.ownerName(),facts=pageFacts([f?'<span style="color:'+s.col()+'">held by '+f+'</span>':'held by no one',OUTPOST_LV[s.lv],
      s.guards?insight(['a garrison',roughly(s.guards)+' soldiers',s.guards+' soldiers'],'know how many'):'no garrison',s.whyText()]);
    const t=s.supplier(),works=!s.realm?'':s.broken?'<p class="muted">Its tower lies broken'+(s.need?': its mending waits on '+s.costText(s.need)+' from '+(t?t.name:'its realm'):', mended in '+Math.max(1,OUTPOST.repair.days-(s.fix||0))+' days')+'.</p>'
      :s.lv<3?'<p class="muted">'+(s.need?'It would grow, but waits on '+s.costText(s.need)+' from '+(t?t.name:'its realm'):'Held in peace, it grows in '+Math.max(1,OUTPOST.grow.days[s.lv]-(G.day-(s.since||0)))+' days, for '+s.costText(OUTPOST.grow.cost[s.lv+1])+' from '+(t?t.name:'its realm'))+'.</p>':'';
    const body='<p>'+(s.realm?'Soldiers hold this post '+s.whyText()+' and the land round it. '+OUTPOST_LV[s.lv].replace('a flag post','A flag post')+(s.lv>1?' stand':' stands')+' here'+(s.realm==='player'?', under your colours.':', under the '+FACS[s.realm].n+'\'s colours.'):'A military post '+s.whyText()+', its banners torn to rags.')+'</p>'+facts+works;
    if(s.choose)return{title:'Your banner flies',body:body+'<p>'+s.us('hold')+' it. You have no realm of your own and serve no one: hand it to a realm near, or leave it to no one.</p>',
      acts:[...s.nearRealms().map(([k,d])=>({icon:'banner',label:'Hand it to the '+FACS[k].n,act:'site-hand',arg:k,facts:['renown +'+OUTPOST.renown,'their thanks',Math.round(d)+' tiles to their nearest holding']})),
        {icon:'truce',label:'Leave it to no one',act:'site-hand',arg:'none',facts:['renown +'+OUTPOST.renown]}]};
    if(s.taking)return{body:body+'<p class="gold">Your banner goes up: '+s.taking.h+' of '+OUTPOST.hold+' hours. Stay by it.</p>'};
    const C=OUTPOST.repair.cost,can=Object.entries(C).every(([g,n])=>goodN(g)>=n),mend=s.broken&&s.realm&&(s.ours||!hostileTo(s.realm))?[{icon:'tools',label:'Mend its tower',act:'site-mend',facts:[s.costText(C)+' from your packs'],why:can?'':'You need '+s.costText(C)}]:[];
    if(s.ours)return{body:body+'<p class="muted">It flies '+(s.realm==='player'?'your own colours':'the colours of the realm you serve')+'.</p>',acts:mend};
    const war=s.realm&&s.realm!=='player'&&!hostileTo(s.realm),fight=s.guards>0,lair=s.band?'<p class="bad">'+LAIR_SAY[s.band]+' have made it their lair: their raiders ride out of it onto the roads round it.</p>':'';
    return{body:body+lair+(fight?s.strength():''),acts:[...mend,{icon:'sword',label:fight?(s.band?'Drive them out':'Attack the outpost'):'Raise your banner',act:'site-attack',facts:[fight?roughly(s.guards)+' soldiers':'no garrison',war?'an act of war on the '+FACS[s.realm].n:'',OUTPOST.hold+' hours by it'].filter(Boolean)}]}}
  act(a,arg,done){
    if(a==='site-attack'&&!this.ours&&!this.taking&&!this.choose){const f=this.realm;this.was=f;
      if(f&&f!=='player')realmOf(f).provoke('outpost');
      if(this.guards>0){G.site=null;const b=this.band;startEncounter({kind:'outpost',ref:this,list:this.guardList(),title:b?LAIR_SAY[b]+' at the '+this.name:'Garrison of the '+this.name,word:b?'raiders':'guards',band:b||undefined,mine:true});return true}
      this.taking={h:0};done(this.us('plant')+' your banner by the '+this.name+'. Stay by it '+OUTPOST.hold+' hours.');return true}
    if(a==='site-hand'&&this.choose){done(this.give(arg==='none'?null:arg));return true}
    // (its tower mended with the timber and stone you carry: at once, the deed a mending job waits on)
    if(a==='site-mend'&&this.broken&&this.realm){const C=OUTPOST.repair.cost;if(!Object.entries(C).every(([g,n])=>goodN(g)>=n))return true;for(const g in C)goodTake(g,C[g]);
      this.broken=false;this.fix=0;this.need=null;worldEmit('outpost:mended',{outpost:this,by:'you'});done(this.us('mend')+' the tower of the '+this.name+'.');return true}
    return false}
  // its guards beaten (engage.js ON_WIN.outpost): your banner goes up while you stay by it
  // (those of its realm's who live run for its nearest holding: world/guardrun.js; a band's are a band on the map again: engage.js bandAway)
  beaten(e,slain){const b=this.band,anger=this.avenge(slain);if(!b)GuardRun.outpost(this);this.guards=0;this.taking={h:0};if(b){this.owner=null;this.ld=null;worldEmit('site:cleared',{site:this})}
    return (b?' The '+LAIR_SAY[b].toLowerCase()+' are driven out of it.'+bandAway(e,b):' Its garrison is beaten.'+anger)+' Stay by the '+this.name+' '+OUTPOST.hold+' hours to raise your banner.'}
  // an hour by it: your banner goes up; gone well off, it is broken off
  hour(){const t=this.taking;if(!t)return;const d=Math.hypot(P.x-this.x,P.y-this.y);
    if(d<=OUTPOST.r){if(++t.h>=OUTPOST.hold)this.raised()}else if(d>OUTPOST.r*3){this.taking=null;log('You leave the '+this.name+': your banner never went up.','bad')}}
  // your banner up: the realm you serve's, yours, or yours to hand on
  raised(){this.taking=null;const who=P.fac&&FACS[P.fac]?P.fac:fiefsOf('player').length?'player':null;
    if(who){log(this.give(who),'good');return}
    this.choose=true;log(this.us('hold')+' the '+this.name+'. Whose banner shall fly over it?','gold');if(G.mode==='world'&&!G.modal){G.site=this;G.siteTab=null;G.mode='site';showSite()}}
  // its new holder (none: no one's); your renown and its realm's thanks
  give(f){const was=this.realm;this.owner=f&&(f==='player'||FACS[f])?f:null;this.choose=false;this.taking=null;this.guards=this.realm&&this.realm!=='player'?1:0;
    if(this.lv>=2)this.broken=true;this.fix=0;this.since=G.day;this.need=null;// (its tower broken in the taking: mended slowly, work)
    P.renown+=OUTPOST.renown;if(this.realm&&this.realm!=='player')addHonor(this.realm,OUTPOST.thanks,true);worldEmit('outpost:taken',{outpost:this,from:was,to:this.realm,by:'you'});
    return this.realm?'The '+this.name+' flies '+(this.realm==='player'?'your colours':'the colours of the '+FACS[this.realm].n)+' now. Renown +'+OUTPOST.renown+'.':'You cut down its banners and leave the '+this.name+' to no one. Renown +'+OUTPOST.renown+'.'}
  // the realms near it you may hand it to: [realm, tiles to its nearest holding], the nearest three, not the one you took it from
  nearRealms(){const out=[];for(const k of Object.keys(FACS)){if(k==='player'||k===this.was)continue;const F=fiefsOf(k);if(!F.length)continue;
    out.push([k,Math.min(...F.map(t=>Math.hypot(t.x-this.x,t.y-this.y)))/TILE])}out.sort((a,b)=>a[1]-b[1]);
    // (the nearest three, and any realm whose job for it you have: world/quests.js OutpostQuest)
    const job=new Set((P.quests||[]).filter(q=>q.type==='outpost'&&q.site===this.i).map(q=>q.fac));return out.filter((e,i)=>i<3||job.has(e[0]))}
}
SITE_CLASS[OUTPOST_TYPE]=Outpost;

/* where they stand (doc §2; OUTPOST_PLACE): a pure reckoning of the map and its holdings (no random draw: the world's streams as
   they were), so a world always has the same outposts. Every road crossing (a road tile with three roads by it), ford, pass (a
   road with peaks on both sides) and deposit (resources.js) on a realm's land, clear of the holdings, scored by why and more on a
   border with another realm; each province (provinces.js) its best, base + one for each per of its holdings (most), one more on a
   border, gap tiles apart. Each stands on open ground beside its spot (near tiles), off the road */
const Outposts={
  all(){return (W.sites||[]).filter(s=>s instanceof Outpost)},
  /* (the land each held one claims round it (doc §4; world/territory.js landCompute), its realm's nearest holding's, its reach by
     its level (OUTPOST.land); none for a band's lair, one no one holds or one you have yet to hand over. live: this game's placed
     (a new game's, or a save's put back: reserve); off while a new world is made, its first land reckoned without them) */
  live:false,
  claims(){if(!this.live)return [];const out=[],R=OUTPOST.land.reach;for(const s of this.all()){if(s.choose||s.band)continue;const t=s.supplier(),i=t?TOWNS.indexOf(t):-1;
    if(i>=0)out.push({s,i,lim:R[Math.max(1,s.lv-(s.broken?1:0))]})}return out},
  // (what the claims hang on besides the holdings' own (their owners, territory.js landFresh): each one's holder and level)
  // (a number, territory.js landOwnId: 0 for none (not live, or none placed: as the unset key, territory.js), else never 0)
  // (the outposts among the sites, in the sites' order, listed once a list of sites (another list, or one longer or shorter, lists
  // them again): a site is never made an outpost nor an outpost another kind where it stands. WORLD_FAST.land off: every site looked at)
  posts(){const L=W.sites||[];if(!WORLD_FAST.land)return L;const C=this.postList||(this.postList={of:null,n:-1,s:[]});if(C.of!==L||C.n!==L.length){C.of=L;C.n=L.length;C.s=L.filter(s=>s.type===OUTPOST_TYPE)}return C.s},
  landKey(){if(!this.live)return 0;let h=1,n=0;for(const s of this.posts())if(s.type===OUTPOST_TYPE){n++;h=Math.imul(h^landOwnId(s.owner)*8^s.lv*2^(s.broken?1:0)^(s.choose?64:0),0x9e3779b1)+s.i|0}return n?h>>>0||1:0},
  of(i){return this.all().find(s=>s.i===i)||null},
  // (their tiles kept free of every holding's building: lots.js occReserve, lotFits)
  reserve(){this.live=true;this.hold(this.all())},
  // (their tiles held (-3: an outpost's, no lot's: Outposts.stand looks past them); a new game holds them before the sites are drawn,
  // so no cave, camp or shrine stands under one: session.js)
  hold(L){if(typeof OCC==='undefined'||!OCC)return;for(const s of L)for(const [x,y] of s.tiles())if(x>=0&&y>=0&&x<MW&&y<MH&&!OCC[y*MW+x])OCC[y*MW+x]=-3},
  spots(){const S=OUTPOST_PLACE,road=(x,y)=>{const k=tAt(x,y);return k===T_ROAD||k===T_FORD},peak=(x,y)=>tAt(x,y)===T_MOUNT,out=[];
    for(let ty=3;ty<MH-3;ty++)for(let tx=3;tx<MW-3;tx++){const k=tAt(tx,ty);let why=null;
      if(k===T_FORD)why='ford';
      else if(k===T_ROAD){const n=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>road(tx+a,ty+b)).length;
        if(n>=3)why='crossing';else if((peak(tx-1,ty)||peak(tx-2,ty))&&(peak(tx+1,ty)||peak(tx+2,ty))||(peak(tx,ty-1)||peak(tx,ty-2))&&(peak(tx,ty+1)||peak(tx,ty+2)))why='pass'}
      if(why)out.push({tx,ty,why})}
    for(const d of DEPOSITS||[])out.push({tx:d.tx,ty:d.ty,why:d.kind==='fish'?'fish':'deposit',g:d.g});
    return out},
  // (open ground by a spot to stand on: off the road, nothing built on or round it, a clear tile under the plinth and in front, its
  // ladder's ground on every side: built, climbable; the nearest such)
  stand(tx,ty){let best=null,bd=1e9;
    for(const N of [OUTPOST_PLACE.near,OUTPOST_PLACE.wide]){if(N>OUTPOST_PLACE.near&&(!best||bd<EDGE_PLACE.cost.outpost))break;// (further out only when all it may stand on near it are by a hill's edge)
    for(let j=-N;j<=N;j++)for(let i=-N;i<=N;i++){const x=tx+i,y=ty+j;if(x<2||y<2||x>=MW-2||y>=MH-2)continue;const k=tAt(x,y),f=tAt(x,y+1);
      const oc=(a,b)=>{const v=occAt(a,b);return v&&v!==-3};if(k!==T_OPEN||!passable(f)||oc(x,y)||oc(x,y+1)||oc(x-1,y)||this.onRoad(x,y)||this.ringed(x,y))continue;const B=OUTPOST_PLACE.body,d=i*i+j*j+(hash(x,y,9301)*.5)+(edgeNear((x+B[0])*TILE,(y+B[1])*TILE,(x+B[2]+1)*TILE,(y+B[3]+1)*TILE)?EDGE_PLACE.cost.outpost:0)+(brookUnder('outpost',...Outpost.point(x,y))?EDGE_PLACE.cost.outpost*2:0);if(d<bd&&!this.built(x,y)&&this.climbable(x,y)){bd=d;best=[x,y]}}}// (off a hill's edge where it can: data/world.js EDGE_PLACE)
    return best},
  // (any of its tiles, body and picture, within OUTPOST_PLACE.ring tiles of a walled holding's ring or in its moat's water (its plan,
  //  mapplan.js): a holding's walls kept clear, none standing in a moat); rings: each walled holding's {b: box, m: its moat's tiles},
  //  made once a reckoning
  ringed(tx,ty){const r=OUTPOST_PLACE.ring,B=OUTPOST_PLACE.body,F=OUTPOST_PLACE.foot,x0=tx+Math.min(B[0],F[0]),y0=ty+Math.min(B[1],F[1]),x1=tx+Math.max(B[2],F[2]),y1=ty+Math.max(B[3],F[3]);
    const R=this.rings||(this.rings=TOWNS.map(t=>RingRoads.planOf(t)).filter(p=>p&&p.box).map(p=>({b:p.box,m:p.moat?new Set(p.moat.water.concat(p.moat.fill)):null})));
    return R.some(({b,m})=>{if(x1>=b.x0-r&&x0<=b.x1+r&&y1>=b.y0-r&&y0<=b.y1+r)return true;if(m)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(m.has(y*MW+x))return true;return false})},
  // (a road under the picture it will have at its biggest: OUTPOST_PLACE.foot)
  onRoad(tx,ty){const [x0,y0,x1,y1]=OUTPOST_PLACE.foot;for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)if(tAt(tx+i,ty+j)===T_ROAD)return true;return false},
  // (anything built within OUTPOST_PLACE.clear tiles, or on its body's and its picture's tiles or a tile round them: a holding's lots,
  // its estates, its walls; a lot by its tower was missed, Karn Hold's centre, 2026-11-17)
  built(tx,ty){const S=OUTPOST_PLACE,r=S.clear,B=S.body,F=S.foot;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(occAt(tx+i,ty+j)>0)return true;
    for(let j=Math.min(B[1],F[1])-1;j<=Math.max(B[3],F[3])+1;j++)for(let i=Math.min(B[0],F[0])-1;i<=Math.max(B[2],F[2])+1;i++)if(occAt(tx+i,ty+j)>0)return true;return false},
  // (its body on ground to stand on, no water or peak under its tower (Tidewatch's, 2026-11-17), and the middle tile beside each side
  // of it ground too, nothing built there, reached from its realm's nearest holding)
  climbable(tx,ty){const [x0,y0,x1,y1]=OUTPOST_PLACE.body,mx=Math.round((x0+x1)/2),my=Math.round((y0+y1)/2),h=Spatial.nearestHolding((tx+.5)*TILE,(ty+.5)*TILE);
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)if(!passable(tAt(tx+i,ty+j)))return false;
    return [[x0-1,my],[x1+1,my],[mx,y0-1],[mx,y1+1]].every(([i,j])=>{const x=tx+i,y=ty+j;return passable(tAt(x,y))&&!(occAt(x,y)>0)&&(!h||Router.reach(h,{x:(x+.5)*TILE,y:(y+.5)*TILE}))})},
  // (the realm holding the land at a tile, and whether another realm's land lies within r tiles)
  realmAt(tx,ty){const h=landHold((tx+.5)*TILE,(ty+.5)*TILE);return h&&h.owner&&h.owner!=='player'&&FACS[h.owner]?h.owner:null},
  border(tx,ty,f){const r=OUTPOST_PLACE.border.r;for(let a=0;a<16;a++){const o=this.realmAt(Math.round(tx+Math.cos(a*Math.PI/8)*r),Math.round(ty+Math.sin(a*Math.PI/8)*r));if(o&&o!==f)return true}return false},
  // (on the land as the world made it, without the outposts' own claims (landKey: live), so it is the same reckoned again in play)
  place(){if(!OUTPOST.on)return [];const live=this.live;this.live=false;this.rings=null;try{return this.reckon()}finally{this.live=live;this.rings=null}},
  reckon(){const S=OUTPOST_PLACE,byProv=new Map();
        for(const p of this.spots()){const f=this.realmAt(p.tx,p.ty);if(!f||TOWNS.some(t=>Math.hypot(t.tx-p.tx,t.ty-p.ty)<S.town))continue;
      const at=this.stand(p.tx,p.ty);if(!at||this.realmAt(at[0],at[1])!==f)continue;const pr=Provinces.at((at[0]+.5)*TILE,(at[1]+.5)*TILE);if(!pr)continue;
      const border=this.border(p.tx,p.ty,f);p.f=f;p.at=at;p.border=border;p.score=S.score[p.why]+(border?S.border.add:0)+hash(p.tx,p.ty,7717)*.01;
      if(!byProv.has(pr))byProv.set(pr,[]);byProv.get(pr).push(p)}
    const chosen=[];
    // (each province's best in turn, a kind already taken there worth S.same less: its crossings, fords and passes as well as its deposits)
    for(const [pr,L] of byProv){const n=Math.min(S.most,S.base+Math.floor(pr.holdings.length/S.per)),took={};let k=0,extra=false;
      while(true){let best=null,bs=-1e9;for(const p of L){if(p.used||!chosen.every(q=>Math.hypot(q.at[0]-p.at[0],q.at[1]-p.at[1])>=S.gap))continue;if(k>=n&&(extra||!p.border))continue;
          const v=p.score-S.same*(took[p.why==='fish'?'deposit':p.why]||0);if(v>bs){bs=v;best=p}}
        if(!best)break;best.used=true;chosen.push(best);took[best.why==='fish'?'deposit':best.why]=(took[best.why==='fish'?'deposit':best.why]||0)+1;if(k<n)k++;else extra=true}}
    const out=[];chosen.forEach((p,k)=>{const s=this.make(p,k),h=Spatial.nearestHolding(s.x,s.y);
      if(h&&out.some(o=>o.name===s.name))s.name=h.name+' '+compass(s.x-h.x,s.y-h.y)+s.name.slice(h.name.length);out.push(s)});// (two of one name: the second by its compass from the holding)
    return out},
  make(p,k){const [tx,ty]=p.at,[x,y]=Outpost.point(tx,ty),S=OUTPOST_PLACE,lv=p.score>=S.lv[1]?3:p.score>=S.lv[0]?2:1,h=Spatial.nearestHolding(x,y),
      s=Object.assign(Object.create(Outpost.prototype),{i:OUTPOST.I0+k,type:OUTPOST_TYPE,tx,ty,x,y,seed:1+Math.floor(hash(tx,ty,4243)*99998),seen:false,cleared:false,back:0,
        owner:p.f,home0:p.f,lv,why:p.why,g:p.g||null,guards:OUTPOST.guards[lv],taking:null,choose:false});
    s.name=(h?h.name+' ':'')+(p.why==='deposit'&&GOODS[p.g]?GOODS[p.g].n.toLowerCase()+' ':'')+OUTPOST_WHY[p.why]+' outpost';return s},
  hour(){for(const s of this.all()){s.hour();s.watch()}if(typeof outpostJobsHour==='function')outpostJobsHour()},// (and the outposts' jobs that run by the hour: world/quests.js)
  // (the world's captures, once a day after the sites' own day: Outpost#contest)
  day(){for(const s of this.all())s.contest()},
  // (a held outpost of a realm's or yours within OUTPOST.safe tiles of a point: no band is raised there, world.js spawnBandit)
  guarded(x,y){const r=OUTPOST.safe*TILE;return this.all().some(s=>s.realm&&s.guards>0&&Math.hypot(s.x-x,s.y-y)<r)}
};
/* ---------- an outpost's watch (the owner, 2026-11-15: "The speed is too fast and not matching with walking speed. They should be a
   group of three sentry guarding around there"; data/outposts.js OUTPOST.sentries): its sentries walk together, a knot of men round
   their leader, from post to post round the flag at a man on foot's gait (data/world.js ON_FOOT, as everyone walking the map), a stand
   at each, then a rest by its tower's door; each man to his place in the knot, his steps by the way he has walked (march.js
   drawMarcher). Only near you, by the world's clock, its own stream (the world's Math.random untouched); drawn only, never saved ---------- */
class OutpostWatch{
  static of=new WeakMap();static C={x:0,y:0};
  // (its stops: its posts, then its door to rest at)
  static stops(s){return [...s.rounds(),s.door()]}
  // (its men on their rounds together, and those at its yard's gate (w.gate, at w.at))
  static step(d){const X=OUTPOST.sentries;
    for(const s of W.sites||[]){if(s.type!==OUTPOST_TYPE)continue;const at=s.gatePosts(),g=s.gateMen(s.guards||0),n=Math.min(X.most,(s.guards||0)-g);
      if(!n||!s.realm||!FACS[s.realm]||B?.world||s.residents?.fight||Math.hypot(s.x-P.x,s.y-P.y)>X.near){this.of.delete(s);continue}// (in a fight on the map: its men at the fight's line, sitelife.js toFight)
      let w=this.of.get(s);if(!w){const D=s.door(),R=seeded((s.seed||1)*977+13);w={k:this.stops(s).length-1,x:D.x,y:D.y,way:[],wait:R()*X.rest,h:0,look:0,moving:false,men:[],R,trail:this.file(s,D)};this.of.set(s,w)}
      const F=SiteLife.fighters(s);w.men=F.slice(0,n);w.gate=F.slice(n,n+g);w.at=at;this.lead(s,w,d);this.knot(s,w,n,d)}}
  // (its leader: standing out his stand, else on to the next stop, round its plinth (Outpost around); there, a stand (at its door,
  // the rest), facing out from the flag)
  static lead(s,w,d){const X=OUTPOST.sentries;w.moving=false;if(w.wait>0){w.wait-=d;return}const S=this.stops(s);
    if(!w.way.length){w.k=(w.k+1)%S.length;const to=S[w.k];w.way=[...s.around(w,to),to]}
    const q=w.way[0],dx=q.x-w.x,dy=q.y-w.y,dd=Math.hypot(dx,dy),st=footStep(X.gait,d);w.moving=true;if(dd>.01)w.h=Math.atan2(dy,dx);
    if(dd>st){w.x+=dx/dd*st;w.y+=dy/dd*st;return}
    w.x=q.x;w.y=q.y;w.way.shift();if(w.way.length)return;const rest=w.k===S.length-1;
    w.wait=rest?X.rest:X.stand[0]+w.R()*(X.stand[1]-X.stand[0]);w.look=rest?(s.seed||0)%2?Math.PI:0:w.x<s.x?Math.PI:0}
  // (the steps its men stand in as they come out, before their leader has walked any: a line from its door over clear ground, away
  // from the flag where that is clear)
  static file(s,D){const F=s.footing(),a0=Math.atan2(D.y-s.y,D.x-s.x),L=6*(OUTPOST.sentries.most-1);let a=a0;
    for(const k of [0,1,-1,2,-2,3,-3,4]){const b=a0+k*Math.PI/4;if(!this.barred(F,D,{x:D.x+Math.cos(b)*L,y:D.y+Math.sin(b)*L})){a=b;break}}
    const T=[];for(let r=L;r>=0;r-=2)T.push([D.x+Math.cos(a)*r,D.y+Math.sin(a)*r]);return T}
  // (p put clear of what stands there, F its footing, by the side nearest him: a man of the knot beside his leader's way walked
  // through its tower, and rested in its hut; the owner, 2026-12-27: "Make sure all units not clipping with walls etc.")
  static within(F,p){return F.find(f=>p.x>f.x&&p.x<f.x+f.w&&p.y>f.y&&p.y<f.y+f.h)}
  static barred(F,p,q){const c=this.C;for(let k=1;k<=4;k++){c.x=p.x+(q.x-p.x)*k/4;c.y=p.y+(q.y-p.y)*k/4;if(this.within(F,c))return true}return false}
  static off(F,p){for(let k=0;k<3;k++){const f=this.within(F,p);if(!f)return p;
      const l=p.x-f.x,r=f.x+f.w-p.x,u=p.y-f.y,b=f.y+f.h-p.y,m=Math.min(l,r,u,b);if(m===l)p.x=f.x;else if(m===r)p.x=f.x+f.w;else if(m===u)p.y=f.y;else p.y=f.y+f.h}
    return p}
  // (its men: each to his place in the knot (X.knot, turned the way it goes), clear of what stands there: where it stands between, all in
  // file, 6 px apart in their leader's steps (w.trail, a point each 2 px); walking up at catch × the gait, round it (off); there, standing, facing as it does)
  static knot(s,w,n,d){const X=OUTPOST.sentries,ch=Math.cos(w.h),sh=Math.sin(w.h),cap=footStep(X.gait,d)*X.catch,F=s.footing(),at={x:0,y:0},T=w.trail,e=T[T.length-1];let file=false;
    if(Math.hypot(w.x-e[0],w.y-e[1])>=2){T.push([w.x,w.y]);if(T.length>3*X.most+1)T.shift()}
    const place=i=>{const [a,c]=X.knot[i]||[-6*i,0];at.x=w.x+ch*a-sh*c;at.y=w.y+sh*a+ch*c;return at};
    for(let i=1;i<n&&!file;i++)file=this.barred(F,w.men[i]||w,place(i));
    for(let i=0;i<n;i++){const u=w.men[i];if(!u)continue;place(i);if(i&&file){const q=T[Math.max(0,T.length-1-3*i)];at.x=q[0];at.y=q[1]}
      const dx=at.x-u.x,dy=at.y-u.y,dd=Math.hypot(dx,dy),x0=u.x,y0=u.y;
      if(dd>.01){const st=Math.min(dd,cap);u.x+=dx/dd*st;u.y+=dy/dd*st;this.off(F,u);u.walk+=Math.hypot(u.x-x0,u.y-y0)}
      u.walking=dd>.3&&Math.hypot(u.x-x0,u.y-y0)>cap*.05||w.moving&&dd<=.3;u.dir=u.walking?(Math.abs(dx)>.3?(dx<0?Math.PI:0):Math.abs(ch)>.05?(ch<0?Math.PI:0):u.dir):w.look}
    w.men.length=n}
}
Systems.add({name:'outposts',order:{hour:45,day:72},hour:()=>Outposts.hour(),day:()=>Outposts.day()});
Systems.add({name:'outpost watch',order:{frame:147},frame:d=>OutpostWatch.step(d)});
onWorld(()=>{Outposts.live=false});// (a new world: no claims till this game's are placed)

/* ---------- its tower in battle (doc/OUTPOSTS_DESIGN.md §7, phase 5; the owner: "Its tower in battle: yes", archers shooting
   from it): in a fight on the world map (battle/worldbattle.js) a standing tower's footprint is raised OUTPOST.tower.rise[lv]
   levels over the ground, sheer all round but its ladder, on the side away from your army (climbed as a siege's ladder is: no
   cliff on it); its men drawn up on its top (the field's lift, terrain.js update). In a fight for the outpost, up to perch[lv] of
   its archers are posted on it, their own group holding its post (no captain moves it: commander.js, the muster: worldbattle.js),
   shooting from its height (terrain.js rangeMul: HILL.range a level); no blade between its top and the ground (terrain.js apart) ---------- */
const OutpostTower={
  // (the standing towers on a world battle's field, each with its cells [c0, r0, c1, r1], counted from the field's corner, those wholly in its grid T)
  on(area,T){const out=[];for(const s of Outposts.all()){if(!s.towerLv||!s.known())continue;const f=s.towerBox(),k=area.scale/T.cs,oc=(T.ox|0)/T.cs,or=(T.oy|0)/T.cs;if(!f)continue;
      const c0=Math.floor((f.x-area.x0)*k),r0=Math.floor((f.y-area.y0)*k),c1=Math.ceil((f.x+f.w-area.x0)*k)-1,r1=Math.ceil((f.y+f.h-area.y0)*k)-1;
      if(c0>oc&&r0>or&&c1<oc+T.C-1&&r1<or+T.R-1&&c1>=c0&&r1>=r0)out.push({s,c0,r0,c1,r1})}return out},
  // (laid on the field's cells after its buildings: open, raised, its men lifted; cliffs on its faces (wall bits 0 east, 1 south,
  // 2 west, 3 north, as terrain.js), but for its ladder's cells in the middle of the side away from you)
  // (you: the side that comes at it, yours or, holding it, theirs; was: those laid already, the window of the ground moved: kept as they are)
  lay(T,area,was=[]){const X=OUTPOST.tower,W=this.on(area,T).map(w=>was.find(o=>o.s===w.s)||w);if(!W.length)return;const C=T.C,N=C*T.R,oc=(T.ox|0)/T.cs,or=(T.oy|0)/T.cs,you=area.field(area.starts[G.enc&&G.enc.post?1:0]);T.lift=T.lift||new Uint8Array(N);T.towers=W;
    for(const w of W){if(was.includes(w))continue;const {c0,r0,c1,r1}=w,cs=T.cs,mx=(c0+c1+1)/2*cs,my=(r0+r1+1)/2*cs,dx=you.x-mx,dy=you.y-my;let g=0;
      for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)g=Math.max(g,T.lvl[(r-or)*C+c-oc]);
      w.lv=g+X.rise[w.s.towerLv];w.ladder=Math.abs(dx)>Math.abs(dy)?(dx>0?2:0):(dy>0?3:1);const z=w.z=Math.round(this.top(w.s)*area.scale/WORLD_BATTLE.sprite);
      const lm=(w.ladder&1?c0:r0)+Math.max(0,Math.floor(((w.ladder&1?c1-c0:r1-r0)+1-X.ladder)/2)),lad=(q,c,r)=>{if(q!==w.ladder)return false;const k=q&1?c:r;return k>=lm&&k<lm+X.ladder},face=(i,j,q)=>{T.wall[i]|=1<<q;if(j>=0&&j<N)T.wall[j]|=1<<(q+2&3)};
      w.l0=lm;w.l1=lm+X.ladder;
      for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const i=(r-or)*C+c-oc;T.built[i]=0;T.kind[i]=TKIND.open;T.road[i]=0;T.lvl[i]=w.lv;T.lift[i]=z;
        if(c===c1&&!lad(0,c,r))face(i,i+1,0);if(r===r1&&!lad(1,c,r))face(i,i+C,1);if(c===c0&&!lad(2,c,r))face(i,i-1,2);if(r===r0&&!lad(3,c,r))face(i,i-C,3)}}},
  // (its top, world px over its foot: a share of its model's height)
  top(s,view=footView()){return outpostCell(s)*(view===3?OUTPOST.tower.top3:OUTPOST.tower.top)[s.towerLv]},
  // (the outpost a fight is for: one you attack (its guards your foes), or one you hold (its guards beside you, world/quests.js HoldQuest))
  of(e){return e&&(e.kind==='outpost'?e.ref:e.post)||null},
  // (a fight for it: up to perch[lv] of its archers, no leader, their own group's, before the groups are made)
  man(units){const e=G.enc,s=this.of(e);if(!s||!s.towerLv)return;const ours=u=>e.post?!!u.sourceArmy&&u.sourceArmy.src===s:u.team===1;// (holding it: its guards, by their source (an ally's team may be its own while the sides are made: sides.js))
    units.filter(u=>ours(u)&&!u.leader&&!u.hero&&!u.comp&&grpOf(u.s)==='arc').slice(0,OUTPOST.tower.perch[s.towerLv]).forEach(u=>{u.grp=u.grp.split('_')[0]+'_tower'})},
  // (its archers' group on the field)
  group(b){return Object.values(b.groups||{}).find(g=>g.id.endsWith('_tower'))||null},
  // (and once placed, posted on its top: a man a cell from its middle out, the ladder's cells last, facing your army)
  post(b,area){const g=this.group(b),e=G.enc,s=this.of(e),w=b.terrain?.towers?.find(x=>x.s===s);if(!g||!w)return;const m=grpUnits(g.id),cs=b.terrain.cs;Dismount.outside(m);const you=area.field(area.starts[e.post?1:0]);
    const cells=[];for(let r=w.r0;r<=w.r1;r++)for(let c=w.c0;c<=w.c1;c++)cells.push({x:(c+.5)*cs,y:(r+.5)*cs});const ax=(w.c0+w.c1+1)/2*cs,ay=(w.r0+w.r1+1)/2*cs;
    cells.sort((a,b)=>Math.hypot(a.x-ax,a.y-ay)-Math.hypot(b.x-ax,b.y-ay));w.cells=cells;g.post=true;g.order='hold';g.ax=ax;g.ay=ay;g.face=g.currentFacing=Math.atan2(you.y-ay,you.x-ax);g.tgt=null;g.queue=[];
    m.forEach((u,i)=>{const q=cells[i%cells.length];u.x=q.x;u.y=q.y;u.sx=q.x-ax;u.sy=q.y-ay;u.dir=g.face;u.face=Math.cos(g.face)>=0?1:-1})},
  // (the foot of its ladder's middle, field px: where a climber comes up)
  foot(w,cs){const q=w.ladder,m=(w.l0+w.l1)/2*cs;return q===0?{x:(w.c1+1)*cs,y:m}:q===2?{x:w.c0*cs,y:m}:q===1?{x:m,y:(w.r1+1)*cs}:{x:m,y:w.r0*cs}},
  // (no one rides up a ladder: a rider come onto a tower's top climbs it on foot, his horse left a cell out from the ladder's foot)
  walkUp(b){const T=b.terrain;if(!T?.towers?.length)return;const cs=T.cs;for(const u of b.units){if(!u.lifted||!u.s.mounted||u.hp<=0||u.high)continue;const c=Math.floor(u.x/cs),r=Math.floor(u.y/cs),w=T.towers.find(w=>c>=w.c0&&c<=w.c1&&r>=w.r0&&r<=w.r1);
      if(w){const [dx,dy]=WALL_DIRS[w.ladder],f=this.foot(w,cs);Dismount.foot(u,{x:f.x+dx*cs,y:f.y+dy*cs})}}},
  // (each frame of a world battle: a foe up on its top, its archers fall back to the cells farthest from the ladder, once; looked at
  // every OUTPOST.tower.look s)
  step(b){this.walkUp(b);const g=this.group(b),T=b.terrain,w=T&&T.towers&&T.towers.find(x=>x.cells);if(!g||!w||w.back||b.t<(w.seen||0))return;w.seen=b.t+OUTPOST.tower.look;
    const on=u=>{const c=Math.floor(u.x/T.cs),r=Math.floor(u.y/T.cs);return c>=w.c0&&c<=w.c1&&r>=w.r0&&r<=w.r1};
    if(!b.units.some(u=>u.hp>0&&u.team!==g.team&&!u.rout&&on(u)))return;w.back=true;const f=this.foot(w,T.cs),far=w.cells.slice().sort((a,b)=>Math.hypot(b.x-f.x,b.y-f.y)-Math.hypot(a.x-f.x,a.y-f.y));
    grpUnits(g.id).forEach((u,i)=>{const q=far[i%far.length];u.sx=q.x-g.ax;u.sy=q.y-g.ay})},
  /* (its ladder drawn on the field, over the world's picture (worldbattle.js draw): two rails and their rungs from the ground to its
     top against the side it stands on; behind it (the side away to the north), only its top showing over the parapet. Field px,
     a world px each scale of them) */
  draw(area){const T=B&&B.terrain;if(!T||!T.towers)return;const A=OUTPOST_ART.ladder,k=area.scale,cs=T.cs;
    for(const w of T.towers){
      if(w.l0==null||typeof World3D!=='undefined'&&World3D.laying&&World3D.outposts?.ladders.has(w))continue;
      const f=this.foot(w,cs),top=w.z*WORLD_BATTLE.sprite,back=w.ladder===3,y1=f.y-top-(back?A.over*k:0),y0=back?f.y-top+A.over*k:(w.r1+1)*cs;// (its foot on the ground at the tower's front)
      // (a side's leans out from the wall at its foot (east, west); the front's and the back's stand straight)
      const lean=w.ladder===0?A.lean:w.ladder===2?-A.lean:0,h=Math.max(4,Math.round((y0-y1)/k)),sp=ladderSprite(h,lean,w.s.seed);
      ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(sp,Math.round(f.x-sp.ax*k),Math.round(y1),sp.width*k,sp.height*k);ctx.restore()}}
};
/* (a ladder's picture, world px, made once a height and a lean: two rails narrowing up from splayed feet, lit on the left, shaded
   on the right, a knot here and there in their grain; a rung every OUTPOST_ART.ladder.step, its top lit, its underside shaded, lashed
   with rope at every other one; by its seed one rung may be snapped, half of it left; its foot lean px out from the wall (the
   rows shear back to it as they rise); its shadow on the wall behind it. ax: the column of its top's middle) */
const LADDER_PICS=new Map();
function ladderSprite(h,lean,seed){const key=h+'|'+lean+'|'+(seed%5);let c=LADDER_PICS.get(key);if(c)return c;
  const A=OUTPOST_ART.ladder,L=Math.abs(lean),W=A.w+L+2,g=pgrid(W,h+1),Rl=A.rail,Rg=A.rung,cut=hash(seed,h,911)<A.broken?2+Math.floor(hash(seed,h,912)*Math.max(1,(h-4)/A.step)):-1;
  // (row y's rails' columns: a foot w wide narrowing to top at its top, the foot lean px from the top's middle)
  const x0=lean<0?1+L:1,top=x0+(A.w-1)/2,rails=y=>{const t=y/h,half=(A.top+(A.w-A.top)*t-1)/2,mid=top+lean*t;return[Math.round(mid-half),Math.round(mid+half)]};
  for(let y=0;y<=h;y++){const [a,b]=rails(y),foot=y>=h-1;
    pset(g,a-(foot?1:0),y,y%7===3&&hash(seed,y,913)<.5?A.knot:Rl[0]);pset(g,b+(foot?1:0),y,y%6===2&&hash(seed,y,914)<.5?A.knot:Rl[2]);
    if(y===h)continue;const n=Math.floor((h-1-y)/A.step);if((h-1-y)%A.step||y<1)continue;
    // (a rung: its top lit, the row under it its shade where it meets each rail; lashed every other one; the snapped one half)
    for(let x=a+1;x<b;x++){if(n===cut&&x>a+(b-a)/2)break;pset(g,x,y,Rg[0])}if(n!==cut){pset(g,a+1,y+1,Rg[1]);pset(g,b-1,y+1,Rg[1])}
    if(n%2===0){pset(g,a,y,A.rope);pset(g,b,y,A.rope)}}
  poutline(g);const pic=pcanvas(g),sd=lean>0?-1:1;
  c=mkc(W+1,h+1,q=>{q.drawImage(pic,0,0);q.globalCompositeOperation='destination-over';
    const s=mkc(W,h+1,z=>{z.drawImage(pic,0,0);z.globalCompositeOperation='source-in';z.fillStyle=A.shadow;z.fillRect(0,0,W,h+1)});q.drawImage(s,lean===0?1:sd,1)});
  c.ax=top;LADDER_PICS.set(key,c);return c}

/* its picture: its flag (a stepped stone plinth, an iron pole with a gilt finial, a crossbar, two banners hung from it in its
   realm's colours with its device, a rope's tassel at an end; ragged, no one's) and, level 2 and 3, a watchtower or a stone tower
   (buildmodels.js: watchtower, posttower, each a 32 cell its footing is measured from) beside it in its realm's builders' style;
   ax, ay: the pole's foot. One picture a look */
const OUTPOST_PICS=new Map();
// (its tower's model's spec, level 2 and 3: its realm's builders'; and the model's side, px, from their size table)
const outpostSpec=s=>({type:s.lv>=3?'posttower':'watchtower',culture:s.realm&&s.realm!=='player'&&FAC_CULTURE[s.realm]||'vale',seed:s.seed%7+1});
function outpostCell(s){const S=typeof PX!=='undefined'&&PX.MODEL_SIZES&&PX.MODEL_SIZES.types[outpostSpec(s).type];return S?S.cell:outpostSprite(s).width-22}
function outpostSprite(s){const f=s.realm,col=f||s.band?s.col():null,dev=f?facDev(f):s.band?'skull':null,key=(col||'-')+(dev||'')+s.lv+s.seed%3+(s.broken?'b':'');let c=OUTPOST_PICS.get(key);if(c)return c;
  const A=OUTPOST_ART,W=22,H=40,g=pgrid(W,H),p=(x,y,c)=>pset(g,x,y,c),St=A.stone,I=A.iron,G=PPAL.gold;
  // (the plinth: three steps, each lit along its top, its right side in shade, mortar between its blocks)
  for(const [x0,w,y0,h] of [[3,16,36,4],[5,12,33,3],[7,8,30,3]])for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)p(x,y,y===y0?St[0]:x>=x0+w-2?St[2]:(x+y*3)%5===0?St[2]:St[1]);
  // (the pole, two pixels, lit on its left; its finial; the crossbar and its knobs)
  for(let y=3;y<30;y++){p(10,y,I[0]);p(11,y,I[1])}p(10,1,G[0]);p(11,1,G[1]);p(10,2,G[1]);p(11,2,G[2]);p(10,0,G[0]);
  for(let x=1;x<=20;x++){p(x,5,I[0]);p(x,6,I[2])}p(1,5,G[1]);p(20,5,G[1]);p(1,6,G[2]);p(20,6,G[2]);
  // (a rope's tassel from the crossbar's left end)
  for(let y=7;y<12;y++)p(1,y,A.rope);p(1,12,G[2]);p(2,12,A.rope);
  // (its two banners, 7 x 13, hung under the crossbar: the realm's colours, its device, their feet torn ragged; no one's: short rags)
  const R=col?PX.ramp(col):null,lum=col?[1,3,5].reduce((a,i,k)=>a+parseInt(col.slice(i,i+2),16)*[.3,.59,.11][k],0)/255:0,D=lum>.6?['#4a2226','#2a1418']:['#f6eedc','#d0c4a6'],T=dev&&BANNER_DEV[dev];
  for(const x0 of [3,13]){const len=R?13:7;for(let i=0;i<7;i++){const torn=Math.floor(hash(x0+i,s.seed%3,511)*(R?3:4));for(let r=0;r<len-torn;r++){
      const cR=R?(i===0?R[0]:i===6?R[2]:r>=len-torn-2?R[2]:R[1]):A.rag;p(x0+i,7+r,cR)}}
    if(R&&T&&T.length===5){const dv=new Set();T.forEach((row,y)=>[...row].forEach((q,x)=>{if(q!=='.')dv.add((x+1)+','+(y+3))}));
      for(const k of dv){const [i,r]=k.split(',').map(Number);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!dv.has((i+a)+','+(r+b))&&i+a>0&&i+a<6)p(x0+i+a,7+r+b,R[3])}
      T.forEach((row,y)=>[...row].forEach((q,x)=>{if(q!=='.')p(x0+x+1,7+y+3,q==='x'?D[1]:D[0])}))}}
  poutline(g);const fl=pcanvas(g);
  // (its tower beside it, level 2 a watchtower, 3 a stone tower, in its realm's builders' style)
  let m=null;if(s.lv>=2&&typeof PX!=='undefined'&&PX.buildingModel)try{m=PX.buildingModel(outpostSpec(s))}catch(e){m=null}
  const tw=m?m.cell:0,CW=tw+W,CH=Math.max(H,tw),fx=tw?tw-6:0;
  // (broken: its tower's top gone, its lower part standing, rubble at its foot)
  const cut=s.broken&&m?Math.round(tw*OUTPOST_ART.broken):0;
  c=mkc(CW,CH,q=>{if(m)q.drawImage(m.img,0,cut,tw,tw-cut,0,CH-tw+cut,tw,tw-cut);
    if(cut){q.fillStyle=OUTPOST_ART.stone[2];for(let i=0;i<7;i++)q.fillRect(Math.round(tw*.2+hash(i,s.seed,77)*tw*.6),CH-3-Math.round(hash(i,s.seed,78)*3),2,1)}
    q.drawImage(fl,fx,CH-H)});c.ax=fx+11;c.ay=CH-2;
  if(m){c.gr=mkc(CW,CH,q=>q.drawImage(m.ground,0,CH-tw));c.sh=mkc(CW,CH,q=>q.drawImage(m.shadow,0,CH-tw))}
  // (in the 3D view its tower stands as its model (piece: its picture, its maker on it, where it is in this one) and its standard
  //  beside it a picture alone (rest): sites.js siteEnt; a broken tower stays its picture)
  if(m&&!cut){const tp=mkc(tw,tw,q=>q.drawImage(m.img,0,0)),spec=outpostSpec(s);tp.mk=d=>PX.buildingModel({...spec,detail:d});c.piece={cv:tp,x:0,y:CH-tw};c.rest=mkc(CW,CH,q=>q.drawImage(fl,fx,CH-H))}
  OUTPOST_PICS.set(key,c);return c}
