'use strict'
;(()=>{
const $=id=>document.getElementById(id)
const bind=(id,fn)=>$(id).onclick=()=>{fn();render()}
const set=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
const press=(el,yes)=>el.setAttribute('aria-pressed',String(!!yes))
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
let game,chosen,nextSide,last=0,started=false,feedback='',until=0
const map=new PassMap(k=>{
  if(game.winner!==null)return
  if(game.issue(chosen,k)){
    tell(chosen.name+' · '+chosen.order+' · '+posts[k][0]+(game.paused?' · queued':''))
  }else tell(!chosen.men.length?'Choose a surviving company.':chosen.rest||chosen.move?.retreat?'Wait for this company to rally.':'Route blocked. Secure an adjacent post first.')
  render()
})
function materials(){
  const bar=$('materials'),picker=$('material')
  const requested=new URLSearchParams(location.search).get('style')
  const initial=Object.hasOwn(passMaterials,requested)?requested:'highland'
  const choose=style=>{
    picker.value=style
    map.paint(style)
    for(const btn of bar.children)press(btn,btn.dataset.style===style)
  }
  for(const [style,palette] of Object.entries(passMaterials)){
    picker.add(new Option(palette.name,style))
    const btn=document.createElement('button')
    btn.dataset.style=style
    btn.textContent=palette.name
    btn.style.setProperty('--roof',palette.roof[4])
    btn.style.setProperty('--stone',palette.stone[4])
    btn.onclick=()=>choose(style)
    bar.append(btn)
  }
  picker.onchange=()=>choose(picker.value)
  choose(initial)
}
materials()
function tell(s){feedback=s;until=performance.now()+3000}
function select(c){
  chosen=c
  tell('Tap a post to send '+c.name+'.')
}
function init(side){
  game=new SiegeBattle(side)
  started=false
  chosen=game.mine[0];feedback=''
  $('roster').replaceChildren()
  $('roster').classList.toggle('defense',!!side)
  for(const c of game.mine){
    const btn=document.createElement('button')
    btn.innerHTML='<span>'+c.name+'<strong></strong></span><label></label><u></u>'
    btn.onclick=()=>{select(c);render()}
    $('roster').append(btn)
  }
  set('role',side?'GARRISON':'BESIEGERS')
  set('goal',side?'Protect the citadel. Take the siege camp or defeat all four attacking companies.':'Take the citadel with a supply line back to camp, or defeat all six defending companies.')
  set('tip','Green posts are yours. Red posts belong to the enemy. Contested counts show your troops first. Tap a company, then a post.')
  press($('attack'),!side);press($('defend'),side)
}
function reset(side){
  nextSide=side
  if(!started||game.winner!==null){init(side);return}
  set('question',side===game.side?'Restart this siege?':'Switch sides?')
  $('confirm').showModal()
}
function render(){
  const b=game,c=chosen,t=b.side,ended=b.winner!==null
  const sides=[0,1].map(n=>b.companies.reduce((a,x)=>a+(x.team===n?x.men.length:0),0)+Object.values(b.guards).reduce((a,g)=>a+g[n].length,0))
  set('friends','You '+sides[t]);set('foes','Foe '+sides[1-t])
  set('losses',roster.reduce((a,r)=>a+(r[1]===t?r[3]:0),0)-sides[t]+' lost')
  set('clock',ended?b.winner===-1?'Draw':b.winner===t?'Victory':'Defeat':(b.paused?'Paused · ':'Live · ')+clock(b.time))
  set('play',ended?'Play again':!started?'Start siege':b.paused?'Resume':'Pause')
  set('speed',b.speed+'×')
  set('news',!ended&&feedback&&performance.now()<until?feedback:b.log[0][1])
  const active=b.mine.filter(o=>o.men.length)
  const all=active.length>0&&active.every(o=>o.auto)
  press($('delegate'),all)
  set('delegate',all?'Manual all':'Auto all')
  for(const [i,u] of b.mine.entries()){
    const btn=$('roster').children[i]
    btn.disabled=!u.men.length
    press(btn,c===u)
    btn.querySelector('strong').textContent=u.men.length
    btn.querySelector('label').textContent=(u.auto?'AI · ':'')+(u.move?u.move.retreat?'Flee':'March':u.order)
    btn.querySelector('u').style.width=u.morale+'%'
  }
  const k=c.aim
  const desc=c.men.length?c.name+' · '+posts[k][0]+' · '+Math.round(c.morale)+'% morale':'Company lost. Select another.'
  set('selection',desc)
  if(c.order==='Need help')set('selection',c.name+' needs a second soldier to take the post.')
  const guards=b.guards[c.at][t].length
  set('guard',guards?'Recall '+guards:'Post 3')
  const busy=ended||!c.men.length||!!c.rest||!!c.move?.retreat
  $('guard').disabled=!b.canPost(c)
  $('hold').disabled=$('auto').disabled=busy
  $('speed').disabled=$('delegate').disabled=ended
  press($('auto'),c.auto)
  set('auto',c.auto?'AI on':'Captain')
  if($('log').lastEntry!==b.log[0]){
    $('log').lastEntry=b.log[0]
    $('log').replaceChildren(...b.log.slice(0,5).map(([time,s])=>{
      const li=document.createElement('li'),at=document.createElement('time')
      at.textContent=clock(time);li.append(at,s);return li
    }))
  }
  map.draw(b,c)
}
bind('attack',()=>reset(0))
bind('defend',()=>reset(1))
bind('reset',()=>reset(game.side))
bind('cancel',()=>$('confirm').close())
bind('restart',()=>{$('confirm').close();init(nextSide)})
bind('help',()=>$('guide').showModal())
bind('close',()=>$('guide').close())
bind('play',()=>{
  if(game.winner!==null){init(game.side);return}
  started=true;feedback='';game.paused=!game.paused
})
bind('speed',()=>game.speed=game.speed===1?2:game.speed===2?0.5:1)
bind('hold',()=>{game.issue(chosen,chosen.move?.to||chosen.at);tell(chosen.name+' holding at '+posts[chosen.aim][0]+'.')})
bind('guard',()=>{
  const recall=!!game.guards[chosen.at][game.side].length
  if(game.post(chosen,recall))tell(recall?'Guards rejoined '+chosen.name+'.':'Three soldiers stay at '+posts[chosen.at][0]+'.')
})
bind('auto',()=>{chosen.auto=!chosen.auto;tell(chosen.name+(chosen.auto?' delegated.':' under your command.'))})
bind('delegate',()=>{
  const enable=game.mine.some(c=>c.men.length&&!c.auto)
  for(const c of game.mine)c.auto=enable
  tell(enable?'Captains command all companies.':'You command every company.')
})
document.addEventListener('visibilitychange',()=>{if(document.hidden){game.paused=true;render()}})
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.repeat)return
  if(e.code==='Space'){e.preventDefault();$('play').click()}
  if(/^[1-6]$/.test(e.key))$('roster').children[+e.key-1]?.click()
})
function frame(now){
  const dt=Math.min(.15,(now-last)/1000)
  last=now
  if(!document.querySelector('dialog[open]')&&!game.paused){
    const before=game.time
    game.tick(dt)
    if(before!==game.time)render()
  }
  if(feedback&&now>until){feedback='';render()}
  requestAnimationFrame(frame)
}
init(0)
render()
requestAnimationFrame(frame)
})()
