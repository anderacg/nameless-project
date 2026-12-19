'use strict';
/* ---------- the Journal's Letters (journal.js sections; world/dispatches.js Dispatches; doc/LETTERS_DESIGN.md §8) ----------
   Their offers waiting for your answer (its page: Accept by courier or by bird, Refuse), your letters on their way (the day each
   should arrive; Waiting for their answer), and the realms you may write to (Declare war, Offer peace, ruling: Alliance; each its
   page: what it does and costs, Send by courier, Send by bird). A vassal: his liege's to make. Inner pages (G.letPg, runtime only)
   have Back on the bar; Esc follows it. The Crown's war and peace open the same pages (ui/crown.js) ---------- */
const LettersUI={
  sw:g=>'<span style="color:'+FACS[g].col+'">'+htmlText(FACS[g].n)+'</span>',
  // (a way's time in words; the day a letter is due)
  long:h=>h<20?'about '+Math.max(1,Math.round(h))+' hours':'about '+Math.max(1,Math.round(h/24))+' day'+(Math.round(h/24)>1?'s':''),
  dueDay:d=>'arrives about day '+Math.floor(d.due/24),
  STAND:{war:'<span class="bad">At war</span>',ally:'<span class="good">Allied</span>',peace:'At peace'},
  WRITE:{war:'Declare war',peace:'Offer peace',ally:'Alliance'},
  // (the two ways, each a button with its time and cost, the reason under it when it cannot go)
  ways(act,hoursOf,whyOf){return ['courier','bird'].map(by=>{const w=whyOf(by),D=DISPATCH[by];
    return railRow(by==='bird'?'By messenger bird':'By courier',w||(this.long(hoursOf(by))+', '+D.cost+' gold'),qwBtn(act,by,'Send',w,'primary'))}).join('')},
  // ---- the page itself
  main(){const D=Dispatches,r=D.role(),mine=D.list.filter(d=>d.from==='you'),waits=D.list.filter(d=>d.to==='you'&&d.re&&d.k!=='war');
    if(r==='vassal')return '<p class="muted">You serve the '+this.sw(P.fac)+': its war and peace are your liege\'s to make.</p>';
    return '<p class="muted">Write to a realm\'s ruler once you know one of its lords. A courier rides to the ruler wherever he is; a bird is faster, but flies only from a loft near you (a town or castle) to their court.</p>'+
      (D.inbox.length?'<div class="lab">Waiting for your answer</div>'+D.inbox.map(o=>railRow(this.sw(o.from),htmlText(D.whose(o.from))+' sends '+DISPATCH.says[o.k]+'. Answer by day '+o.until+'.',qwBtn('dp-answer',o.id,'Answer','','primary'))).join(''):'')+
      (mine.length||waits.length?'<div class="lab" style="margin-top:6px">On their way</div>'+mine.map(d=>railRow(this.sw(d.to),'Your '+DISPATCH.says[d.k].replace(/^an? /,'')+', by '+(d.by==='bird'?'bird':'courier')+': '+this.dueDay(d)+'.')).join('')+
        waits.map(d=>railRow(this.sw(d.from),'Your '+DISPATCH.says[d.re].replace(/^an? /,'')+' was sent. Waiting for their answer.')).join(''):'')+
      '<div class="lab" style="margin-top:6px">Write</div>'+(D.realms().map(g=>{const bs=['war','peace','ally'].map(k=>{const w=D.why(k,g);return w===false?'':qwBtn('dp-write',k+':'+g,this.WRITE[k],w)}).join('');
        return railRow(this.sw(g),htmlText(D.whose(g))+'. '+this.STAND[D.standing(g)]+'.',bs)}).join('')||'<p class="muted">You know no realm\'s lords yet.</p>')},
  // (what a letter does, before it is sent)
  TELL:{war:g=>Dispatches.role()==='ruler'?'When it arrives, the '+FACS[Crown.rules].n+' and the '+FACS[g].n+' are at war. Your honour with them falls by '+Crown.warCost(g)+'.':
      'When it arrives, the '+FACS[g].n+' are your foes for '+DISPATCH.war.days+' days. Your honour with them falls by '+DISPATCH.war.honor+', less than attacking without a word.',
    peace:g=>'They decide when it arrives, and their answer rides back. Accepted, there is peace when it reaches you. (Now about '+Math.round(Dispatches.peaceOdds(g)*100)+'% that they accept.)',
    ally:g=>'They decide when it arrives, and their answer rides back. Accepted, you are allied when it reaches you: their wars become yours.'},
  writePage(k,g){const D=Dispatches,w=D.why(k,g);
    return '<div class="lab">'+this.WRITE[k]+': '+this.sw(g)+'</div><p>To '+htmlText(D.whose(g))+'.</p><p class="muted">'+this.TELL[k](g)+'</p>'+
      (w?'<p class="bad">'+htmlText(w)+'</p>':this.ways('dp-send',by=>D.yourHours(by,g),by=>D.wayWhy(by,g)))},
  answerPage(o){const D=Dispatches,g=o.from;
    return '<div class="lab">'+DISPATCH.says[o.k].replace(/^an? /,'').replace(/^./,c=>c.toUpperCase())+': '+this.sw(g)+'</div><p>'+htmlText(D.whose(g))+' sends you '+DISPATCH.says[o.k]+'. Answer by day '+o.until+'.</p>'+
      '<p class="muted">Accept, and your answer rides to them: '+(o.k==='peace'?'there is peace':'you are allied, their wars yours')+' when it arrives. Refuse, and nothing is sent.</p>'+
      this.ways('dp-accept',by=>D.yourHours(by,g),by=>{const w=D.answerWhy(o,by);return w===false?'Too late':w})+'<div class="btns">'+qwBtn('dp-refuse',o.id,'Refuse')+'</div>'},
  render(){const p=G.letPg,D=Dispatches;
    if(p?.pg==='write'&&D.why(p.k,p.g)!==false)return this.writePage(p.k,p.g);
    const o=p?.pg==='answer'&&D.inbox.find(x=>x.id===p.id);if(o)return this.answerPage(o);
    G.letPg=null;return this.main()},
  back(){return G.letPg?['dp-back',null,'Back']:null},
  // (a page opened from elsewhere: the Crown's war and peace)
  write(k,g,from){G.letPg={pg:'write',k,g,from:from||null};openJournal('letters')},
  act(a,arg){const p=G.letPg,D=Dispatches,out=()=>{if(p?.from){G.letPg=null;openJournal(p.from);return true}G.letPg=null};
    if(a==='dp-back'){if(out())return}
    else if(a==='dp-write'){const [k,g]=String(arg).split(':');G.letPg={pg:'write',k,g}}
    else if(a==='dp-answer')G.letPg={pg:'answer',id:arg};
    else if(a==='dp-send'&&p?.pg==='write'){if(D.send(p.k,p.g,arg)&&out())return}
    else if(a==='dp-accept'&&p?.pg==='answer'){if(D.accept(p.id,arg))G.letPg=null}
    else if(a==='dp-refuse'){D.refuse(arg);G.letPg=null}
    updateHUD(true);if(G.mode==='journal')renderJournal()}
};
onWorld(()=>{G.letPg=null});
defineJournalSection('letters',{label:'Letters',icon:'letter',render:()=>'<div class="fb-scroll" data-fb-scroll="journal:letters">'+LettersUI.render()+'</div>',back:()=>LettersUI.back(),
  sub:()=>{const n=Dispatches.inbox.length;return n?n+' waiting for your answer':'War and peace by courier and bird'}});
