'use strict';
// Four-bar themes alternate with generated answers. The scheduler follows the audio clock.
const MODES={dorian:[0,2,3,5,7,9,10],aeolian:[0,2,3,5,7,8,10],mixolydian:[0,2,4,5,7,9,10]};
const MOODS={
  menu:{n:'Title · The Free Company',mode:'dorian',root:50,step:.43,bar:6,seed:7,lead:'solo',acc:'harp',leadP:.87,rest:.21},
  world:{n:'Travel · The Long Road',mode:'dorian',root:50,step:.37,bar:8,seed:19,lead:'flute',acc:'pluck',drums:'soft',drumAmp:.19,leadP:.58,rest:.33},
  town:{n:'Town · Market Day',mode:'mixolydian',root:53,step:.242,bar:6,seed:31,lead:'solo',acc:'jig',drums:'jig',drumAmp:.36,leadP:.86,rest:.16},
  battle:{n:'Battle · Clash of Banners',mode:'aeolian',root:45,step:.227,bar:8,seed:43,lead:'fiddle',acc:'ostinato',drums:'war',drumAmp:.59,leadP:.66,rest:.22},
  night:{n:'Night · Lantern Road',mode:'aeolian',root:52,step:.52,bar:6,seed:71,lead:'flute',acc:'harp',leadP:.44,rest:.4},
  muster:{n:'Muster · Before the Line',mode:'aeolian',root:45,step:.345,bar:8,seed:53,lead:'horn',acc:'pluck',drums:'march',drumAmp:.35,leadP:.55,rest:.36},
  hunt:{n:'Hunt · The Thicket',mode:'dorian',root:50,step:.298,bar:6,seed:89,lead:'solo',acc:'stalk',drums:'trail',drumAmp:.25,leadP:.46,rest:.41},
  siege:{n:'Siege · Iron Rain',mode:'aeolian',root:43,step:.282,bar:8,seed:67,lead:'horn',acc:'ostinato',drums:'siege',drumAmp:.62,leadP:.67,rest:.24},
  camp:{n:'Camp · The Watchfire',mode:'mixolydian',root:50,step:.48,bar:6,seed:131,lead:'solo',acc:'harp',leadP:.41,rest:.39},
  tourney:{n:'Tournament · The Lists',mode:'mixolydian',root:48,step:.215,bar:6,seed:157,lead:'horn',acc:'jig',drums:'jig',drumAmp:.53,leadP:.72,rest:.19},
  boss:{n:'Boss · Beneath the Hill',mode:'aeolian',root:45,step:.254,bar:8,seed:181,lead:'fiddle',acc:'ostinato',drums:'dread',drumAmp:.68,leadP:.48,rest:.32},
  victory:{n:'Victory',stinger:'victory'},
  defeat:{n:'Defeat',stinger:'defeat'}};
// rhythms of one bar (in steps), by bar length
const RHYTHMS={8:[[2,2,2,2],[3,1,2,2],[1,1,2,4],[2,1,1,4],[4,2,2],[2,2,4],[1,1,1,1,2,2],[3,1,4],[2,2,1,1,2]],6:[[2,1,2,1],[2,2,2],[3,1,2],[1,1,1,3],[2,1,3],[4,2],[1,1,1,1,2]]};
// a phrase's bars: which motif, and how changed (+ up the scale, - down, ^ upside down); the last is always the cadence
const PHRASE_FORMS=[['A','A+','B','C'],['A','B','A','C'],['A','A-','B','C'],['B','A','B+','C'],['A','B','B-','C'],['A','A^','B','C']];
// the chord under each bar (a degree of the mode), by mode
const PROG={dorian:[[0,6,3,0],[0,3,0,4],[0,0,6,0],[0,6,0,4],[0,3,6,0]],aeolian:[[0,5,6,0],[0,0,5,4],[0,3,6,0],[0,6,5,4],[0,5,3,4]],mixolydian:[[0,6,3,0],[0,3,6,0],[0,0,6,0],[0,4,6,0]]};
const ACCOMPANIMENT={
  harp:[[0,4,7,null,2,null],[0,null,4,7,null,4],[0,4,null,2,7,null]],
  pluck:[[0,null,4,7,null,2,4,null],[0,4,null,2,7,null,4,null],[0,null,7,4,null,2,null,4]]
};
const DRUM_PATS={
  march:['D--tH-t-','D-ttD--t','D-t---Ht'],trail:['t---H-','D--t--','--t-D-'],siege:['D--H-D-t','D-tD--H-','D---DtH-'],
  soft:['D-------','t-------','----t---'],jig:['D-tH-t','D-tt-t','Dt-H--'],war:['D-tHD-tt','Dt--D-Ht','D-HtD-t-'],
  dread:['D-D---H-','DH--D--H','D--t-H-D'],warFill:['D-tHDHtt','Dtt-DtHH']
};
// Four bars of scale degrees. A dash sustains and a dot rests.
const ROAD_THEMES={
  menu:['0350','0-24--','5--43-','2-1-6-','4-20--'],
  world:['0360','0--.2-43','5--3..2-','1-2-4-61','2--0----'],
  town:['0340','02442-','535-32','4-16-4','2-10--'],
  night:['0560','..4--2','5---..','6-21--','..0---'],
  muster:['0540','0-----..','5--2-0--','4---..21','0-------'],
  hunt:['0630','..0-24','1--.61','3-5..4','2-0...'],
  battle:['0560','0-407---','5--32-52','6-4--216','4-210---'],
  siege:['0650','0----40-','6--.4-21','5---2-5-','4-0-----'],
  camp:['0430','4---20','1-42--','3-52..','0-----'],
  tourney:['0340','0-2404','535--3','461-24','7-40--'],
  boss:['0054','0-0---..','7--40---','5--2-05-','4---1-..']
};
// Two more tunes per scene. The lead trades places with the answering instrument after two bars.
const ROAD_VERSES={
  menu:[
    ['flute','0320','2-4-32','1--05-','4-23-1','2-0---'],
    ['fiddle','0640','4--75-','6-4-21','1-24--','3-20--']],
  world:[
    ['solo','0530','2-4--.20','5--4-21-','3--.54-1','2-10----'],
    ['fiddle','0640','4--2.012','1--64-3-','4-21--..','0----...']],
  town:[
    ['flute','0630','42024-','16-431','3-5310','2--0--'],
    ['fiddle','0350','2-4704','3-1531','50232-','4-20--']],
  night:[
    ['solo','0350','4---..','..3-15','5---2-','0---..'],
    ['flute','0640','..2-4-','1---6-','4-..1-','2-0---']],
  muster:[
    ['fiddle','0350','2---0-2-','3--.1---','5-52--0-','4---2---'],
    ['horn','0640','4--0-24-','6---4-31','1--.4---','2-0-----']],
  hunt:[
    ['flute','0350','..2-40','3--.51','2-05-.','4-2...'],
    ['fiddle','0640','0.24-.','1-.6-4','4..21-','0--...']],
  battle:[
    ['horn','0630','4-2-0-47','6--.1-43','3-513--5','4-20----'],
    ['fiddle','0350','2--40247','5-3--153','2-002--5','7--420--']],
  siege:[
    ['fiddle','0530','0--.247-','5--2--05','3----.51','2---0---'],
    ['horn','0360','4-----2-','3-13--5-','6--.4-21','0-------']],
  camp:[
    ['flute','0530','2-40--','5---2-','3--.15','4-2---'],
    ['solo','0640','..0-2-','1-64--','4---1-','0-----']],
  tourney:[
    ['fiddle','0360','42-024','53513-','64-216','7-4-20'],
    ['horn','0540','2-4047','5--205','4-1214','0-----']],
  boss:[
    ['horn','0530','0---0-2-','5--.2-05','3--15---','4--20-..'],
    ['fiddle','0604','40--2-47','6---1--3','2-004-20','1---4---']]
};
const themeCycles=new Map();
function themePhrase(I){
  const M=I.M,drums=DRUM_PATS[M.drums];
  if(!themeCycles.has(I.name))themeCycles.set(I.name,audioCycle([0,1,2],true));
  const verse=themeCycles.get(I.name)(I.rng);
  const [voice,roots,...bars]=verse?ROAD_VERSES[I.name][verse-1]:[M.lead,...ROAD_THEMES[I.name]];
  const mel=bars.map(bar=>{
    const notes=[];
    for(let s=0;s<bar.length;s++)if(/\d/.test(bar[s])){
      let l=1;while(bar[s+l]==='-')l++;
      notes.push({s,l,d:+bar[s]})
    }
    return notes
  });
  return {mel,chords:Array.from(roots,Number),lead:true,voice,acc:verse,drum:drums?.[verse]}
}
// a degree of a mood's mode (any whole number: 7 is the octave up) as a MIDI note
const degNote=(M,d)=>{const sc=MODES[M.mode],i=((d%7)+7)%7;return M.root+12*Math.floor(d/7)+sc[i]};
// cur: the mood playing; fading: moods crossfading out; want: the mood asked for (kept while there is no sound yet)
const MUSIC={cur:null,fading:[],want:null,timer:null,count:0,ahead:.4,tick:.1,xf:1.8,notes:0,gain:1.93};// gain: a mood's loudness on the music bus

// ask for a mood (null: silence); false while there is no sound. A stinger plays out before the next mood comes in
function music(name){MUSIC.want=name&&MOODS[name]?name:null;if(!AUDIO.on||!AUDIO.ctx)return false;
  try{const cur=MUSIC.cur;if(cur?cur.name===MUSIC.want:!MUSIC.want)return true;
    if(cur&&cur.M.stinger&&AUDIO.ctx.currentTime<cur.end-.3)return true;// (musicSchedule moves on once it ends)
    musicSwitch(MUSIC.want);return true}catch(e){AUDIO.stats.errors++;AUDIO.stats.err='music '+name+': '+e.message;return false}}
// the sound has just started (audioStart): the mood already asked for comes in
function musicWake(){if(MUSIC.want)music(MUSIC.want)}
// everything stopped (audioStop)
function musicHalt(){if(MUSIC.timer)clearInterval(MUSIC.timer);MUSIC.timer=null;MUSIC.cur=null;MUSIC.fading=[]}
function musicSwitch(name){const c=AUDIO.ctx,now=c.currentTime,old=MUSIC.cur;
  if(old){
    const fade=MOODS[name]?.stinger ? .38 : MUSIC.xf;
    const g=old.gain.gain;
    const level=old.M.stinger ? 1 : Math.min(1,(now-old.start)/MUSIC.xf);
    g.cancelScheduledValues(now);g.linearRampToValueAtTime(level*MUSIC.gain,now);
    g.linearRampToValueAtTime(0,now+fade);old.out=now+fade+.05;MUSIC.fading.push(old)
  }
  MUSIC.cur=null;
  if(name){const M=MOODS[name],gain=c.createGain();gain.connect(AUDIO.bus.music);
    const I={name,M,gain,start:now,t:now+.08,n:0,bar:0,ph:null,end:Infinity,out:Infinity,rng:mkRng(((M.seed||1)*7919)^(++MUSIC.count*104729)^(Date.now()&0xfffff)),motifs:M.stinger?null:musicMotifs(M)};
    I.left=c.createGain();I.right=c.createGain();
    connectSound(c,I.left,gain,-.26);connectSound(c,I.right,gain,.24);
    if(M.stinger){gain.gain.setValueAtTime(MUSIC.gain,now);I.end=musicStinger(I,now+.05)}else{gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(MUSIC.gain,now+MUSIC.xf)}
    MUSIC.cur=I}
  musicSchedule();}
// the scheduler: every MUSIC.tick s (a timer only wakes it; the notes are timed by the audio clock), the notes due before
// now + ahead are put on the clock. ahead: more (a test renders a stretch offline)
function musicSchedule(ahead){const c=AUDIO.ctx;if(!c){musicTimer();return}const now=c.currentTime,h=now+(ahead||MUSIC.ahead),cur=MUSIC.cur;
  if(cur&&cur.M.stinger&&MUSIC.want!==cur.name&&now>=cur.end-.3)return musicSwitch(MUSIC.want);// (a stinger over: on to the mood wanted)
  // Let the outgoing notes decay without starting another phrase underneath the new theme.
  if(cur&&!cur.M.stinger){
    if(cur.t<now-.25)cur.t=now+.05;
    while(cur.t<h){
      if(!AUDIO.muted&&AUDIO.vol.music>0&&AUDIO.vol.master>0)musicStep(cur,cur.t);
      cur.t+=cur.M.step;cur.n++
    }
  }
  MUSIC.fading=MUSIC.fading.filter(I=>{if(now<I.out)return true;try{I.gain.disconnect()}catch(e){}return false});
  musicTimer()}
function musicTimer(){const need=!!(AUDIO.ctx&&(MUSIC.cur||MUSIC.fading.length));
  if(need&&!MUSIC.timer)MUSIC.timer=setInterval(()=>{try{musicSchedule()}catch(e){AUDIO.stats.errors++;AUDIO.stats.err='music: '+e.message}},MUSIC.tick*1000);
  else if(!need&&MUSIC.timer){clearInterval(MUSIC.timer);MUSIC.timer=null}}

/* ---------- composing ---------- */
// a mood's three motifs, from its seed: A (where it starts), B (higher), C (the cadence, falling home). A motif: one bar's
// rhythm (r, steps) and the degree of each note (d), mostly by step, now and then a leap
function musicMotifs(M){const r=mkRng(M.seed),bank=RHYTHMS[M.bar];
  const mk=(start,fall)=>{const rh=bank[Math.floor(r()*bank.length)].slice(),d=[];let x=start;
    for(let i=0;i<rh.length;i++){d.push(x);const u=r();x+=u<.35?1:u<.7?-1:u<.85?(r()<.5?2:-2):u<.93?0:(r()<.5?3:-3);if(fall)x=Math.min(x,d[i]);x=Math.max(-2,Math.min(9,x))}
    return{r:rh,d}};
  return[mk([0,2,4][Math.floor(r()*3)]),mk(4+Math.floor(r()*2)),mk(4,true)]}
// a phrase: four bars of tune (each [{s: its step, l: its length, d: degree or null (a rest)}]), the chords under them, and
// what plays: the tune or not, the accompaniment's pattern, the drums
function musicPhrase(I){const M=I.M,r=I.rng,pick=a=>a[Math.floor(r()*a.length)],[A,Bm,C]=I.motifs,form=pick(PHRASE_FORMS),chords=pick(PROG[M.mode]);
  const mel=form.map((f,i)=>{const m=f[0]==='A'?A:f[0]==='B'?Bm:C;let d=m.d.slice();const rh=m.r.slice();
    if(f[1]==='+')d=d.map(x=>x+1+(r()<.4?1:0));if(f[1]==='-')d=d.map(x=>x-1-(r()<.4?1:0));if(f[1]==='^')d=d.map(x=>2*m.d[0]-x);
    // now and then a long note split in two (a passing note), so even a repeat is not quite the same
    if(r()<.35){const k=rh.findIndex(l=>l>=2);if(k>=0){const l=rh[k],a=l>>1;rh.splice(k,1,a,l-a);d.splice(k+1,0,d[k]+(r()<.5?1:-1))}}
    // the cadence: home (or to the fifth, over the fifth's chord), held
    if(i===3)d[d.length-1]=chords[3]===4?4:d[d.length-1]>3?7:0;
    let s=0;return rh.map((l,j)=>{const e={s,l,d:j&&i<3&&r()<M.rest?null:d[j]};s+=l;return e})});
  const dr=M.drums&&DRUM_PATS[M.drums];
  return{mel,chords,lead:r()<M.leadP,horn:r()<.35,acc:Math.floor(r()*3),drum:dr?pick(dr):null,fill:M.drums==='war'?pick(DRUM_PATS.warFill):null}}
// The closest recorded note keeps pitch shifts small. MIDI 60 is middle C.
const ORCHESTRA={
  solo:[[57,'solo1'],[64,'solo2'],[69,'solo3']],
  cello:[[43,'cello1'],[50,'cello2'],[57,'cello3']],
  fiddle:[[57,'fiddle1'],[62,'fiddle2'],[69,'fiddle3']],
  horn:[[50,'brass1'],[57,'brass2'],[60,'brass3']],
  flute:[[60,'flute1'],[64,'flute2'],[69,'flute3']],
  harp:[[45,'harp2'],[52,'harp3'],[59,'harp4'],[62,'harp1'],[69,'harp5']],
  pizzicato:[[50,'pizz']],spiccato:[[50,'short2'],[57,'short']]
};
// Level and articulation of the recorded instruments, in seconds.
const MUSIC_PARTS={
  cello:{gain:1.08,attack:.065,release:.31},solo:{gain:1.12,attack:.043,release:.23},
  fiddle:{gain:1.32,attack:.031,release:.2},flute:{gain:.72,attack:.058,release:.21},
  horn:{gain:.72,attack:.053,release:.24},harp:{gain:.93},pizzicato:{gain:.95},spiccato:{gain:.83}
};
function musicNote(V,part,midi,amp,len,at=0){
  const [base,key]=ORCHESTRA[part].reduce((a,b)=>Math.abs(midi-a[0])<=Math.abs(midi-b[0])?a:b);
  const rate=2**((midi-base)/12),delay=at+V.r()*.014;
  const side=part==='cello'||part==='horn'||part==='pizzicato'?V.right:V.left;
  const tone=MUSIC_PARTS[part];
  SampleBank.play({...V,out:side,attack:tone.attack,release:tone.release},key,amp*tone.gain*(.9+V.r()*.16),delay,rate,len)
}
function musicStep(I,t){
  const M=I.M,s=I.n%M.bar,V={c:AUDIO.ctx,t,out:I.gain,left:I.left,right:I.right,r:I.rng,p:1},bar=Math.floor(I.n/M.bar);
  const phrase=Math.floor(bar/4);
  I.bar=bar%4;
  if(I.phrase!==phrase){
    I.phrase=phrase;
    I.ph=phrase%2?musicPhrase(I):themePhrase(I)
  }
  const ph=I.ph,ch=ph.chords[I.bar],note=d=>degNote(M,d),span=M.bar*M.step;
  const cadence=I.bar===3,accent=s===0?1:s%(M.bar/2)===0 ? .94 : .83;
  MUSIC.notes++;
  if(!s){
    const low=note(ch),bass=low>52?low-12:low;
    const quiet=I.name==='camp'||I.name==='night'||M.acc==='stalk';
    musicNote(V,'cello',bass,quiet ? .165 : .245,span+.27);
    if(!quiet&&I.bar!==3&&M.acc!=='jig')musicNote(V,'cello',bass+7,.12,span*.59,span*.43)
  }
  const e=ph.mel[I.bar].find(x=>x.s===s);
  if(ph.lead&&e&&e.d!=null){
    const lead=ph.voice&&I.bar<2 ? ph.voice : ph.horn&&M.lead==='fiddle' ? 'horn' : M.lead;
    const midi=note(e.d+7),len=e.l*M.step;
    const amp=lead==='horn' ? .24 : lead==='flute' ? .255 : .32;
    musicNote(V,lead,lead==='horn'&&midi>65?midi-12:midi,amp*accent,len+(e.l===1 ? .052 : .16));
    if(lead==='horn'&&e.l>=2)musicNote(V,'fiddle',midi>61?midi:midi+12,.14,len+.18,.034)
  }
  if(M.acc==='ostinato'){
    const d=[0,0,4,0,0,7,4,0][s];
    if(!s||s===4||s===6&&!cadence||s===[2,3,5][ph.acc])musicNote(V,'spiccato',note(ch+d),s%4 ? .24 : .39,M.step*1.9)
  }else if(M.acc==='stalk'){
    if(s===0||s===3||s===5&&I.bar%2)musicNote(V,'pizzicato',note(ch+(s?4:0)),s ? .25 : .34,.72)
  }else if(M.acc==='jig'){
    if(s%3===0)musicNote(V,'pizzicato',note(ch-7+(s?4:0)),.41,.64);
    else if(!cadence||s<4)musicNote(V,'harp',note(ch+(s%3===1?2:4)),s%3===1 ? .23 : .27,.79)
  }else{
    const pattern=ACCOMPANIMENT[M.acc][ph.acc];
    if(pattern[s]!=null&&(!cadence||s<M.bar/2))musicNote(V,'harp',note(ch+pattern[s]),s ? .25 : .39,1.78)
  }
  if(ph.drum&&(M.drums!=='soft'||ph.lead)){
    const pattern=cadence&&ph.fill?ph.fill:ph.drum,x=pattern[s],amp=M.drumAmp*(cadence&&!ph.fill ? .77 : 1);
    if(x==='D')SampleBank.play(V,I.bar===2&&!s?'drum2':'drum',amp*accent,0,.94+V.r()*.09);
    if(x==='t')SampleBank.play(V,V.r()<.5?'skin':'skin2',amp*.54,.006,.85+V.r()*.18,.39);
    if(x==='H')SampleBank.play(V,'highDrum',amp*.66,.009,.89+V.r()*.14,.79)
  }
}
function musicStinger(I,t){
  const V={c:AUDIO.ctx,t,out:I.gain,left:I.left,right:I.right,r:I.rng,p:1};
  if(I.name==='victory'){
    for(const [at,m,len] of [[0,50,.52],[.37,57,.48],[.71,62,2.1]])musicNote(V,'horn',m,.37,len,at);
    for(const [i,m] of [50,57,62,66,69].entries())musicNote(V,'harp',m,.33,2,.67+i*.078);
    musicNote(V,'solo',69,.32,2.48,.85);musicNote(V,'cello',50,.32,2.71,.69);
    SampleBank.play(V,'skin',.32,.19);SampleBank.play(V,'highDrum',.52,.69);return t+4.1
  }
  for(const [at,m,len] of [[0,64,.94],[.76,60,1.27],[1.84,59,.83],[2.39,57,2.46]])musicNote(V,'solo',m,.29,len,at);
  musicNote(V,'cello',45,.34,2.7);musicNote(V,'cello',45,.24,2.76,2.27);
  SampleBank.play(V,'drum2',.36,0,.86);return t+5.2
}

/* ---------- the game's scene → its music and its sounds (audioWatch, every frame from main.js's loop; cheap with sound off) ---------- */
// the mood for what is on the screen: the title, a battle (its stinger once it is over), a town (its window or its streets), the road
function sceneMood(){if(typeof G==='undefined')return null;const m=G.mode==='esc'&&G.esc?G.esc.mode:G.mode,b=typeof B!=='undefined'?B:null;
  if(m==='title')return 'menu';
  if(m==='battle'&&b){
    if(b.over)return b.win?'victory':'defeat';
    if(b.delve?.calm)return 'night';// (a dungeon explored)
    if(b.hunt)return 'hunt';
    if(b.muster?.active||b.deploy||b.ready)return 'muster';
    if(b.boss)return 'boss';
    if(b.opts?.tournament)return 'tourney';
    return b.works?'siege':'battle'
  }
  if(G.town||m==='town')return 'town';
  if(typeof P!=='undefined'&&P?.camp&&!P.camp.pack)return 'camp';
  return typeof Clock!=='undefined'&&Clock.isNight?'night':'world'}
// what the last frame saw (to hear what changed)
const AW={mode:null,enc:null,town:false,day:null,lv:null,fight:null,result:null};
function audioWatch(){if(typeof G==='undefined')return;const mood=sceneMood();if(mood!==MUSIC.want)music(mood);
  const m=G.mode,b=typeof B!=='undefined'?B:null,lv=typeof P!=='undefined'?P.level:null,away=x=>x==='title'||x==='esc',
    calm=AW.mode!=null&&!away(AW.mode)&&!away(m),town=!!G.town;// (not while loading, starting or in the menus)
  if(m!==AW.mode&&calm){
    if(m==='inv')sfx('pack');
    if(m==='fullmap'||m==='quests'||m==='journal')sfx('pages')
  }
  if(m==='dialog'&&G.enc&&G.enc!==AW.enc&&calm)sfx('encounter');AW.enc=G.enc||null;// something met on the road
  if(town&&!AW.town&&calm)sfx('town');AW.town=town;// into a town: the gate, the bells
  if(G.day===AW.day+1&&calm)sfx('day');AW.day=G.day;// a new day
  if(lv!=null&&AW.lv!=null&&lv>AW.lv&&calm)sfx('levelup');AW.lv=lv;
  if(!b){AW.fight=null;AW.result=null}
  else if(m==='battle'&&b.over&&AW.result!==b){
    AW.result=b;
    if(!AUDIO.vol.music)sfx(b.win?'victory':'defeat')
  }
  else if(m==='battle'&&AW.fight!==b&&!b.over&&mood!=='muster'&&!b.delve?.calm){
    AW.fight=b;sfx(Soundscape.opening(b))
  }
  Soundscape.town(m==='town'?G.town:null);
  Soundscape.travel(m==='world'&&!town&&!G.modal&&!G.paused&&!G.dead,typeof Clock!=='undefined'&&Clock.isNight);
  Soundscape.fight(m==='battle'?b:null);
  AW.mode=m}
