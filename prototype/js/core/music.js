'use strict';
// Four-bar themes alternate with generated answers. The scheduler follows the audio clock.
const MODES={dorian:[0,2,3,5,7,9,10],aeolian:[0,2,3,5,7,8,10],mixolydian:[0,2,4,5,7,9,10]};
const MOODS={
  menu:{n:'Title',mode:'dorian',root:52,step:.42,bar:6,seed:7,lead:'flute',acc:'harp',drums:null,leadP:.8,rest:.15},
  world:{n:'Travelling',mode:'dorian',root:50,step:.34,bar:8,seed:19,lead:'flute',acc:'pluck',drums:'soft',drumAmp:.3,leadP:.55,rest:.25},
  town:{n:'Town',mode:'mixolydian',root:55,step:.2,bar:6,seed:31,lead:'fiddle',acc:'jig',drums:'jig',drumAmp:.45,leadP:.85,rest:.1},
  battle:{n:'Battle',mode:'aeolian',root:45,step:.235,bar:8,seed:43,lead:'fiddle',acc:'ostinato',drums:'war',drumAmp:.7,leadP:.65,rest:.15},
  night:{n:'Night · Lantern Road',mode:'aeolian',root:52,step:.48,bar:6,seed:71,lead:'flute',acc:'harp',leadP:.45,rest:.35},
  muster:{n:'Muster · Before the Line',mode:'aeolian',root:45,step:.36,bar:8,seed:53,lead:'fiddle',acc:'pluck',drums:'march',drumAmp:.42,leadP:.55,rest:.27},
  hunt:{n:'Hunt · The Thicket',mode:'dorian',root:50,step:.265,bar:6,seed:89,lead:'flute',acc:'harp',drums:'trail',drumAmp:.31,leadP:.45,rest:.35},
  siege:{n:'Siege · Iron Rain',mode:'aeolian',root:43,step:.27,bar:8,seed:67,lead:'fiddle',acc:'ostinato',drums:'siege',drumAmp:.69,leadP:.7,rest:.18},
  victory:{n:'Victory',stinger:'victory'},
  defeat:{n:'Defeat',stinger:'defeat'}};
// rhythms of one bar (in steps), by bar length
const RHYTHMS={8:[[2,2,2,2],[3,1,2,2],[1,1,2,4],[2,1,1,4],[4,2,2],[2,2,4],[1,1,1,1,2,2],[3,1,4],[2,2,1,1,2]],6:[[2,1,2,1],[2,2,2],[3,1,2],[1,1,1,3],[2,1,3],[4,2],[1,1,1,1,2]]};
// a phrase's bars: which motif, and how changed (+ up the scale, - down, ^ upside down); the last is always the cadence
const PHRASE_FORMS=[['A','A+','B','C'],['A','B','A','C'],['A','A-','B','C'],['B','A','B+','C'],['A','B','B-','C'],['A','A^','B','C']];
// the chord under each bar (a degree of the mode), by mode
const PROG={dorian:[[0,6,3,0],[0,3,0,4],[0,0,6,0],[0,6,0,4],[0,3,6,0]],aeolian:[[0,5,6,0],[0,0,5,4],[0,3,6,0],[0,6,5,4],[0,5,3,4]],mixolydian:[[0,6,3,0],[0,3,6,0],[0,0,6,0],[0,4,6,0]]};
// the drums of a bar (D: the frame drum's thump, t: the tabor's rim, -: nothing); warFill ends a battle phrase
const DRUM_PATS={march:['D---t---','D-----tt'],trail:['D--t--','D----t'],siege:['D--D--Dt','DD--t-D-','D-t--DD-'],soft:['D-------','D---t---','D-------'],jig:['D-tD-t','D-tt-t','D--D-t'],war:['D-tDD-t-','D-t-D-tt','DtD-D-tt'],warFill:['D-D-DDDD','DtDtDDtD','D-DtDDDD']};
// Four bars of scale degrees, one character per eighth. A dash sustains, a dot rests.
// The theme returns between improvised answers. Chord roots stay below the melody.
const ROAD_THEMES={
  menu:['0350','0--24-','3-2-0-','5--42-','1-0---'],
  town:['0340','024-20','3-543-','421-24','2-0---'],
  world:['0350','..0-2-4-','3---2-0-','5--4..32','1-0-----'],
  night:['0560','4--.20','5--2--','3-21..','0-----'],
  muster:['0054','0---..20','4-3-2---','5---3-2-','1---....'],
  hunt:['0360','..024-','5-3..2','1-.63-','2-0-..'],
  battle:['0560','0---..04','5--32---','6---4-32','1-0-----'],
  siege:['0650','0--04---','6--431--','5-523-21','0-------']
};
function themePhrase(I){
  const [roots,...bars]=ROAD_THEMES[I.name],M=I.M,drums=DRUM_PATS[M.drums];
  const mel=bars.map(bar=>{
    const notes=[];
    for(let s=0;s<bar.length;s++)if(/\d/.test(bar[s])){
      let l=1;while(bar[s+l]==='-')l++;
      notes.push({s,l,d:+bar[s]})
    }
    return notes
  });
  return {mel,chords:Array.from(roots,Number),lead:true,horn:I.name==='siege',acc:0,drum:drums?.[0]}
}
// a degree of a mood's mode (any whole number: 7 is the octave up) as a MIDI note
const degNote=(M,d)=>{const sc=MODES[M.mode],i=((d%7)+7)%7;return M.root+12*Math.floor(d/7)+sc[i]};
// cur: the mood playing; fading: moods crossfading out; want: the mood asked for (kept while there is no sound yet)
const MUSIC={cur:null,fading:[],want:null,timer:null,count:0,ahead:.4,tick:.1,xf:1.8,notes:0,gain:2.2};// gain: a mood's loudness on the music bus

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
  if(old){const g=old.gain.gain;g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(0,now+MUSIC.xf);old.out=now+MUSIC.xf+.05;MUSIC.fading.push(old)}
  MUSIC.cur=null;
  if(name){const M=MOODS[name],gain=c.createGain();gain.connect(AUDIO.bus.music);
    const I={name,M,gain,t:now+.08,n:0,bar:0,ph:null,end:Infinity,out:Infinity,rng:mkRng(((M.seed||1)*7919)^(++MUSIC.count*104729)^(Date.now()&0xfffff)),motifs:M.stinger?null:musicMotifs(M)};
    if(M.stinger){gain.gain.value=MUSIC.gain;I.end=musicStinger(I,now+.05)}else{gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(MUSIC.gain,now+MUSIC.xf)}
    MUSIC.cur=I}
  musicSchedule();}
// the scheduler: every MUSIC.tick s (a timer only wakes it; the notes are timed by the audio clock), the notes due before
// now + ahead are put on the clock. ahead: more (a test renders a stretch offline)
function musicSchedule(ahead){const c=AUDIO.ctx;if(!c){musicTimer();return}const now=c.currentTime,h=now+(ahead||MUSIC.ahead),cur=MUSIC.cur;
  if(cur&&cur.M.stinger&&MUSIC.want!==cur.name&&now>=cur.end-.3)return musicSwitch(MUSIC.want);// (a stinger over: on to the mood wanted)
  for(const I of MUSIC.fading.concat(cur?[cur]:[]))if(!I.M.stinger){if(I.t<now-.25)I.t=now+.05;// (fell behind: the tab slept)
    while(I.t<Math.min(h,I.out)){if(!AUDIO.muted)musicStep(I,I.t);I.t+=I.M.step;I.n++}}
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
  cello:[[43,'cello1'],[50,'cello2'],[57,'cello3']],
  fiddle:[[57,'fiddle1'],[62,'fiddle2'],[69,'fiddle3']],
  horn:[[50,'brass1'],[57,'brass2'],[60,'brass3']],
  flute:[[60,'flute1'],[64,'flute2'],[69,'flute3']],
  harp:[[45,'harp2'],[52,'harp3'],[59,'harp4'],[62,'harp1'],[69,'harp5']],
  pizzicato:[[50,'pizz']],spiccato:[[50,'short2'],[57,'short']]
};
function musicNote(V,part,midi,amp,len,at=0){
  const [base,key]=ORCHESTRA[part].reduce((a,b)=>Math.abs(midi-a[0])<=Math.abs(midi-b[0])?a:b);
  const rate=2**((midi-base)/12),delay=at+V.r()*.014;
  SampleBank.play(V,key,amp*(.91+V.r()*.15),delay,rate,len)
}
function musicStep(I,t){
  const M=I.M,s=I.n%M.bar,V={c:AUDIO.ctx,t,out:I.gain,r:I.rng,p:1},bar=Math.floor(I.n/M.bar);
  if(!s||!I.ph){
    I.bar=bar%4;
    if(!I.bar||!I.ph)I.ph=bar%8===0?themePhrase(I):musicPhrase(I)
  }
  const ph=I.ph,ch=ph.chords[I.bar],note=d=>degNote(M,d),span=M.bar*M.step;
  MUSIC.notes++;
  // A bowed bass, with the fifth entering on the second half of longer bars.
  if(!s){
    const bass=M.root<48?M.root:M.root-12;
    musicNote(V,'cello',bass,.28,span+.27);
    if(I.bar!==3&&M.acc!=='jig')musicNote(V,'cello',bass+7,.14,span*.59,span*.43)
  }
  const e=ph.mel[I.bar].find(x=>x.s===s);
  if(ph.lead&&e&&e.d!=null){
    const lead=ph.horn&&M.lead==='fiddle'?'horn':M.lead;
    const midi=note(e.d+7),len=e.l*M.step;
    musicNote(V,lead,lead==='horn'&&midi>65?midi-12:midi,lead==='flute'?.29:.37,len+.14);
    if(lead==='horn'&&e.l>=2)musicNote(V,'fiddle',midi>61?midi:midi+12,.14,len+.18,.034)
  }
  if(M.acc==='ostinato'){
    const d=[0,0,4,0,0,7,4,0][s];
    if(!s||s===4||s===6||s===2+ph.acc)musicNote(V,'spiccato',note(ch+d),s%4?.24:.39,M.step*1.9)
  }else if(M.acc==='jig'){
    if(s%3===0)musicNote(V,'pizzicato',note(ch-7+(s?4:0)),.41,.64);
    else musicNote(V,'harp',note(ch+(s%3===1?2:4)),.27,.79)
  }else{
    const pattern=M.acc==='harp'?[0,4,7,null,2,null]:[0,null,4,7,null,2,4,null];
    if(pattern[s]!=null)musicNote(V,'harp',note(ch+pattern[s]),s?.25:.4,1.78)
  }
  if(ph.drum&&(M.drums!=='soft'||ph.lead)){
    const pattern=I.bar===3&&ph.fill?ph.fill:ph.drum,x=pattern[s],accent=s===0?1:.69;
    if(x==='D')SampleBank.play(V,'drum',M.drumAmp*accent,0,.94+V.r()*.09);
    if(x==='t')SampleBank.play(V,'drum2',M.drumAmp*.42,.004,1.42+V.r()*.12,.39)
  }
}
function musicStinger(I,t){
  const V={c:AUDIO.ctx,t,out:I.gain,r:I.rng,p:1};
  if(I.name==='victory'){
    for(const [at,m,len] of [[0,50,.58],[.42,57,.55],[.84,62,1.98]])musicNote(V,'horn',m,.43,len,at);
    for(const [i,m] of [50,57,62,66,69].entries())musicNote(V,'harp',m,.29,2,.8+i*.064);
    musicNote(V,'fiddle',69,.31,2.2,.89);musicNote(V,'cello',50,.36,2.7,.82);
    SampleBank.play(V,'drum2',.51,.84);return t+4.4
  }
  for(const [at,m,len] of [[0,64,.9],[.74,62,.96],[1.49,60,1.13],[2.34,57,2.32]])musicNote(V,'fiddle',m,.33,len,at);
  musicNote(V,'cello',45,.36,2.67);musicNote(V,'cello',45,.28,2.7,2.36);
  SampleBank.play(V,'drum2',.43,0,.83);return t+5.3
}

/* ---------- the game's scene → its music and its sounds (audioWatch, every frame from main.js's loop; cheap with sound off) ---------- */
// the mood for what is on the screen: the title, a battle (its stinger once it is over), a town (its window or its streets), the road
function sceneMood(){if(typeof G==='undefined')return null;const m=G.mode==='esc'&&G.esc?G.esc.mode:G.mode,b=typeof B!=='undefined'?B:null;
  if(m==='title')return 'menu';
  if(m==='battle'&&b){
    if(b.over)return b.win?'victory':'defeat';
    if(b.hunt)return 'hunt';
    if(b.muster?.active||b.deploy||b.ready)return 'muster';
    return b.works?'siege':'battle'
  }
  if(G.town||m==='town')return 'town';
  return typeof Clock!=='undefined'&&Clock.isNight?'night':'world'}
// what the last frame saw (to hear what changed)
const AW={mode:null,enc:null,town:false,day:null,lv:null,fight:null};
function audioWatch(){if(typeof G==='undefined')return;const mood=sceneMood();if(mood!==MUSIC.want)music(mood);
  const m=G.mode,b=typeof B!=='undefined'?B:null,lv=typeof P!=='undefined'?P.level:null,away=x=>x==='title'||x==='esc',
    calm=AW.mode!=null&&!away(AW.mode)&&!away(m),town=!!G.town;// (not while loading, starting or in the menus)
  if(m==='dialog'&&G.enc&&G.enc!==AW.enc&&calm)sfx('encounter');AW.enc=G.enc||null;// something met on the road
  if(town&&!AW.town&&calm)sfx('town');AW.town=town;// into a town: the gate, the bells
  if(G.day===AW.day+1&&calm)sfx('day');AW.day=G.day;// a new day
  if(lv!=null&&AW.lv!=null&&lv>AW.lv&&calm)sfx('levelup');AW.lv=lv;
  if(!b)AW.fight=null;
  else if(m==='battle'&&AW.fight!==b&&(mood==='battle'||mood==='siege'||mood==='hunt')){
    AW.fight=b;sfx(mood==='hunt'?'rustle':'horn')
  }
  Soundscape.travel(m==='world'&&!town&&!G.modal&&!G.paused&&!G.dead,mood==='night');
  AW.mode=m}
