'use strict';
/* ---------- the givers met where they stand (the owner, 2026-12-21: "Make quest giver appear on the map or at least make the quest
   actually go to the giver. The board is just the place to find job or quest but still have to go to the one who posted it";
   data/quests.js GIVER_FIG) ----------
   Each of a holding's givers (world/givers.js) stands on the map by the door of the building their trade keeps (GIVERS stand: its
   hall, its market, its tavern, its barracks, its workshop or pasture; that place not built, its hall's door), each on a tile of
   their own beside it: off the door's own tile and its guards' places, in the open where a building just south would hide them
   (the owner, 2026-12-25: "make sure quest givers are correctly draw and in the correct location in the map"; spot). A world
   object while you are near the holding (its badges' reach) and it is no foe's nor besieged.
   The notice board (ui/noticeboard.js) names who posted each paper and walks you to them (gv-go); in their talk you take their work
   (GiverTalk.rows: gvt-take) and report it (story/questtalk.js), their arrow over them while work of theirs is posted on a board you
   have read; your quests point to them (story/quest.js homeGoal; world/quests.js a letter's, a message's). One inside a ring's
   walls is walked to with any band: yours camps at the gate as you go in (world/retinue.js). Drawn only, never saved:
   where they stand is the holding's own. GIVER_FIG.on false: none on the map, the board's Accept and Report as before ---------- */
class GiverFigure extends Person{
  constructor(g,t,x,y){super();this.g=g;this.t=t;this.x=x;this.y=y;this.v=folkHash(g.key)%32}
  get mapKind(){return 'giver'}
  get ofHolding(){return this.t}
  get meetsAnyTime(){return true}
  here(){return GiverFigure.out(this.t)&&GiverFigure.of(this.t).includes(this)}
  inView(V){return this.here()&&yourSight(V).sees(this.x,this.y,1.3)}
  pick(at){if(this.inView(at.V))at.add(this,5,5)}
  meet(){GiverTalk.meet(this)}
  name(){return this.g.name}
  tip(){return '<b>'+htmlText(this.g.name)+'</b><small>The '+htmlText(this.g.n)+' of '+htmlText(this.t.name)+'</small><span class="act">Click: talk'+(GiverFigure.posts(this).length?', work posted':'')+'</span>'}
  // (their picture: the captain a man of the holding's foot, the rest in their trade's clothes: data/dialogue.js GIVER_LOOK)
  sprite(){const L=GIVER_LOOK[this.g.role]||{},r=this.g.race||'human';
    return L.art==='melee'?unitSprite(RACES[r]?.melee||'hum_foot',0,false,this.v%6,0,false,false,FACS[this.t.owner]?.col||'#bda882'):personSprite(L.look||'folk',r,this.v,0)}
  // ---- a holding's givers on the map, kept while its lots and the day are the same
  static cache=new Map();
  static of(t){const gone=GuardTalk.vacant(t,'captain'),k=(t.lots||[]).length+'|'+G.day+'|'+gone,c=this.cache.get(t);if(c&&c.k===k)return c.L;
    const K=this.keep(t),L=Givers.of(t).map(g=>{const p=this.spot(t,this.lot(t,g),K);return new GiverFigure(g,t,p.x,p.y)}).filter(f=>!this.away(t,f.g));
    this.cache.set(t,{k,L});return L}
  // (the building whose door they stand by: their trade's place or estate, else the hall)
  static lot(t,g){const k=GIVERS[g.role]?.stand;return k&&HoldSpots.lotOf(t,k)||lotCentre(t)||null}
  /* (where one stands: a free tile by the lot's door (lots.js lotDoor), within GIVER_FIG.ring of it: not in a building, the water
     or a wall, and none of what K keeps (keep). Of those, one in the open before one a building just south of it or trees would
     hide (hidden), then the nearest; taken, it is K's) */
  static spot(t,l,K){if(!l)return{x:t.x+K.used.size*TILE,y:t.y+TILE};const [dx,dy]=lotDoor(l),F=GIVER_FIG,R=F.ring,C=[];
    for(let y=dy-R;y<=dy+R;y++)for(let x=dx-R;x<=dx+R;x++){if(x<0||y<0||x>=MW||y>=MH||x>=l.x&&y>=l.y&&x<l.x+l.n&&y<l.y+l.n)continue;const j=y*MW+x,px=(x+.5)*TILE,py=(y+.5)*TILE;
      if(passable(tiles[j])&&tiles[j]!==T_FORD&&!(occAt(x,y)>0)&&!K.shut.has(j)&&!K.doors.has(j)&&!K.used.has(j)&&!K.posts.some(p=>Math.hypot(p.x-px,p.y-py)<F.clear))C.push([this.hidden(x,y)?1:0,Math.hypot(x-dx,y-dy),y,x])}
    C.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]||a[3]-b[3]);const c=C[0]||[0,0,dy,dx];K.used.add(c[2]*MW+c[3]);return{x:(c[3]+.5)*TILE,y:(c[2]+.5)*TILE}}
  /* (what a holding's givers keep off: its walls' shut tiles; each building's door tile, free for whoever goes in (a nook has no
     door), and before its lord's door the way in between his guards, GIVER_FIG.way tiles of it; where its guards stand (townwatch.js WatchPosts.stands: the pair before its hall, an estate's own), GIVER_FIG.clear px
     of them; used: the tiles its givers have taken, one each) */
  static keep(t){const c=WatchPosts.lord(t),W=[];if(c){const [x,y]=lotDoor(c);for(let k=1;k<GIVER_FIG.way;k++)W.push((y+k)*MW+x)}
    return{shut:new Set(TownWall.of(t)?.shut||[]),doors:new Set((t.lots||[]).filter(l=>l.k!=='nook').map(l=>{const [x,y]=lotDoor(l);return y*MW+x}).concat(W)),posts:WatchPosts.stands(t),used:new Set()}}
  /* (whether one standing on tile (x, y) would be hidden as the map looks, north up: trees on it, or a building within
     GIVER_FIG.hide.south tiles south of it, its roof over him (a nook only hard by, and not the low ones: GIVER_FIG.hide.low)) */
  static hidden(x,y){const H=GIVER_FIG.hide;if(tAt(x,y)===T_FOREST)return true;
    for(let k=1;k<=H.south;k++){const l=lotOf(x,y+k);if(l&&l.st!=='ruined'&&(l.k!=='nook'||k===1&&!H.low.includes(l.type)))return true}return false}
  // (out where you can meet them: near the holding (its badges' reach), it no foe's nor besieged)
  static out(t){return this.at(t)&&Math.hypot(t.x-P.x,t.y-P.y)<=HoldSpots.reach(t)}
  // (whether its givers stand out at all: the board sends you to them; else (it a foe's or besieged) its Accept and Report as before)
  static at(t){return GIVER_FIG.on&&TOWNS.includes(t)&&!t.gone&&!foeAt(t)&&!besieged(t)}
  static all(){if(!GIVER_FIG.on)return [];const out=[];for(const t of TOWNS)if(this.out(t))out.push(...this.of(t));return out}
  static find(t,key){return t&&this.at(t)?this.of(t).find(f=>f.g.key===key)||null:null}
  // (one of its givers not there now: the captain slain or driven off, as any of its guards: guardtalk.js fell)
  static away(t,g){return g.role==='captain'&&GuardTalk.vacant(t,'captain')}
  /* (where a quest's person at the holding t stands, its goal (name: as said); g none: whom q is reported to there (questtalk.js
     QuestTalk.to); null: the givers off, or no one) */
  static goal(t,g,name){const f=g&&this.find(t,g.key);return f?{x:f.x,y:f.y,name:name||Givers.label(g),giver:g.key}:null}
  static goalFor(q,t){return t&&GIVER_FIG.on?this.goal(t,QuestTalk.to(q,t)):null}
  // (the work they posted on a board you have read, still to take; none read, or read before it was posted again: none)
  static posts(f){const j=P.jobs?.[f.t.name];if(!j||Clock.daysSince(j.day)>=JOB_REFRESH)return [];return Questbook.by(f.t,f.g).concat(j.list.filter(q=>Quest.as(q).person?.key===f.g.key&&Quest.as(q).state!=='taken'))}
  // each frame: those out in your sight, by their feet, as the townsfolk are drawn (townfolk.js TownFolk.draw)
  static draw(ents,cam,V){if(!GIVER_FIG.on)return;const S=yourSight(V);
    for(const t of TOWNS){if(!this.out(t))continue;const cl=dressClimAt(t.x,t.y);
      for(const f of this.of(t)){const sx=Math.round(f.x-cam.x),sy=Math.round(f.y-cam.y);if(sx<-16||sy<-8||sx>VW+16||sy>VH+40)continue;const a=SeenFade.of(f,S.sees(f.x,f.y,1.3)&&!B?.world?.hides(f));if(a<=0)continue;
        ents.push({x:f.x,y:f.y,f:SeenFade.wrap(a,()=>dressedIn(cl,()=>{ctx.save();subT(f);drawFigOn(f.sprite(),sx,sy,1,1,f.x,f.y);ctx.restore()}))})}}}
  // (whose work you carry: giver key -> is one of theirs the tracked quest)
  static yours(){const m=new Map();for(const r of P.quests||[]){const q=Quest.as(r),g=q.person;if(g)m.set(g.key,m.get(g.key)||QuestTrack.on(q))}return m}
  /* the quest marks pick the people out too (the owner, 2026-12-23: "Can you make quest marker also highlight the character
     givers?"): a ring at the feet of each one a quest of yours points to (goals, their keys: quests.js drawQuestMarks draws that
     arrow), of each whose work you carry (a dimmer arrow over them: the goal is elsewhere) and of each with work posted on a board
     you have read (the arrow, as before); bright for the tracked quest's */
  static marks(cam,bob,goals,t=0){if(!GIVER_FIG.on||!GIVER_FIG.mark)return;const S=yourSight(),M=QUEST_MARK,H=GIVER_FIG.hi,Y=this.yours();
    for(const tn of TOWNS){if(!this.out(tn))continue;const read=!!P.jobs?.[tn.name];
      for(const f of this.of(tn)){const k=f.g.key,goal=goals.has(k),mine=Y.has(k),post=read&&!goal&&this.posts(f).length>0;
        if(!goal&&!mine&&!post||!S.sees(f.x,f.y,1.3))continue;
        const sx=Math.round(f.x-cam.x),sy=Math.round(liftY(f.x,f.y)-cam.y),[vx,vy]=wuiSeen(sx,sy,cam);if(vx<-10||vy<-10||vx>VW+10||vy>VH+10)continue;
        const col=Y.get(k)?M.on:M.col,c=wuiRing(H.rx,H.ry,col);
        layAt(sx,sy,()=>{ctx.save();ctx.globalAlpha=H.a+H.pulse*Math.sin(t*1.5);wuiPut(c,sx,sy,c.cx,c.cy);
          if(!goal){ctx.globalAlpha=post?1:H.dim;wuiDrawArrow(sx,sy-H.up+bob,'quest',post?M.col:col)}ctx.restore()})}}}
}
class GiverTalk{
  // met: their greeting; then what you bring them (story/questtalk.js), else the work they posted
  static meet(f){if(G.mode!=='world'||G.modal)return;const g=f.g,t=f.t;P.tx=null;G.chase=null;if(Math.hypot(P.x-t.x,P.y-t.y)<11)G.lastTown=t;
    const cv=new Conversation(new GiverSpeaker(g,t)),bring=QuestTalk.rows(cv.sp).length,b=this.books(t,g)[0],
      q=b?{title:Questbook.entry(b).title,text:Stories.fill(Questbook.entry(b).text,{memory:{town:t.name}})}:this.offers(t,g).find(q=>Quest.as(q).state==='available');
    if(bring)cv.say(QUEST_TALK.ask);else if(q)cv.say(this.fill(GIVER_FIG.say.offer,q));
    cv.show({close:['gvt-leave',null,'Leave']})}
  static fill(s,q){return s.replace(/\{title\}/g,htmlText(q.title)).replace(/\{text\}/g,htmlText(q.text))}
  // (the work giver g posted at t's board)
  static offers(t,g){return GIVER_FIG.on&&!foeAt(t)?jobsAt(t).filter(q=>Quest.as(q).person?.key===g.key):[]}
  // (the questbook's papers on t's board that g gives: story/questbook.js giverAt)
  static books(t,g){return GIVER_FIG.on&&!foeAt(t)?Questbook.by(t,g):[]}
  // (their talk's choices for it: Take on each, locked greyed with what it requires)
  static rows(sp){const t=sp.t;if(!t)return [];const L=jobsAt(t);
    return this.books(t,sp.o).map(id=>({act:'gvt-book',arg:id,label:'Take on: '+htmlText(Questbook.entry(id).title),note:'',primary:true})).concat(this.offers(t,sp.o).map(q=>{const Q=Quest.as(q),lock=Q.state==='locked';
      return {act:'gvt-take',arg:L.indexOf(q),label:'Take on: '+htmlText(Q.title),note:Q.reward?.gold?Q.reward.gold+' gold':'',why:lock?Q.needs().filter(n=>!n.met).map(n=>n.what).join('; '):'',primary:!lock}}))
      .concat(this.guard(sp)?{act:'gvt-attack',label:GuardTalk.attackSay(t,GuardTalk.party(this.guard(sp)).length)}:[])}
  // (the captain of the watch met where they stand, a guard to turn on as any (guardtalk.js); else null)
  static guard(sp){const t=sp.t,f=sp.o.role==='captain'&&t&&GuardTalk.foes(t)?GiverFigure.find(t,sp.o.key):null;return f&&GiverFigure.out(t)?new GuardFigure(Object.assign(GuardFigure.man(t,'captain',f.v),{x:f.x,y:f.y}),t):null}
  // (whom a board's button walks you to: o and an offer's place on it, its poster; b and a questbook's paper, who gives it; q and a quest's id, whom it is given or reported to)
  static whom(t,arg){const s=String(arg||''),n=+s.slice(1);if(s[0]==='o'){const q=jobsAt(t)[n];return q?Quest.as(q).person:null}
    if(s[0]==='b')return Questbook.giverAt(s.slice(1),t);
    const q=questBy(n);if(!q)return null;const Q=Quest.as(q);return Q.talkAt?.(t)||QuestTalk.to(Q,t)}
  // (the board's button that walks you to them (gv-go, arg as whom's); '': none out, its own button as before)
  static go(t,arg,cls,dis){const g=t&&this.whom(t,arg);if(!g||!GiverFigure.find(t,g.key))return '';
    return '<button class="btn'+(cls?' '+cls:'')+'" type="button" data-act="gv-go" data-arg="'+arg+'"'+(dis?' disabled':'')+' title="'+htmlText(Givers.label(g))+'">Go to '+htmlText(g.name)+'</button>'}
}
// from the board: out of the holding's window, walked to them (met as you reach them: world.js approach)
onAct('gv-',(a,arg)=>{if(a!=='gv-go')return;const t=G.town?.ref,g=t&&GiverTalk.whom(t,arg),f=g&&GiverFigure.find(t,g.key);if(!f)return;G.town=null;toWorld();approach(f)});
// in their talk: their work taken (or its need passed: off the board); Leave, back to the map (a talk from the board: its own Back)
onAct('gvt-',(a,arg)=>{const cv=Conversation.now,sp=cv?.sp;if(!(sp instanceof GiverSpeaker)||ov.hidden)return;if(a==='gvt-leave'){if(G.mode==='world'){Conversation.now=null;hidePanel()}return}if(a==='gvt-attack'){const f=GiverTalk.guard(sp);Conversation.now=null;hidePanel();if(f)GuardTalk.attack(f);return}
  // (a questbook's: begun, its first page as the talk closes)
  if(a==='gvt-book'){const t=sp.t;if(!t||!GiverTalk.books(t,sp.o).includes(arg))return;if(!Questbook.take(arg,Stories.ctx({town:t.name})))return;Conversation.now=null;if(G.mode==='world')hidePanel();updateHUD(true);return}
  if(a!=='gvt-take')return;const t=sp.t,q=t&&jobsAt(t)[+arg],S=GIVER_FIG.say;
  if(!q||Quest.as(q).person?.key!==sp.o.key||Quest.as(q).state!=='available')return;
  cv.say(S.you,false,heroName()||'You');if(takeTownJob(t,q))cv.say(Quest.as(q).reportsBack===false?S.sent:S.taken).say('<span class="muted">New quest: '+htmlText(q.title)+'.</span>',true);else if(!jobsAt(t).includes(q))cv.say(S.none);
  updateHUD(true);cv.reshow()});
onWorld(()=>GiverFigure.cache.clear());
