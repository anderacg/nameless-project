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
    this.paint()
  }
  paint(){
    const g=this.land
    let state=631
    const rand=n=>{state=state*16807%2147483647;return Math.floor(state/2147483647*n)}
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
    const line=(x,y,u,v,c,w)=>{
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
    }
    rect(0,0,540,570,'#121d27')
    for(let i=0;i<1150;i++){
      const x=rand(555),y=rand(550),v=rand(28)+6
      rect(x-v,y-v,v+8,v+12,'#0d1724')
      rect(x-v,y-v,v+5,v+4,['#25323e','#303944','#202d39'][rand(3)])
      rect(x-v,y-v,v+1,3,'#414750')
    }
    for(let y=40;y<570;y+=4){
      const d=rand(9)+Math.max(0,178-y*1.18)
      rect(d,y,Math.round(540-2*d),4,y>388?'#485440':'#42434a')
    }
    for(let i=0;i<5500;i++){
      const x=rand(540),y=rand(570)
      if(y<380&&Math.abs(x-270)>y*1.16+75)continue
      rect(x,y,rand(6)+1,rand(4)+1,rand(2)?'#141a233d':'#f7d28a19')
    }
    for(const [k,n] of links){
      const [,x,y]=posts[k],[,u,v]=posts[n]
      line(x,y,u,v,'#27232a',23)
      line(x,y,u,v,'#79695a',18)
      line(x,y,u,v,'#a999785c',13)
      for(let i=0;i<60;i++){
        const f=rand(100)/100
        rect(x+f*(u-x)-7+rand(14),y+f*(v-y)-6+rand(12),4,3,'#1b222742')
      }
    }
    const wall=(x,y,w)=>{
      rect(x,y-16,w,27,'#252633')
      for(let j=0;j<4;j++)for(let i=0;i<w-10;i+=11)
        rect(x+i+(j%2)*4,y-17+j*6,10,5,['#767179','#605e69','#898285'][rand(3)])
      rect(x,y-20,w,5,'#b1a799')
      for(let i=0;i<w;i+=13){rect(x+i,y-27,8,9,'#66626d');rect(x+i,y-27,8,3,'#c4b7a3')}
    }
    const tower=(x,y,h)=>{
      rect(x-13,y-h,26,h,'#212433')
      for(let i=0;i<h-4;i+=5){
        rect(x-11,y-h+i,21,4,'#837876')
        rect(x+3,y-h+i,8,4,'#514f5b')
        rect(x-9,y-h+i,4,4,'#a29686')
      }
      rect(x-15,y-h-3,30,7,'#544b54')
      rect(x-15,y-h-4,30,3,'#d4c5a7')
      for(let d=-1;d<=1;d++)rect(x+11*d-3,y-h-10,6,7,'#beb096')
      rect(x-3,y-h+7,5,10,'#1c2030')
    }
    const hut=(x,y,c)=>{
      rect(x-15,y-19,34,24,'#201c24')
      rect(x-14,y-19,29,20,'#bc9767')
      rect(x-2,y-13,9,14,'#442e29')
      rect(x-10,y-11,4,6,'#ffe49c')
      for(let i=0;i<7;i++){
        rect(x-18+i*2,y-15-i*3,36-i*4,4,c)
        rect(x+2,y-15-i*3,16-i*2,4,'#19152354')
        rect(x-18+i*2,y-16-i*3,21-i*2,1,'#ffdfab81')
      }
    }
    for(const x of [28,335])wall(x,366,80)
    wall(102,366,137);wall(301,366,141);wall(479,366,41)
    for(const x of [28,160,234,306,386,512])tower(x,371,39)
    for(let i=0;i<30;i++)rect(433+rand(60),348+rand(26),4+rand(9),4+rand(5),i%2?'#aa9c92':'#57515a')
    for(const x of [66,81])rect(x,336,4,40,'#ae7542')
    for(let i=0;i<8;i++)rect(66,338+i*5,18,2,'#e2b96d')
    for(const x of [34,103,382,459])for(let i=0;i<2;i++)hut(x+rand(15),254+i*42,i?'#964c34':'#596975')
    for(const [k,[,x,y]] of Object.entries(posts)){
      rect(x-40,y-19,80,32,'#1c222da1')
      if(k==='camp'){
        for(const d of [-63,-25,19,57]){
          for(let i=0;i<12;i++){
            rect(x+d-19+i*1.45,y-8-3*i,38-i*3,4,'#d0b185')
            rect(x+d,y-8-3*i,19-i*1.5,4,'#915f46')
          }
          rect(x+d-3,y-19,7,13,'#4c3836')
        }
      }else if(k==='hall'||k==='keep'||k==='gate'){
        wall(x-40,y,80)
        for(const d of [-38,38])tower(x+d,y,36)
        rect(x-12,y-20,24,22,'#211d28')
        rect(x-8,y-24,16,6,'#211d28')
        if(k!=='gate')hut(x,y-12,'#37716b')
      }else if(k!=='east'&&k!=='west'){
        for(const d of [-24,6,32])hut(x+d,y-1,k==='forge'?'#9d492e':k==='market'?'#a88136':'#416275')
      }
    }
    for(let i=0;i<210;i++){
      const x=rand(540),y=rand(568)
      if(y<400||Math.abs(x-270)<218-(y-400)*.75)continue
      rect(x-2,y,4,6,'#423022')
      for(let j=0;j<5;j++)rect(x-9+j*2,y-4-j*4,19-j*4,6,['#1b3331','#284336','#335539','#507046','#749052'][j])
    }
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
