'use strict';
/* ---------- the dialogue box: a talk shown as in an RPG (doc/DIALOGUE_DESIGN.md §11; the owner, 2026-12-04: "i want it to be like
   rpg game where the dialogue is show in below box with selectable choice alongside at its right") ----------
   A talk (story/conversation.js Conversation#view) or a story's page with someone speaking (story/choice.js ChoicePage, page.who)
   drawn as a box along the bottom of the screen, the world in sight above it:
   - on its left the speaker's portrait (Speaker#art: their painting, TALK_ART; none: their sprite, TALK_PIC), how they stand with
     you under it (tag);
   - in its middle their name and standing (the plate; the i opens their facts card: what else stands on the page), then their
     words: the last exchange only, your choice above their answer (echo), the whole talk in the Log;
   - down its right your choices, numbered 1-9; a page's other buttons under them;
   - under both the strip (nav: Back on the left, the Log, the way out on the right; Esc follows it).
   Words come as spoken (DIALOGUE_BOX.cps; Settings → Interface → Typing dialogue): a tap on them, Space or Enter shows the rest;
   more than the box holds, pages (▼ and 1/2: a tap goes on). On the map the camera eases so you and the one you talk with stand
   above the box (render.js: DialogueBox.camAt), a gold ring round them (DialogueBox.mark). Presentation only: what is said and
   what each choice does are the talk's own. DIALOGUE_BOX.on false: the talk's old window. ---------- */
class DialogueBox{
  static state={key:null,info:false,log:false};static picked=null;static typing=false;static raf=0;
  static on(){return DIALOGUE_BOX.on&&typeof document!=='undefined'}
  static shown(){return !ov.hidden&&panel.classList.contains('talkbox')}
  /* v: {key (who the talk is with: its state (facts card, Log) kept while it is), head {pic, art (a painting), name, sub, tag
     [word, class]}, lines [{html (its markup), old (said before the last exchange), you}] (or said: their markup, a story page's:
     its exchange, the last of it shown, then its text), lead (shown over the words), body (the
     page's own markup: its buttons with the choices, its words behind the i, or under the words: under), info (facts: behind the
     i), rows (the choices' markup), back, close} */
  static show(v){const st=this.state;if(st.key!==v.key)Object.assign(st,{key:v.key,info:false,log:false});v.lines??=[];
    const fresh=v.lines.filter(l=>!l.old),echo=this.picked&&this.picked.key===v.key&&fresh.length&&!fresh.some(l=>l.you)?this.picked.label:null;this.picked=null;
    const {btns,rest}=this.split(v.body||''),H=v.head,tag=H.tag,info0=(v.info||'')+(v.under?'':rest),info=info0.trim()?'<p class="tbx-info-h"><b>'+htmlText(H.name)+'</b>'+(H.sub?' '+H.sub:'')+'</p>'+info0:'';
    const h='<div class="tbx'+(st.log?' log':'')+'">'+
      '<div class="talk-head tbx-head"><div class="tbx-pic">'+(H.pic?'<img class="talk-pic'+(H.art?' art':'')+'" src="'+H.pic+'" alt="">':'')+(tag?'<span class="tbx-tag '+(tag[1]||'')+'">'+tag[0]+'</span>':'')+'</div>'+
      '<div class="talk-who tbx-plate"><h2>'+htmlText(H.name)+'</h2>'+(H.sub?'<span class="muted tbx-sub">'+H.sub+'</span>':'')+
      (info.trim()?'<button class="tbx-i" type="button" data-act="tbx-info" title="What you know" aria-label="What you know" aria-expanded="'+st.info+'">i</button>':'')+'</div></div>'+
      '<div class="tbx-text" tabindex="-1">'+(v.lead||'')+(echo?'<p class="tbx-echo"><b>'+htmlText(heroName()||'You')+'</b> '+echo+'</p>':'')+
      (v.said??'')+(v.lines.length?'<div class="talk-lines">'+v.lines.map(l=>l.old?l.html.replace(/^<(\w+) class="/,'<$1 class="old '):l.html).join('')+'</div>':'')+(v.under?'<div class="tbx-under">'+rest+'</div>':'')+'</div>'+
      '<span class="tbx-more" aria-hidden="true"></span>'+
      '<div class="tbx-rows">'+(v.rows||'')+(btns?'<div class="tbx-extra">'+btns+'</div>':'')+'</div>'+
      (info.trim()?'<div class="tbx-info"'+(st.info?'':' hidden')+'>'+info+'</div>':'')+'</div>'+nav(v.back||null,v.close);
    showPanel(h);panel.classList.add('talkbox');
    // (a story page's exchange: what was said before its last choice is the Log's)
    const ex=[...panel.querySelectorAll('.tbx-text .pg-talk>*')],lt=ex.map(e=>e.classList.contains('talk-told')).lastIndexOf(true),cut=lt>0&&ex[lt-1].classList.contains('you')?lt-1:lt;ex.slice(0,Math.max(0,cut)).forEach(e=>e.classList.add('old'));
    // (the strip's Log: after Back, before the way out)
    const bar=panel.querySelector('.tbx ~ .nav'),g=bar&&bar.querySelector('.grow'),old=v.lines.some(l=>l.old)||cut>0;
    if(g)g.insertAdjacentHTML('beforebegin','<button class="btn tbx-log" type="button" data-act="tbx-log" aria-pressed="'+st.log+'"'+(old?'':' disabled title="Nothing said before this"')+'>Log</button>');
    panel.querySelectorAll('.tbx-rows .talk-r').forEach(b=>{if(!b.title)b.title=b.textContent.replace(/^\d/,'').trim()});// (a choice cut short: all of it in its tip)
    panel.querySelector('.tbx-rows button:not([disabled])')?.focus({preventScroll:true});// (the first choice lit, not the i)
    const t=panel.querySelector('.tbx-text');if(st.log)t.scrollTop=t.scrollHeight;
    this.type(st.log?[]:[...t.querySelectorAll('.talk-lines>:not(.old),.tbx-under')]);this.lift=null}
  // (a page's own markup parted: its buttons (to stand with the choices) and the rest (its words))
  static split(html){if(!html)return {btns:'',rest:''};const T=document.createElement('template');T.innerHTML=html;const bs=[...T.content.querySelectorAll('button')];
    const btns=bs.map(b=>b.outerHTML).join('');bs.forEach(b=>b.remove());T.content.querySelectorAll('.btns,.rkacts').forEach(e=>{if(!e.children.length)e.remove()});
    const d=document.createElement('div');d.appendChild(T.content);return {btns,rest:d.textContent.trim()?d.innerHTML:''}}
  /* ---- words as spoken: the new lines' letters shown one by one (a highlight over the rest, its colour none: CSS ::highlight; the
     page's text itself untouched), DIALOGUE_BOX.cps a second; none where the browser has no highlights, or the setting is off */
  static type(els){this.stop(false);if(!prefGet('typewriter')||!els.length||typeof CSS==='undefined'||!CSS.highlights||typeof Highlight==='undefined'){this.pages();return}
    const nodes=[];for(const e of els){const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))if(n.data.length)nodes.push(n)}
    const total=nodes.reduce((s,n)=>s+n.data.length,0);if(!total){this.pages();return}
    const last=nodes[nodes.length-1],t0=performance.now(),H=new Highlight();CSS.highlights.set('tbx-unsaid',H);this.typing=true;
    const step=()=>{const k=Math.floor((performance.now()-t0)/1000*DIALOGUE_BOX.cps);if(k>=total||!this.shown()||!last.isConnected)return this.stop();
      let i=0,c=k;while(c>=nodes[i].data.length){c-=nodes[i].data.length;i++}
      const r=new Range();r.setStart(nodes[i],c);r.setEnd(last,last.data.length);H.clear();H.add(r);this.raf=requestAnimationFrame(step)};
    step()}
  // (all of it shown at once: a tap, Space or Enter; or done)
  static stop(pages=true){cancelAnimationFrame(this.raf);this.typing=false;if(typeof CSS!=='undefined')CSS.highlights?.delete('tbx-unsaid');if(pages)this.pages()}
  // (the words' pages: how many the box holds them in, which is shown; ▼ while more are below)
  static pages(){const t=this.shown()&&panel.querySelector('.tbx-text'),m=panel.querySelector('.tbx-more');if(!t||!m)return;
    const h=t.clientHeight,n=h?Math.max(1,Math.ceil((t.scrollHeight-4)/h)):1,i=Math.min(n,Math.round(t.scrollTop/Math.max(1,h))+1);
    const more=n>1&&i<n&&!this.state.log;m.textContent=n>1&&!this.state.log?(i<n?'▼ ':'')+i+'/'+n:'';m.classList.toggle('on',more);t.classList.toggle('more',more)}
  // (a tap on the words: all of them now, else the next page: from the first line not wholly in sight; a line taller than the box, by
  // the box less a line)
  static tap(){if(this.typing)return this.stop();const t=panel.querySelector('.tbx-text');if(!t||this.state.log||t.scrollTop+t.clientHeight>=t.scrollHeight-4)return;
    const box=t.getBoundingClientRect(),cut=[...t.querySelectorAll('.talk-lines>:not(.old),.tbx-under,.tbx-echo,.tbx-facts>*')].find(e=>{const r=e.getBoundingClientRect();return r.height&&r.bottom>box.bottom+1}),
      top=cut?cut.getBoundingClientRect().top-box.top:0,lh=parseFloat(getComputedStyle(t).lineHeight)||20;
    t.scrollTop+=top>lh?top:t.clientHeight-lh;this.pages()}
  // (a key on the box: Space or Enter while the words come, all of them; arrows, the choice lit; Esc, the facts card or the Log first)
  static key(e){if(!this.shown())return false;const k=e.key;
    if(this.typing&&(k===' '||k==='Enter')){this.stop();return true}
    if(k==='Escape'&&(this.state.info||this.state.log)){this.toggle(this.state.info?'info':'log',false);return true}
    if(k==='ArrowDown'||k==='ArrowUp'){const bs=[...panel.querySelectorAll('.tbx-rows button:not([disabled])')];if(!bs.length)return false;
      const i=bs.indexOf(document.activeElement),n=bs.length;bs[i<0?0:(i+(k==='ArrowDown'?1:-1)+n)%n].focus();return true}
    return false}
  // (the facts card or the Log, open or shut)
  static toggle(what,v){const st=this.state;st[what]=v??!st[what];
    if(what==='info'){const c=panel.querySelector('.tbx-info'),b=panel.querySelector('.tbx-i');if(c)c.hidden=!st.info;if(b)b.setAttribute('aria-expanded',String(st.info));return}
    const x=panel.querySelector('.tbx'),b=panel.querySelector('.tbx-log'),t=panel.querySelector('.tbx-text');if(x)x.classList.toggle('log',st.log);if(b)b.setAttribute('aria-pressed',String(st.log));
    if(t){this.stop(false);t.scrollTop=st.log?t.scrollHeight:0}this.pages()}
  // ---- the map round it: where the camera looks (you and the one you talk with, above the box), the ring round them
  static who(){return this.shown()&&G.mode==='dialog'&&!B&&G.enc?.kind==='lord'&&G.enc.ref&&!G.enc.ref.inside?G.enc.ref:null}
  // (the camera's point: between you and them, lowered by the share of the screen the box covers, so both stand above it)
  static camAt(px,py){if(!this.shown()||B)return null;const o=this.who(),x=o?(px+o.x)/2:px,y=o?(py+o.y)/2:py;
    if(this.lift==null){const s=document.getElementById('screen')||document.querySelector('.screen'),r=s?.getBoundingClientRect(),top=panel.getBoundingClientRect().top;
      this.lift=r&&r.height?clamp(.5-(top-r.top)/r.height/2,0,DIALOGUE_BOX.lift):0}
    return {x,y:y+this.lift*VH}}
  static mark(cam){const o=this.who();if(!o||typeof wuiTargetAt!=='function')return;const a=wuiTargetAt(o,cam),r=a.rx+DIALOGUE_BOX.ring;
    ctx.save();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(a.x,a.y,r+1,r*.55+1,0,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='#e2bd68';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(a.x,a.y,r,r*.55,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
}
// the box's own actions: its facts card and its Log; a choice pressed, its words kept to be echoed over the answer
onAct('tbx-',a=>{if(!DialogueBox.shown())return;if(a==='tbx-info')DialogueBox.toggle('info');if(a==='tbx-log')DialogueBox.toggle('log')});
if(typeof document!=='undefined'){
  panel.addEventListener('click',e=>{if(!DialogueBox.shown())return;const r=e.target.closest('.tbx-rows button:not([disabled])');
    if(r){const l=r.querySelector('.talk-l,.rka-t>b')||r,c=l.cloneNode(true);c.querySelectorAll('.talk-odds').forEach(x=>x.remove());
      if(r.dataset.act!=='talk-topic')DialogueBox.picked={key:DialogueBox.state.key,label:htmlText(c.textContent.trim())};return}
    if(e.target.closest('.tbx-text'))DialogueBox.tap()},true);
  panel.addEventListener('scroll',e=>{if(e.target.classList?.contains('tbx-text'))DialogueBox.pages()},true);
  addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(typeof Dice!=='undefined'&&Dice.el||typeof Knack!=='undefined'&&Knack.now)return;if(DialogueBox.key(e)){e.preventDefault();e.stopPropagation()}},true);
  addEventListener('resize',()=>{DialogueBox.lift=null;DialogueBox.pages()});
}
