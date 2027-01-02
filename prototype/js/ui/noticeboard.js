'use strict';
/* ---------- the notice board (the owner, 2026-11-04: "make a board like an actual board screen with papers pinned and the jobs
   or quests"; "how do you know who to see if they don't say who the poster is"): a cork board, each offer a paper pinned to it,
   tilted a little each its own way, its corner of colour its kind's. A paper: what it is (its kind's word), its title, the true
   thing it is about (world/troubles.js; its title less what its kind's word says already), its words, its reward, its timing and where it is turned in, and who posted it and where
   to find them (world/givers.js: "Seek out Jory the merchant at the market square"; a questbook's: its giver's name and where,
   data/questbook/), then Accept (Take it). Locked, it is faded, stamped with what it asks of you. Nothing on it: the bare board (the
   owner, 2026-11-04: "just make a blank board"). Its look (the owner: "make it medieval time"): an oak board under a carved plaque, each notice a ragged parchment held by
   an iron nail, or sealed in red wax when a man of the holding's own (seal: its giver's trade) put his name to it; the words a
   crier's. NOTICE: the kinds' words, the tilts, the parchments' shades, the trades that seal theirs; style.css "The notice
   board" ---------- */
const NOTICE={kinds:{bounty:'Wanted',clear:'A bounty',beast:'Beware',hunt:'Sought',supply:'Sought',courier:'A rider sought',message:'Word to carry',troops:'Men-at-arms sought',convoy:'Guards wanted',missing:'Missing',book:'Hear ye'},
  tilt:[-1.6,1.1,-.5,1.7,-1.1,.6],paper:['#d9c49a','#cdb685','#ddca9f'],seal:['captain','steward']};
const NoticeBoard={
  // (who to see: the giver, by name, trade and place; none: the holding's hall)
  ask(q){
    const g=q.person;
    return g?'Seek out '+g.name+' the '+g.n+' at '+Givers.place(g)+'.':'Seek out the steward at the hall of '+q.home+'.';
  },
  // (its tilt, its shade, where its stain sits and how it is torn (data-tear: style.css): by its place and kind, no draw)
  look(i,k){const h=folkHash(k+':'+i);return ' data-tear="'+(h>>>16)%4+'" style="--tilt:'+NOTICE.tilt[i%NOTICE.tilt.length]+'deg;--paper:'+NOTICE.paper[(i+k.length)%NOTICE.paper.length]+';--fx:'+(15+h%70)+'%;--fy:'+(20+(h>>>8)%60)+'%"'},
  // (a job's paper; i its place on the board)
  note(q,i){
    q=Quest.as(q);
    const lock=q.state==='locked',need=lock?q.needs().filter(n=>!n.met).map(n=>n.what).join('; '):'',why=q.causeLine?q.causeLine():'',tm=q.timing(),r=q.reportLine();
    const g=q.person,seal=!!g&&NOTICE.seal.includes(g.role);
    return '<div class="nb-note'+(lock?' locked':'')+(seal?' sealed':'')+'"'+this.look(i,q.type)+'><div class="nb-kind">'+(NOTICE.kinds[q.type]||'Notice')+'</div><h4>'+htmlText(cap1(q.title.replace(/^(Bounty|Supply run|Beasts at the folds): /,'')))+'</h4>'+(q.dangerHtml?'<p class="nb-risk">'+q.dangerHtml()+'</p>':'')+
      (why?'<p class="nb-cause">'+htmlText(why)+'</p>':'')+'<p>'+htmlText(q.text)+'</p>'+
      '<p class="nb-pay"><b>For the deed:</b> '+q.rewardLine()+'</p><p class="nb-small">'+[tm,r&&(r.startsWith('To ')?'Return to '+r.slice(3)+' when it is done':r)].filter(Boolean).map(htmlText).join(', ')+'</p>'+
      (lock?'<p class="nb-stamp">Requires '+htmlText(need)+'</p>':'')+
      '<p class="nb-ask">'+htmlText(this.ask(q))+'</p>'+
      (GiverTalk.go(townBy(q.home),'o'+i,'sm',lock)||'<button class="btn sm" type="button" data-act="q-accept" data-arg="'+i+'"'+(lock?' disabled':'')+'>Accept</button>')+'</div>';// (taken in a talk with them where they stand: world/giverfigure.js)
  },
  // (a questbook's paper: its giver's name and where, if it has them)
  book(id,t,i){
    const E=Questbook.entry(id),g=E.giver||{},m={memory:{town:t.name}},who=Questbook.giverAt(id,t);
    return '<div class="nb-note"'+this.look(i,id)+'><div class="nb-kind">'+NOTICE.kinds.book+'</div><h4>'+htmlText(E.title)+'</h4><p>'+htmlText(Stories.fill(E.text,m))+'</p>'+
      '<p class="nb-ask">'+htmlText(who?'Seek out '+who.name+' the '+who.n+' at '+Givers.place(who)+'.':g.name?'Seek out '+g.name.replace(/^The /,'the ')+(g.where?' at '+g.where:'')+'.':'Seek out the steward at the hall of '+t.name+'.')+'</p>'+
      (GiverTalk.go(t,'b'+id,'sm')||'<button class="btn sm" type="button" data-act="qb-take" data-arg="'+id+'">Take it</button>')+'</div>';// (one of the holding's own people: taken from them, as a job)
  },
  // the board: its jobs (none: a paper saying why), then the questbook's
  html(t,offers){
    const book=Questbook.offers('board',Stories.ctx({town:t.name})),n=offers.length;
    const h=offers.map((q,i)=>this.note(q,i)).join('')+book.map((id,i)=>this.book(id,t,n+i+1)).join('');
    return '<div class="nb'+(h?'':' bare')+'"><div class="nb-plaque">Notices of '+htmlText(t.name)+'</div>'+h+'</div>';
  },
};
