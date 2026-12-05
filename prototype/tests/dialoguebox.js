'use strict';
// The dialogue box (ui/dialoguebox.js, doc/DIALOGUE_DESIGN.md §11; the owner, 2026-12-04: "like rpg game where the dialogue is show
// in below box with selectable choice alongside at its right"): a talk drawn as a box along the bottom, the speaker's painting on its
// left (none painted: their sprite), their words in its middle, the choices down its right, the strip under them (Back, Log, the way
// out); keys and Esc as the strip says; your choice echoed over their answer, the rest in the Log; their facts behind the i; words
// typed as spoken (Settings: Typing dialogue) and shown at once by a tap; a townsperson's news and work; a story page with someone
// speaking in it too; off, the old window.
Kit.suite(({ok})=>{
 const t=T,G=t.G,P=t.P,W=t.W,q=Kit.q,qa=s=>[...document.querySelectorAll('#panel '+s)],D=t.DIALOGUE_BOX,raf=window.requestAnimationFrame,tw=t.prefGet('typewriter');
 const box=s=>q(s)?.getBoundingClientRect();
 window.requestAnimationFrame=()=>0;
 try{
  Kit.begin('soldier',23);Kit.clear();Kit.world({town:null});P.hostile={};t.TalkMemory.all={};
  const l=W.lords.find(x=>!x.dead&&!t.hostileTo(x.fac)&&t.NamedPortraits.of(x.name));Object.assign(l,{inside:null,x:P.x+30,y:P.y});
  // ---- a lord, in the box
  t.lordMeet(l);
  ok(t.DialogueBox.shown()&&q('.tbx-pic img.talk-pic.art')?.getAttribute('src').startsWith('art/portrait/game/')&&q('.talk-head h2').textContent===l.name&&q('.tbx-tag'),'a lord in the box: his painting, his name on the plate, how he stands with you under it');
  document.getElementById('panel').getAnimations({subtree:true}).forEach(a=>a.finish());
  const ov=t.ov.getBoundingClientRect(),pn=box('#panel'),tx=box('.tbx-text'),rw=box('.tbx-rows'),bar=box('.tbx ~ .nav'),pic=box('.tbx-pic');
  ok(pn.bottom<=ov.bottom+1&&pn.height<=ov.height*.62&&pn.top>ov.top+ov.height*.3,'along the bottom, the world in sight above it ('+Math.round(pn.top)+'–'+Math.round(pn.bottom)+' in '+Math.round(ov.top)+'–'+Math.round(ov.bottom)+')');
  ok(pic.right<=tx.left+1&&rw.left>=tx.right-1&&bar.top>=tx.bottom-1&&bar.top>=rw.bottom-1,'its portrait on the left, the words in the middle, the choices on their right, the strip under both');
  // (the owner, 2026-12-04: "Make sure the button scale with box"): each choice and strip button inside its column, sized by the box
  const fit=(s,in_)=>qa(s).every(e=>{const r=e.getBoundingClientRect();return r.left>=in_.left-1&&r.right<=in_.right+1&&r.height>=20});
  const rh=qa('.tbx-rows .talk-r').map(e=>e.getBoundingClientRect().height),bh=box('#panel').height;
  ok(fit('.tbx-rows .btn',rw)&&fit('.tbx ~ .nav .btn',bar)&&rh.length&&rh.every(h=>h>=bh*.12&&h<=bh*.3),'its buttons inside their columns and sized by the box (rows '+Math.round(rh[0])+' of '+Math.round(bh)+' px, as wide as the column: '+Math.round(box('.tbx-rows .talk-r').width)+')');
  ok(document.activeElement===q('.tbx-rows button')&&qa('.tbx-rows .talk-replies [data-key]').length>=3,'the choices numbered, the first lit');
  ok(q('.tbx ~ .nav [data-nav="close"]')&&q('.tbx-log')?.disabled,'the strip: the Log (nothing before yet), the way out on the right');
  // ---- facts behind the i; keys, Back and Esc
  t.act('tbx-info');ok(!q('.tbx-info').hidden&&/Level/.test(q('.tbx-info').textContent)&&q('.tbx-i').getAttribute('aria-expanded')==='true','his facts behind the i');
  t.act('tbx-info');ok(q('.tbx-info').hidden,'and shut again');
  t.Conversation.key('1');ok(/Talk with/.test(q('.tbx-rows .talk-topic')?.textContent||'')&&q('.tbx ~ .nav [data-nav="back"]'),'key 1: his topic opens in the choices, Back on the strip');
  t.onEscape();ok(t.DialogueBox.shown()&&!q('.tbx-rows .talk-topic')&&!q('.tbx ~ .nav [data-nav="back"]'),'Esc follows the strip: back to his topics');
  // ---- your choice echoed, what was said before in the Log
  t.Conversation.key('1');const said=qa('.talk-lines>*').length;q('.tbx-rows [data-act="lr-lords"]').click();
  ok(/Ask about other lords/.test(q('.tbx-echo')?.textContent||'')&&qa('.tbx-text .old').length===said&&qa('.talk-lines>:not(.old)').length>=1,'your choice over his answer; what he said before it the Log\'s');
  ok(!q('.tbx-log').disabled,'the Log, now there is something before');t.act('tbx-log');ok(q('.tbx.log')&&q('.tbx-log').getAttribute('aria-pressed')==='true','the Log open: the whole talk');t.act('tbx-log');
  // ---- words as spoken
  if(typeof CSS!=='undefined'&&CSS.highlights&&typeof Highlight!=='undefined'){t.prefSet('typewriter',true);t.act('talk-topic','');t.act('talk-topic','talk');t.act('lr-rumours',l.id);
    ok(t.DialogueBox.typing&&CSS.highlights.has('tbx-unsaid'),'his words come as spoken (the page\'s text untouched: '+(qa('.talk-lines>:not(.old)').pop()?.textContent.length>0)+')');
    t.DialogueBox.tap();ok(!t.DialogueBox.typing&&!CSS.highlights.has('tbx-unsaid'),'a tap shows them all at once');
    t.prefSet('typewriter',false);t.lordMeet(l);ok(!t.DialogueBox.typing,'Typing dialogue off: all at once');
  }else ok(true,'no highlights here: words shown at once');
  // ---- the camera and the ring
  const c=t.DialogueBox.camAt(P.x,P.y);ok(c&&c.y>P.y&&Math.abs(c.x-(P.x+l.x)/2)<1,'the camera between you and him, lowered so you stand above the box');
  let err=null;try{t.DialogueBox.mark(t.G.cam)}catch(e){err=e}ok(!err,'his ring drawn');
  t.act('lord-leave');ok(!t.DialogueBox.shown()&&!t.DialogueBox.camAt(P.x,P.y),'left: the box gone, the camera on you');
  // ---- no painting: the sprite
  const l2=W.lords.find(x=>x!==l&&!x.dead&&!t.hostileTo(x.fac)),nm=l2.name;l2.name='Nobody Painted';Object.assign(l2,{inside:null,x:P.x+30,y:P.y});
  try{t.lordMeet(l2);ok(q('.tbx-pic img.talk-pic')&&!q('.tbx-pic img.art'),'none painted: his sprite')}finally{l2.name=nm;t.act('lord-leave')}
  // ---- a townsperson: the news, the work
  const tn=t.TOWNS.find(x=>!t.hostileTo(x.owner))||t.TOWNS[0];new t.Conversation(new t.FolkSpeaker({folk:true,name:'Alys',race:'human',v:2},tn)).say('Hello.').show({close:['scene-back',null,'Back']});
  ok(q('.tbx-pic img.art')?.getAttribute('src')===t.NamedPortraits.path('town-human-villager')&&q('[data-act="talk-news"]')&&q('[data-act="talk-work"]'),'a townsperson has a civilian painting and the usual news and work choices');
  {const art=t.TALK_ART,portraits=[['human','Bran'],['dwarf','Dagna'],['elf','Caelir'],['orc','Krenna']].map(([race,name])=>art.folk({race,name},tn));
    ok(new Set(portraits).size===4&&portraits.every(src=>src.includes('/town-')),'adult civilians use separate art for their own race');
    ok(!art.folk({race:'elf',child:true,name:'Aelin'},tn)&&!art.folk({race:'goblin',name:'Jory'},tn),'children and unsupported races use the civilian sprite fallback');
    ok(art.worker({race:'human',job:'herder',name:'Bran'},tn)===t.NamedPortraits.path('pasture-herder')&&
      art.giver({role:'innkeeper',race:'orc',name:'Krenna'},tn)===t.NamedPortraits.path('town-orc-innkeeper'),'worker and giver portraits match the civilian trade');}
  t.act('talk-news','folk');ok(qa('.talk-line.you').some(e=>/What news/.test(e.textContent))&&qa('.talk-lines>:not(.old)').length===2&&!q('[data-act="talk-news"]'),'the news: your question, her answer, asked once');
  t.act('talk-work','folk');ok(qa('.talk-lines>:not(.old)').pop()&&!q('[data-act="talk-work"]'),'the work on the board');
  t.hidePanel();
  // ---- a story page with someone speaking; the box off
  G.mode='story';t.CHOICE_PAGE.show({ico:'people',title:'A page',text:'“Help us.”',who:{name:'Old Ada',pic:'',sub:'At the well'},choices:[new t.Choice({label:'Yes',run:()=>''}),new t.Choice({label:'No',run:()=>''})],subject:{},act:'thr-do'},'dbx');
  ok(t.DialogueBox.shown()&&q('.talk-head h2').textContent==='Old Ada'&&qa('.tbx-rows .rkact[data-rk]').map(b=>b.dataset.rk).join('')==='12'&&t.railShown()&&fit('.tbx-rows .rkact',box('.tbx-rows'))&&qa('.tbx-rows .rkact').every(e=>e.getBoundingClientRect().height<=box('#panel').height*.3),'a story page with someone speaking: the box, its choices on the right, numbered, sized as a talk\'s');
  D.on=false;try{t.CHOICE_PAGE.show({ico:'people',title:'A page',text:'“Help us.”',who:{name:'Old Ada',pic:'',sub:''},choices:[],subject:{},act:'thr-do',done:true},'dbx2');
    ok(!t.DialogueBox.shown()&&q('.talk-head h2')?.textContent==='Old Ada','the box off: the old window')}finally{D.on=true}
  t.hidePanel();G.mode='world';
  ok(t.SETTINGS_SECTIONS.find(x=>x.id==='interface').keys.includes('typewriter'),'Typing dialogue in Settings → Interface');
 }finally{window.requestAnimationFrame=raf;t.prefSet('typewriter',tw);t.DialogueBox.stop(false)}
});
