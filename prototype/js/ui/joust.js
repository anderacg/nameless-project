'use strict';
/* ---------- the joust (the owner, 2027-01-02: "Add jousting arena and add its mini game as well"; doc/TOURNAMENTS_DESIGN.md) ----------
   Ridden on the holding's own tilt yard on the map (gfx/tiltyard3d.js), its people in the stands: three courses against its best rider,
   the barrier between you, each on his own side of it and back down the other. A mini game of ui/knack.js's, so Leave it to chance, one
   thumb and the rest are as there; but what you see is the map itself, and as the lances come down a small view along yours opens
   (gfx/joust3d.js) and time slows. Spur on the hoofbeat for speed, then drag the point onto his shield (1) or his helm (2). Speed and a
   true point together unhorse him, and that wins outright; he does the same by his skill. The lances are blunt: pride is all that is hurt.
   Once a day at each holding that has a yard; a horse is lent to who has none. Given up it is lost; cut short by the world, its fee and
   its day come back. In the flat view, and where no game can be shown, it is the roll ---------- */
const JOUST={on:true,fee:15,win:{gold:60,renown:7,xp:30,rep:8},courses:3,
  // (an edge the best riders hold over you: taken off your odds by their skill)
  rival:.22,skill:[.25,.95],kinds:{human:'hum_knight',dwarf:'dw_ramlord',elf:'elf_lance',orc:'orc_warg'},
  /* px of the map a second: go what he makes of himself, top the best he can, spur what a good one gives and bad what an ill one takes,
     gain how fast he comes to it, back as he turns for the next; beat how long between hoofbeats (s), good the half of the moment to
     spur (of it), by ease; time the seconds you have to aim, however fast he goes, over the last aim of each one's ride, reach px between them as they strike */
  pace:{go:7.5,top:21,spur:4.6,bad:2.2,gain:20,back:17},beat:.5,good:[.13,.24],time:[3.1,4.3],aim:.46,reach:9.5,
  /* the point, figure px from the middle of his shield: how far out it starts, sway how far it wanders, shield and helm how near is on
     it, by ease, head where his helm is, turn what a whole drag moves it, keys what the arrows do a second */
  point:{off:[5,7.5],sway:[1.9,.8],shield:[2.5,3.6],helm:[1.15,1.8],head:[-1.2,7.4],turn:10,keys:9,most:13},
  // glance: as near the edge as this it slides off; hold: as they strike time runs at k of itself for s, open: how long after it your view stays (thrown: when it is you who fall); fall: speed and aim together that unhorse, less for a helm; his own by skill
  glance:.86,hold:{s:.5,k:.28},open:1.05,thrown:.3,fall:{shield:.93,helm:.8},his:{shield:[.42,.8],helm:[.05,.24],fall:[.02,.14]},
  // (s: to look at it before the next, a fall and up again, the camera's turn; px round the yard you see; most of the screen the view goes up)
  rest:.5,after:1.5,down:1.15,rise:.7,turn:.7,sight:.75,lift:.24};

class Joust{
  // (where holding t's joust is ridden: TiltYard3D.lists, its lot; null: nowhere, or not in this view)
  static of(t){const l=JOUST.on&&TILT_YARD.on&&footView()===3&&HoldSpots.tilt(t);return l?{...TiltYard3D.lists(l),holding:t,lot:l}:null}
  // the one ridden now; null
  static now(){const q=Knack.now;return q instanceof JoustKnack?q.yard:null}
  // who rides for holding t today: {name, she, skill 0 to 1, type, look}
  static rival(t){
    const race=t.races?.[0]||'human',type=JOUST.kinds[race]||JOUST.kinds.human,h=folkHash(t.name+'|joust|'+Math.floor(G.day/7)),
      N=(FOLK_NAMES[race]||FOLK_NAMES.human).filter(n=>race!=='dwarf'||!FOLK_WOMEN.includes(n)),// (a dwarf rider wears his beard)
      best=KnackGrow.name().best,name=N[h%N.length]+' '+SWORD_BYNAMES[(h>>>7)%SWORD_BYNAMES.length],[a,b]=JOUST.skill;
    return{name,she:FOLK_WOMEN.includes(name.split(' ')[0]),skill:a+(b-a)*(best+(1-best)*((h>>>13)%101)/100),type,v:(h>>>20)%4}
  }
  static odds(t){return Math.max(.08,KnackPlay.odds('joust')-JOUST.rival*(this.rival(t).skill-.5)*2)}
  // (what a win pays: more with your name in the lists, and by your tree's kPurse)
  static win(){const W=JOUST.win,k=KnackGrow.name().purse;return{...W,gold:Math.round(W.gold*k*(1+tm('kPurse'))/5)*5,renown:Math.round(W.renown*k)}}
  static why(t){return t.today().joust?'You have ridden today':P.gold<JOUST.fee?'Not enough gold':!Knack.can()&&footView()===3?'The yard is not ready yet':''}
  // (what each rides in: a lance and a shield; yours on your own mount, or one lent)
  static look(L){return{...L,weapon:'lance',off:null,offShield:null,shield:L.shield||'steel',mount:L.mount||'horse'}}
  static mine(){const L=KnackPlay.hero();return BEASTS3D[mountKind(L)]?.wing?this.look({...L,mount:'horse',mountModel:null,barded:false}):this.look(L)}
  // ---- begun: the fee paid, the day's ride taken
  static begin(t){
    if(this.why(t))return;
    const r=this.rival(t),yard=this.of(t),back=()=>{P.gold+=JOUST.fee;t.today().joust=0;updateHUD(true)};
    P.gold-=JOUST.fee;t.today().joust=1;updateHUD(true);
    return Knack.ask(yard?'joust':'',{...KnackPlay.o('joust','The joust',{}),p:this.odds(t),yard,rival:r,look:{},note:'Against '+r.name+'.',
      back(){back()},holds:()=>G.mode==='world'&&!B&&!G.modal,drop(){back();toast('The joust is broken off. Your fee is given back.')}},won=>this.end(t,r,won,back))
  }
  static end(t,r,won,back){
    if(won==null){back();return log('You and '+r.name+' end level. Your fee is given back.')}
    if(!won)return log(r.name+' wins the joust at '+t.name+'. Your fee stays with the lists.','bad');
    const W=this.win(),was=KnackGrow.name();P.joustWins=(P.joustWins||0)+1;const name=KnackGrow.name();P.gold+=W.gold;P.renown+=W.renown;gainXp(W.xp,'tourney');addRep(t.name,W.rep);updateHUD(true);
    log('You win the joust at '+t.name+': '+W.gold+' gold, and '+(name!==was?'you are '+name.n.charAt(0).toLowerCase()+name.n.slice(1)+' now.':'your name on every tongue.'),'good')
  }
}
Object.assign(ENC_STAT,{'chk:joust':{base:.38,parts:[['ride',.05],['twoh',.02],['athl',.02]],cap:.85}});

/* one of the two on the yard: which way he rides this course (s: 1 along the tilt, -1 back), how far on his way he is (p, px: down
   his lane, then round the tilt's end into the other) and how he sits; drawn by gfx/joust3d.js */
class JoustRider{
  constructor(yard,look,s,own){Object.assign(this,{yard,look,s,own,p:0,v:0,low:0,struck:null,broke:false,fell:null,id:own?1:2})}
  // (the tilt's end he turns round: px from its middle)
  static end(y){return y.run-y.lane-2}
  get far(){return 2*JoustRider.end(this.yard)}
  get round(){return this.far+Math.PI*this.yard.lane}
  // where he is, px of the map, and the way he faces
  place(){
    const y=this.yard,T=this.far/2,w=y.lane,q=Math.max(0,this.p-this.far)/w,u=(q?T+w*Math.sin(q):this.p-T)*this.s,v=(q?w*Math.cos(q):w)*this.s,c=Math.cos(y.dir),d=Math.sin(y.dir);
    return{x:y.x+u*c-v*d,y:y.y+u*d+v*c,dir:y.dir-q+(this.s<0?Math.PI:0)}
  }
  // (the next course: from where he stands now, the other way)
  turned(){this.s=-this.s;this.p=this.v=this.low=0;this.struck=null;this.broke=false}
}

class JoustKnack extends Knack{
  static key='joust';
  constructor(o){
    super(o);this.k=JOUST;this.yard=o.yard;this.foe=o.rival;this.me=new JoustRider(o.yard,Joust.mine(),1,true);
    this.him=new JoustRider(o.yard,Joust.look(lookOf(o.rival.type,1,false,o.rival.v)),-1,false);
    this.stage='ready';this.n=1;this.mine=this.his=0;this.beat=0;this.spent=false;this.at=null;this.point={x:0,y:0};this.u=0;this.wait=0;this.view=0;this.yaw0=World3D.V?.yaw||0
  }
  title(){return 'The joust'}
  how(){return 'Spur on the hoofbeat, then drag your lance onto the shield (1) or the helm (2).'}
  button(){return this.stage==='ready'?this.n>1?'Ride again':'Ride':this.stage==='ride'?'Spur':null}
  left(){return '<div class="kn-score"><b>You '+this.mine+'</b><span>Course '+this.n+' of '+this.k.courses+'</span><b>'+this.foe.name+' '+this.his+'</b></div>'}
  meters(){
    const g=this.beatWide(),f=(this.me.v-this.k.pace.go)/(this.k.pace.top-this.k.pace.go);
    return this.stage==='ride'||this.stage==='aim'?[...(this.stage==='ride'?[{k:'beat',n:'Hoofbeat',v:this.beat,zone:[.5-g,.5+g]}]:[]),{k:'pace',n:'Speed',v:f}]:[]
  }
  // (where on his ride he lowers his lance, and where they strike)
  get meet(){return(this.me.far-this.k.reach)/2}
  get lower(){return this.meet-this.me.far/2*this.k.aim}
  get force(){return Math.max(0,Math.min(1,(this.me.v-this.k.pace.go)/(this.k.pace.top-this.k.pace.go)))}
  press(){
    const K=this.k;
    if(this.stage==='ready'){if(this.wait>0)return;this.stage='ride';this.beat=.1;this.spent=true;this.want=K.pace.go;this.word='';this.cheer(.5,true);sfx('whinny');return}
    if(this.stage!=='ride'||this.spent)return;this.spent=true;
    const good=Math.abs(this.beat-.5)<=this.beatWide();this.want=Math.max(K.pace.go-2,Math.min(K.pace.top,this.want+(good?K.pace.spur:-K.pace.bad)));
    this.word=good?'He stretches out.':'Out of time: he breaks his stride.';sfx(good?'gallop':'refused')
  }
  // (the point moved: d across, e down, of a whole drag's 2)
  drag(d,e=0){if(this.stage!=='aim')return;const A=this.k.point,p=this.point,m=A.most;p.x=Math.max(-m,Math.min(m,p.x+d*A.turn));p.y=Math.max(-m,Math.min(m,p.y-e*A.turn))}
  turnRate=.9;
  // where the point is now: where you hold it and how it wanders with his stride
  // (the moment to spur, with your tree's)
  beatWide(){return Math.min(.42,this.by(this.k.good)*(1+this.gift('kSpur')))}
  get tip(){const s=this.by(this.k.point.sway)*(1-Math.min(.6,this.gift('kLance'))),t=this.u;return{x:this.point.x+s*(Math.sin(t*2.3+this.n)+.4*Math.sin(t*5.1)),y:this.point.y+s*(.8*Math.sin(t*3.1+2*this.n)+.5*Math.sin(t*6.7))}}
  step(dt){
    const K=this.k,A=this.me,F=this.him;if(this.wait>0)this.wait-=dt;
    if(this.stage==='ready')return;
    if(this.stage==='ride'||this.stage==='aim'){
      const aim=this.stage==='aim',d=aim?dt*(this.meet-this.lower)/(A.v*this.by(K.time)):dt;A.v+=Math.max(-K.pace.gain*d,Math.min(K.pace.gain*d,this.want-A.v));A.p+=A.v*d;F.v=A.v;F.p=A.p;
      if(!aim){this.beat+=dt/K.beat;if(this.beat>=1){this.beat-=1;this.spent=false}if(A.p>=this.lower)this.lowers()}
      else{this.u+=dt;if(A.p>=this.meet)this.strike()}
      A.low=F.low=Math.max(0,Math.min(1,(A.p-this.lower*.55)/(this.lower*.45)));return
    }
    this.away(dt);
    if(this.out){if(this.t-this.out.at>=K.after)this.finish(this.out.won,this.out.say);return}
    if(A.p>=A.round&&F.p>=F.round){A.turned();F.turned();this.n++;this.stage='ready';this.wait=K.rest;this.paint(true)}
  }
  // (past each other, pulled up, round the end and ready, and still so when it is over; one thrown stays where he fell, his mount runs on)
  away(dt){
    const K=this.k;this.past+=dt;if(this.past<K.hold.s)dt*=K.hold.k;
    for(const r of[this.me,this.him]){r.v+=Math.max(-K.pace.gain*dt*.6,Math.min(K.pace.gain*dt*.6,K.pace.back-r.v));r.p=Math.min(r.round,r.p+r.v*dt);r.low=Math.max(0,r.low-dt*1.6);if(r.p>=r.round)r.v=0;if(r.struck)r.struck.t+=dt;if(r.fell)r.fell.t+=dt}
  }
  lowers(){
    this.stage='aim';this.u=0;const a=Knack.rand()*6.28,r=Knack.between(this.k.point.off);this.point={x:r*Math.cos(a),y:r*Math.sin(a)*.8};this.word='Bring the point onto your mark.';this.paint(true)
  }
  // both lances at once: what each does, seen, heard and told in the same moment
  strike(){
    const K=this.k,a=this.mark(this.tip),b=this.hisMark();this.stage='pass';this.past=0;this.hit=this.tip;
    this.land(this.him,this.me,a);this.land(this.me,this.him,b);this.mine+=a.points;this.his+=b.points;
    sfx(a.broke||b.broke?'lance':'block');if(a.fall||b.fall)sfx('gear');this.cheer(a.fall||b.fall?1.3:a.broke||b.broke?.9:.4,a.fall||b.fall);
    const who=this.foe.she?'her':'him',mine=a.fall?'You lift '+who+' clean out of the saddle!':a.on?a.broke?'Your lance breaks on '+(this.foe.she?'her ':'his ')+a.on+': '+a.points+'.':'Your point slides off.':'You miss.',
      his=b.fall?this.foe.name+' throws you from the saddle!':b.broke?'You take one on the '+b.on+': '+b.points+'.':b.on?'The lance slides off your shield.':this.foe.name.split(' ')[0]+' misses.';
    this.word=b.fall&&!a.fall?his:a.fall&&!b.fall?mine:mine+' '+his;
    const over=a.fall||b.fall||this.n>=K.courses;
    if(over){const won=a.fall!==b.fall?a.fall:this.mine===this.his?null:this.mine>this.his;
      this.out={at:this.t,won,say:a.fall&&b.fall?'Both of you in the sand. '+(won==null?'Level.':won?'The points are yours.':'The points are '+(this.foe.she?'hers.':'his.')):a.fall?'Unhorsed! The day is yours.':b.fall?'You are unhorsed.':this.mine+' to '+this.his+': '+(won==null?'level.':won?'you win.':this.foe.name+' wins.')}}
    this.paint(true)
  }
  // (what a point at p does: on his shield or his helm, how true, whether it breaks, whether he falls)
  mark(p){
    const A=this.k.point,wide=1+this.gift('kTilt'),at=(x,y,r)=>1-Math.hypot(p.x-x,p.y-y)/r,h=at(...A.head,this.by(A.helm)*wide),s=at(0,0,this.by(A.shield)*wide),on=h>0?'helm':s>0?'shield':null,c=Math.max(h,s);
    if(!on)return{on,points:0,fall:false};const broke=c>1-this.k.glance,w=.5*this.force+.5*(.45+.55*c);
    return{on,c,broke,points:broke?on==='helm'?2:1:0,fall:broke&&w>=this.k.fall[on],w}
  }
  // (his: by his skill, a little less sure the better you ride)
  hisMark(){
    const H=this.k.his,s=this.foe.skill,by=([a,b])=>(a+(b-a)*s)*(1.15-.3*this.e),r=Knack.rand(),helm=by(H.helm),on=r<helm?'helm':r<helm+by(H.shield)?'shield':r<helm+by(H.shield)+.12?'edge':null,broke=on==='helm'||on==='shield';
    return{on,broke,points:on==='helm'?2:broke?1:0,fall:broke&&Knack.rand()<by(H.fall)*(on==='helm'?2:1)}
  }
  land(r,by,m){if(m.on)r.struck={t:0,m:m.fall?1.5:m.broke?1:.5};if(m.broke)by.broke=true;if(m.fall)r.fell={t:0,...r.place()};if(m.on)JoustRiders3D.now?.burst(r,m)}
  cheer(p,all){const y=this.yard,c=World3D.crowd?.cheers;c?.cheer(y.x*WORLD_BATTLE.scale,p,performance.now()/1000,!!all,p>1?'roar':'cheer',y.y*WORLD_BATTLE.scale)}
  // ---- drawn: the map's own frame, its camera on the yard, then the view along your lance over it
  get map(){return true}
  open(){super.open();const b=document.createElement('div');b.className='kn-lance';b.innerHTML='<i>1</i><i>2</i>';this.el.querySelector('.kn-stage').appendChild(b)}
  static cam(){const q=Knack.now;return q instanceof JoustKnack?q.look():null}
  look(){const V=World3D.V,y=this.yard,el=this.el,s=document.getElementById('screen')?.getBoundingClientRect(),r=el?.querySelector('.kn-stage').getBoundingClientRect(),f=s&&r&&s.height?Math.max(-this.k.lift,Math.min(this.k.lift,.5-((r.top+r.bottom)/2-s.top)/s.height)):0,g=s&&r&&s.width?.5-((r.left+r.right)/2-s.left)/s.width:0,o=this.off||(this.off=[g,f]),d=World3D.groundDelta(o[0]*VW,o[1]*VH);this.to=[g,f];return{x:y.x+d.x,y:y.y+d.y}}
  // (the tilt runs across the screen, the stand behind it; turned to it, and back as it was)
  swing(dt){const V=World3D.V;if(!V)return;const o=this.off,u=1-Math.exp(-dt*5);if(o&&this.to)for(const i of[0,1])o[i]+=(this.to[i]-o[i])*u;const to=-this.yard.dir,d=yawIn(to-V.yaw);V.yaw=yawIn(V.yaw+d*(reducedMotion()?1:1-Math.exp(-dt*4/this.k.turn)))}
  run(dt){super.run(dt);if(this.over&&this.stage==='pass')this.away(dt);this.swing(dt);this.view=Math.max(0,Math.min(1,this.view+(this.stage==='aim'||this.stage==='pass'&&this.past<(this.me.fell?this.k.thrown:this.k.open)?dt*7:-dt*5)));this.el?.classList.toggle('aiming',this.stage==='aim')}
  shut(){const V=World3D.V;if(V)V.yaw=this.yaw0;JoustRiders3D.now?.clear();super.shut()}
}
Knack.kinds.joust=JoustKnack;
