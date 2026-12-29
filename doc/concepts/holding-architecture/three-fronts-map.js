'use strict'

class PassMap {
  constructor(onOrder){
    this.land=document.getElementById('land').getContext('2d')
    this.g=document.getElementById('march').getContext('2d')
    this.buttons={}
    for(const [k,[name,x,y]] of Object.entries(posts)){
      const b=document.createElement('button')
      b.style.left=x/5.4+'%'
      b.style.top=(y+4)/5.7+'%'
      b.innerHTML='<span>'+name+'<em></em></span>'
      b.onclick=()=>onOrder(k)
      this.buttons[k]=b
      document.getElementById('places').append(b)
    }
  }
  paint(style){
    if(this.style===style)return
    this.style=style
    new PassArt(this.land,style).paint()
  }
  draw(b,c){
    const g=this.g
    g.save();g.scale(2,2)
    g.clearRect(0,0,540,570)
    const color=t=>t===b.side?'#70f6db':'#ff8267'
    const route=(a,d,ink,width,dash=[])=>{
      g.beginPath();g.setLineDash(dash);g.moveTo(posts[a][1],posts[a][2]);g.lineTo(posts[d][1],posts[d][2])
      g.lineWidth=width;g.strokeStyle=ink;g.stroke();g.setLineDash([])
    }
    for(const [a,d] of links){
      const t=b.owner[a]
      route(a,d,b.owner[d]===t&&b.supply[t].has(a)&&b.supply[t].has(d)?color(t)+'96':'#fff5bb98',2,[6,5])
    }
    const path=b.path(c,c.aim)||[]
    for(let i=1;i<path.length;i++)route(path[i-1],path[i],'#ffda7a',4,[8,4])
    const grouped={}
    for(const unit of b.companies){
      if(!unit.men.length)continue
      const m=unit.move
      let [,x,y]=posts[unit.at]
      if(m){
        const [,u,v]=posts[m.to],f=m.time/m.total
        route(m.from,m.to,unit===c?'#ffe18d':color(unit.team),3,[8,5])
        x+=(u-x)*f;y+=(v-y)*f
      }
      const id=unit.at+(m?.to||'')
      const n=grouped[id]||0
      grouped[id]=n+1
      x+=([0,-1,1,-2,2,-3][n]||0)*16
      y-=m?1:14
      if(unit===c){
        g.strokeStyle='#ffdc8a';g.lineWidth=3;g.beginPath();g.ellipse(x,y+3,13,6,0,0,2*Math.PI);g.stroke()
      }
      for(let i=0;i<Math.min(unit.men.length,5);i++){
        const a=Math.round(x-7+i%3*6),d=Math.round(y-3+Math.floor(i/3)*5)
        g.fillStyle='#13202b';g.fillRect(a-1,d-3,7,10)
        g.fillStyle=color(unit.team);g.fillRect(a,d,5,5)
        g.fillStyle='#ffe7bd';g.fillRect(a,d-2,4,3)
      }
    }
    for(const [id,[name,x,y]] of Object.entries(posts)){
      const btn=this.buttons[id],t=b.owner[id],fight=b.contested.has(id)
      const n=fight||b.count[id][1-t]?b.count[id][b.side]+' / '+b.count[id][1-b.side]:b.count[id][t]||'–'
      const tag=btn.firstElementChild.firstElementChild
      if(tag.textContent!==String(n))tag.textContent=n
      const state=[t!==b.side?'enemy':'',fight?'fight':'',!b.supply[t].has(id)?'cut':'',id===c.aim?'aim':''].join(' ')
      if(btn.className!==state)btn.className=state
      btn.setAttribute('aria-label',name+' · '+(fight?'contested':t===b.side?'friendly':'enemy')+' · '+n)
      g.fillStyle='#161c24';g.fillRect(x-3,y-50,4,34)
      g.fillStyle=color(t);g.fillRect(x,y-50,17,12);g.fillRect(x,y-38,10,4)
      if(b.guards[id][t].length){
        g.fillStyle='#14242d';g.fillRect(x+14,y-32,23,18)
        g.fillStyle='#ffda87';g.font='bold 14px Arial';g.fillText('+'+b.guards[id][t].length,x+17,y-18)
      }
    }
    g.restore()
  }
}
