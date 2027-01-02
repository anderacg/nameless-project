'use strict';
/* ---------- the mini games' own sums (ui/knack.js; their numbers KNACK, their scenes gfx/knack3d.js). Each is one class: what is so now, and
   step(dt) what the next moment makes of it. None draws, none knows who asked. ---------- */
// a lock: turn the pick about (drag) to where the lock gives, then hold to turn it; held where it does not give, the pick bends and breaks
class LockKnack extends Knack{
  static key='lock';
  constructor(o){super(o);const K=this.k;this.aim=Knack.rand()<.5?-.6:.6;this.spot=(Knack.rand()*2-1)*K.spot;this.good=this.by(K.good)*(1+this.gift('kLock'));this.give=this.by(K.give)*(1+this.gift('kGive'));this.picks=this.most=Math.round(this.by(K.picks))+this.gift('kPick');this.turn=this.strain=this.snap=0}
  title(){return 'Pick the lock'}
  how(){return 'Drag to feel for the right place, then hold Turn. If it shakes, let go: the pick bends.'}
  button(){return 'Turn'}
  // how far it will turn with the pick where it is (1: all the way)
  reach(aim=this.aim){const d=Math.abs(aim-this.spot);return d<=this.good?1:Math.max(.04,(1-(d-this.good)/this.k.fall)**this.k.steep*.88||0)}
  drag(d){if(this.held&&this.turn>.03)return;this.aim=Math.max(-1,Math.min(1,this.aim+d))}
  press(){sfx('click')}
  step(dt){const K=this.k;this.snap=Math.max(0,this.snap-dt);this.stuck=false;
    if(!this.held||this.snap){this.turn=Math.max(0,this.turn-K.back*dt);this.strain=Math.max(0,this.strain-K.ebb*dt);return}
    const far=this.reach();this.turn=Math.min(far,this.turn+K.turn*dt);if(this.turn>=1)return this.finish(true,'The lock turns.');
    if(this.turn<far)return;this.stuck=true;this.strain+=dt/this.give;
    if(this.strain>=1){this.picks--;this.strain=0;this.snap=.5;this.held=false;sfx('refused');this.word=this.picks?'The pick snaps. '+this.picks+' left.':'';if(!this.picks)this.finish(false,'Your last pick snaps in the lock.')}}
  left(){return '<div class="kn-count" aria-label="'+this.picks+' picks left">'+Array.from({length:this.most},(_,i)=>'<b class="'+(i<this.picks?'':'gone')+'"></b>').join('')+'<span>Picks</span></div>'}
  meters(){return [{k:'strain',n:'Strain',v:this.strain,bad:true}]}
}

// a bar sawn through: hold to file it, let go when the guard turns his head your way
class BarsKnack extends Knack{
  static key='bars';
  constructor(o){super(o);const K=this.k;this.saw=this.by(K.saw);this.nerve=this.by(K.nerve)*(1+this.gift('kHush'));this.tell=this.by(K.tell);this.cut=this.sus=0;this.is='away';this.left_=Knack.between(K.away)+.6}
  title(){return 'File through the bar'}
  how(){return 'Hold to file. Let go when the guard turns to look.'}
  button(){return 'File'}
  press(){sfx('swipe')}
  step(dt){const K=this.k;this.left_-=dt;
    if(this.left_<=0){const n=this.is==='away'?'tell':this.is==='tell'?'look':'away';this.is=n;this.left_=n==='tell'?this.tell:Knack.between(K[n])}
    // (his head: 0 away, 1 on you)
    this.head=this.is==='away'?Math.max(0,(this.head||0)-dt*3):this.is==='tell'?.55*(1-this.left_/this.tell):Math.min(1,(this.head||0)+dt*6);
    this.word=this.is==='look'?'He is looking!':this.is==='tell'?'He stirs…':'';
    if(this.held){this.cut+=dt/this.saw;if((this.rasp=(this.rasp||0)-dt)<=0){this.rasp=.3;sfx('click',{vol:.5})}}
    this.sus=this.held&&this.is==='look'?this.sus+dt/this.nerve:Math.max(0,this.sus-K.calm*dt);
    if(this.sus>=1)this.finish(false,'The guard hears the file and shouts.');else if(this.cut>=1)this.finish(true,'The bar comes away in your hand.')}
  meters(){return [{k:'cut',n:'The bar',v:this.cut},{k:'sus',n:'His suspicion',v:this.sus,bad:true}]}
}

// the keys at his belt: he walks past your bars; hook them as they swing by
class KeysKnack extends Knack{
  static key='keys';idle=true;
  constructor(o){super(o);this.good=this.by(this.k.good);this.tries=this.most=this.k.tries+this.gift('kTry');this.dir=1;this.pass();this.rest=.4}
  title(){return 'Lift his keys'}
  how(){return 'Tap as the keys swing past your hook.'}
  button(){return 'Hook'}
  pass(){this.dir=-this.dir;this.took=Knack.between(this.k.pass);this.u=0;this.rest=Knack.between(this.k.rest);this.out=null}
  // (where the keys are, -1 to 1 across, 0 before your hook; how long until they are there, s)
  get x(){return this.dir*(this.u*2-1)}
  get off(){return (this.u-.5)*this.took}
  press(){if(this.out!=null||this.got)return;this.out=0;this.hit=null;sfx('swipe')}
  step(dt){if(this.got!=null){this.got+=dt;if(this.got>.5)this.finish(true,'You have his keys, and he walks on.');return}
    if(this.out!=null){const was=this.out;this.out+=dt;
      if(was<this.k.out&&this.out>=this.k.out){if(this.rest<=0&&Math.abs(this.off)<=this.good){this.got=0;sfx('coin');return}
        this.tries--;this.word=this.tries?(this.rest>0?'He is not there yet. ':this.off<0?'Too soon. ':'Too late. ')+(this.tries>1?this.tries+' tries left.':'One try left: he looks about.'):'';sfx('refused');if(!this.tries)return this.finish(false,'The hook clatters on the bars. He turns round.')}
      if(this.out>.45)this.out=null}
    if(this.rest>0){this.rest-=dt;return}
    this.u+=dt/this.took;if(this.u>=1)this.pass()}
  left(){return '<div class="kn-count" aria-label="'+this.tries+' tries left">'+Array.from({length:this.most},(_,i)=>'<b class="'+(i<this.tries?'':'gone')+'"></b>').join('')+'<span>Tries</span></div>'}
}

// a trap's spring let down slowly: hold to tighten, let go to ease, and keep its needle in the safe part as that wanders
class TrapKnack extends Knack{
  static key='trap';
  constructor(o){super(o);this.good=this.by(this.k.good)*(1+this.gift('kTrap'));this.nerve=this.by(this.k.strain);this.n=.3;this.v=0;this.mid=.45;this.a=Knack.rand()*6;this.safe=this.strain=this.in=0}
  title(){return 'Disarm the trap'}
  how(){return 'Hold to tighten the spring, let go to ease it. Keep the needle in the green.'}
  button(){return 'Tighten'}
  step(dt){const K=this.k;this.v+=((this.held?K.up:-K.down)-K.drag*this.v)*dt;this.n+=this.v*dt;if(this.n<0||this.n>1){this.n=Math.max(0,Math.min(1,this.n));this.v*=-.2}
    this.mid=.5+K.drift*(.6*Math.sin(this.a+this.t*.8)+.4*Math.sin(this.a*2+this.t*1.7));this.in=Math.abs(this.n-this.mid)<=this.good;
    if(this.in){this.safe+=dt/K.hold;this.strain=Math.max(0,this.strain-K.ebb*dt)}else if(this.t>K.grace)this.strain+=dt/this.nerve;
    if(this.strain>=1)this.finish(false,'The spring jumps: the trap goes off.');else if(this.safe>=1)this.finish(true,'The spring lies slack. The trap is dead.')}
  meters(){return [{k:'safe',n:'Spring let down',v:this.safe},{k:'strain',n:'About to go',v:this.strain,bad:true}]}
}

// hot iron: out of the coals white, it cools; strike while it glows orange
class IronKnack extends Knack{
  static key='iron';
  constructor(o){super(o);this.good=this.by(this.k.good)*(1+this.gift('kMark'));this.cool=this.by(this.k.cool)*(1+this.gift('kHeat'));this.blows=[];this.heat=1;this.fire=0;this.blow=null}
  title(){return this.o.title||'Strike the hot iron'}
  how(){return 'Strike while the iron glows orange: not white, not dark.'}
  button(){return 'Strike'}
  get right(){return Math.abs(this.heat-this.k.hot)<=this.good}
  press(){if(this.fire>0||this.blow!=null)return;this.blow=0;this.mark(this.right?1:0,this.heat>this.k.hot?'Too soon: it spatters.':'Too late: it has gone hard.');sfx(this.right?'clash':'block')}
  mark(ok,why){this.blows.push(ok);this.hit=ok;this.word=ok?'A clean blow.':why}
  step(dt){const K=this.k;if(this.blow!=null){this.blow+=dt;if(this.blow>.5){this.blow=null;this.next()}return}
    if(this.fire>0){this.fire-=dt;if(this.fire<=0){this.heat=1;this.word=''}return}
    this.heat-=dt/this.cool;if(this.heat<=0){this.heat=0;this.mark(0,'It has gone cold.');this.next()}}
  meters(){return this.fire>0?[{k:'heat',n:'In the coals',v:1-this.fire/this.k.fire}]:[{k:'heat',n:'Its heat',v:this.heat,zone:[this.k.hot-this.good,this.k.hot+this.good]}]}
  next(){const K=this.k,n=this.blows.reduce((a,b)=>a+b,0);if(this.blows.length<K.blows){this.fire=K.fire;return}
    this.score=n/K.blows;this.finish(n>=K.need,n===K.blows?'Five clean blows: fine work.':n+' clean blow'+(n===1?'':'s')+' of '+K.blows+(n>=K.need?': good work.':': poor work.'))}
  left(){return '<div class="kn-count" aria-label="'+this.blows.length+' of '+this.k.blows+' blows struck">'+Array.from({length:this.k.blows},(_,i)=>'<b class="'+(this.blows[i]==null?'due':this.blows[i]?'':'gone')+'"></b>').join('')+'<span>Blows</span></div>'}
}

// a wild horse: it throws you to one side, you lean to the other
class HorseKnack extends Knack{
  static key='horse';turnRate=0;
  constructor(o){super(o);this.b=0;this.v=0;this.lean=0;this.grow=this.by(this.k.fall);this.hard=this.by(this.k.kick)*(1-Math.min(.5,this.gift('kSeat')));this.due=1;this.way=0;this.kicks=0}
  title(){return 'Calm the horse'}
  how(){return 'Lean against its bucks: touch or hold the left or right side.'}
  tap(x){this.start();this.lean=x<0?-1:1;this.finger=true}
  drag(d){if(!d)return;this.lean=Math.max(-1,Math.min(1,this.lean+d*2))}
  letgo(){this.lean=0;this.finger=false}
  step(dt){const K=this.k,key=(this.keys?.r?1:0)-(this.keys?.l?1:0),lean=key||this.lean;this.now_=lean;
    this.due-=dt;if(this.due<K.tell&&!this.way){this.way=Knack.rand()<.5?-1:1}
    if(this.due<=0){this.v+=this.way*this.hard*(.8+.4*Knack.rand());this.due=Knack.between(K.every);this.way=0;this.kicks++;this.buck=0;if(this.kicks%3===1)sfx('whinny');else sfx('boots')}
    this.buck=(this.buck??9)+dt;this.v+=(this.b*this.grow*2+lean*K.lean)*dt;this.v*=1-1.1*dt;this.b+=this.v*dt;
    this.word=this.way?(this.way<0?'It gathers: left!':'It gathers: right!'):'';
    if(Math.abs(this.b)>=1)this.finish(false,'It throws you.');else if(this.t0==null)this.t0=this.t;else if(this.t-this.t0>=K.stay)this.finish(true,'It stands, blowing, and lets you stay.')}
  meters(){return [{k:'calm',n:'It tires',v:this.t0==null?0:(this.t-this.t0)/this.k.stay},{k:'lean',n:'Your seat',v:1-Math.abs(this.b),bad:Math.abs(this.b)>.6}]}
}

// arms on a table: push while he tires, breathe while he bears down
class ArmKnack extends Knack{
  static key='arm';
  constructor(o){super(o);this.a=0;this.breath=1;this.good=this.by(this.k.good)*(1+this.gift('kGrip'));this.wind=this.k.breath*(1+this.gift('kBreath'));this.his=this.by(this.k.his);this.is='bear';this.due=1.1}
  title(){return 'Arm wrestling'}
  how(){return 'Push when he tires. Breathe when he bears down.'}
  button(){return 'Push'}
  step(dt){const K=this.k;this.due-=dt;if(this.due<=0){this.is=this.is==='bear'?'tire':'bear';this.due=Knack.between(K[this.is])}
    const soon=this.due<K.tell,tire=this.is==='tire';this.word=tire?'He tires: push!':soon?'His arm shakes…':'He bears down.';
    const push=this.held&&this.breath>0;this.breath=Math.max(0,Math.min(1,this.breath+(push?-1/this.wind:K.rest)*dt*(push||!this.held?1:.3)));
    this.a+=((push?tire?this.good:K.poor:0)-(tire?0:this.his*(push?.55:1)))*dt;this.push=push;
    if(this.a>=1)this.finish(true,'His hand goes down on the boards.');else if(this.a<=-1)this.finish(false,'Your hand goes down on the boards.');
    else if(this.t>=K.long)this.finish(this.a>0,this.a>0?'Long enough: the table calls it for you.':'Long enough: the table calls it against you.')}
  meters(){return [{k:'a',n:this.o.foe?'You or '+this.o.foe:'You or him',v:(this.a+1)/2},{k:'breath',n:'Breath',v:this.breath,bad:this.breath<.25}]}
}

/* three dice each: throw, keep what you like (tap them), throw the rest once more (twice, with a quick palm: kThrow); then the other one does. The most wins; level, nobody.
   o.roll(): a die's face, 1 to 6, from who asked (the story's own stream) */
class DiceKnack extends Knack{
  static key='dice';idle=true;
  constructor(o){super(o);this.mine=null;this.foe=null;this.keep=[false,false,false];this.stage='start';this.wait=0;this.more=1+this.gift('kThrow');this.d=o.roll||(()=>1+Math.floor(Knack.rand()*6))}
  title(){return 'Dice'}
  how(){return 'The most on three dice wins. Tap the dice you keep, then throw the rest '+(this.more>1?'again, twice if you like.':'once more.')}
  button(){return this.wait>0?'…':this.stage==='start'?'Throw':this.stage==='mine'?this.keep.every(Boolean)?'Keep all':'Throw the rest':null}
  throws(D,keep){return D.map((v,i)=>keep[i]?v:this.d())}
  tap(x,y){if(this.stage!=='mine'||this.wait>0)return;const i=this.scene?.pick?.(x,y)??(x<-.33?0:x<.33?1:2);if(i>=0){this.keep[i]=!this.keep[i];sfx('click')}}
  press(){if(this.wait>0)return;const K=this.k;
    if(this.stage==='start'){this.mine=this.throws([0,0,0],[]);this.fresh=[1,1,1];this.stage='mine';this.wait=K.roll;sfx('block')}
    else if(this.stage==='mine'){this.fresh=this.keep.map(k=>k?0:1);if(!this.keep.every(Boolean)){this.mine=this.throws(this.mine,this.keep);sfx('block');if(--this.more>0){this.wait=K.roll;return}}this.stage='foe';this.wait=K.roll+.2;this.turn=0}}
  sum(D){return D?D.reduce((a,b)=>a+b,0):0}
  step(dt){if(this.wait>0){this.wait-=dt;if(this.wait>0)return}
    if(this.stage==='mine'){this.word='You have '+this.sum(this.mine)+'.';return}if(this.stage!=='foe')return;const K=this.k;
    if(this.turn===0){this.foe=this.throws([0,0,0],[]);this.foeFresh=[1,1,1];this.turn=1;this.wait=K.roll+K.think;this.word='You have '+this.sum(this.mine)+'.';sfx('block');return}
    if(this.turn===1){const keep=this.foe.map(v=>v>=K.keep);this.turn=2;this.foeFresh=keep.map(k=>k?0:1);if(!keep.every(Boolean)){this.foe=this.throws(this.foe,keep);sfx('block');this.wait=K.roll+.2;return}}
    const a=this.sum(this.mine),b=this.sum(this.foe);this.finish(a===b?null:a>b,a+' to '+b+': '+(a===b?'level. Nobody wins.':a>b?'you win.':(this.o.foe||'the other one')+' wins.'))}
}
Knack.kinds={lock:LockKnack,bars:BarsKnack,keys:KeysKnack,trap:TrapKnack,iron:IronKnack,horse:HorseKnack,arm:ArmKnack,dice:DiceKnack};
