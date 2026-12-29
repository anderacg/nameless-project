'use strict'

const posts = {
  keep:   ['Citadel',      270, 53],
  hall:   ['Great hall',   270,164],
  forge:  ['Foundry',       83,183],
  watch:  ['Barracks',     457,183],
  market: ['Market',       270,278],
  west:   ['Ladders',       83,366],
  gate:   ['Gatehouse',    270,394],
  east:   ['Breach',       457,366],
  camp:   ['Siege camp',   270,514]
}
const links = [
  ['camp','west'],['camp','gate'],['camp','east'],
  ['west','forge'],['gate','market'],['east','watch'],
  ['forge','market'],['market','watch'],['market','hall'],
  ['forge','hall'],['watch','hall'],['hall','keep']
]
const adjacent = Object.fromEntries(Object.keys(posts).map(k=>[k,[]]))
for(const [a,b] of links){adjacent[a].push(b);adjacent[b].push(a)}
const homes=['camp','keep']
const rules={step:.25, decision:2, march:3, climb:5, claim:2, post:3, rout:24, volley:4}
const roster = [
  ['Vanguard',0,'camp',16,'gate'],['Rangers',0,'camp',11,'west'],
  ['Axes',0,'camp',13,'east'],['Archers',0,'camp',9,'gate'],
  ['Wardens',1,'gate',8],['Sentries',1,'west',7],
  ['Ironclad',1,'east',8],['Guard',1,'hall',13,'reserve'],['Bowmen',1,'market',7],['Hearthguard',1,'keep',10,'last']
]
class SiegeBattle {
  constructor(side=0){
    this.side=side
    this.time=0
    this.paused=true
    this.speed=1
    this.winner=null
    this.clock=0
    this.log=[]
    this.owner=Object.fromEntries(Object.keys(posts).map(k=>[k,k==='camp'?0:1]))
    this.companies=roster.map(([name,team,at,n,goal],id)=>({
      id,name,team,at,role:goal,men:Array.from({length:n},(_,i)=>id*100+i),
      morale:100,bows:name==='Bowmen'||name==='Archers',auto:team!==side,
      aim:at,move:null,rest:0,order:'Hold',shots:0
    }))
    this.guards=Object.fromEntries(Object.keys(posts).map(k=>[k,[[],[]]]))
    this.dead=[]
    this.commander=new SiegeCommander(this)
    this.contested=new Set()
    this.recount()
    if(!side)for(const c of this.mine)this.issue(c,c.role)
    this.note(side?'Hold the citadel. Drive the besiegers out of camp.':'Open a route to the citadel. Leave guards at junctions.')
  }
  note(s){
    this.log.unshift([Math.floor(this.time),s])
    this.log.length=Math.min(12,this.log.length)
  }
  get mine(){return this.companies.filter(c=>c.team===this.side)}
  recount(){
    this.count={}
    this.contested.clear()
    for(const [k,g] of Object.entries(this.guards))this.count[k]=g.map(a=>a.length)
    for(const c of this.companies)if(!c.move)this.count[c.at][c.team]+=c.men.length
    for(const [k,[a,b]] of Object.entries(this.count))if(a&&b)this.contested.add(k)
    this.supply=homes.map((base,t)=>{
      const reached=new Set()
      if(this.owner[base]===t&&!this.contested.has(base))reached.add(base)
      for(const k of reached)for(const n of adjacent[k]){
        if(this.owner[n]===t&&!this.contested.has(n))reached.add(n)
      }
      return reached
    })
  }
  path(c,end){
    const start=c.move?.to||c.at
    const seen=new Set([start]),q=[[start]]
    for(const path of q){
      const k=path.at(-1)
      if(k===end)return path
      for(const n of adjacent[k]){
        if(seen.has(n)||n!==end&&(this.owner[n]!==c.team||this.contested.has(n)))continue
        seen.add(n)
        q.push([...path,n])
      }
    }
    return null
  }
  issue(c,end,auto=false){
    if(this.winner!==null||!c.men.length||c.move?.retreat||c.rest>0||(!auto&&c.team!==this.side))return false
    const path=this.path(c,end)
    if(!path)return false
    c.auto=auto
    c.aim=end
    c.order=this.intent(c)
    return true
  }
  intent(c){
    if(!c.men.length)return 'Lost'
    if(c.move?.retreat)return 'Retreat'
    if(c.rest>0)return 'Rally'
    if(c.at===c.aim&&!c.move)return this.contested.has(c.at)?'Fight':'Hold'
    if(this.canFire(c))return 'Volley'
    return this.owner[c.aim]===c.team?'Support':'Attack'
  }
  canFire(c){
    return c.bows&&!c.move&&!this.contested.has(c.at)&&adjacent[c.at].includes(c.aim)&&this.count[c.aim][1-c.team]>0
  }
  canPost(c){
    const k=c.at,t=c.team
    return this.winner===null&&!c.bows&&t===this.side&&!c.move&&!c.rest&&c.men.length>0&&
      !this.contested.has(k)&&this.owner[k]===t&&(this.guards[k][t].length>0||c.men.length>=rules.post+rules.claim)
  }
  post(c,recall=false){
    if(!this.canPost(c))return false
    const k=c.at,t=c.team,g=this.guards[k][t]
    if(recall){
      if(!g.length)return false
      c.men.push(...g.splice(0))
    }else{
      if(g.length)return false
      g.push(...c.men.splice(-rules.post))
    }
    this.issue(c,k)
    this.recount()
    return true
  }
  travel(c,to,retreat=false){
    const climb=c.team===0&&c.at==='camp'&&to==='west'
    c.move={from:c.at,to,time:0,total:climb?rules.climb:rules.march,retreat}
    if(retreat){c.aim=to;c.order='Retreat'}
  }
  march(c,dt){
    if(!c.men.length)return
    if(c.move){
      const m=c.move
      if((m.time+=dt)<m.total)return
      c.at=m.to;c.move=null
      if(m.retreat){c.rest=4;c.morale=45;c.order='Rally'}
      return
    }
    if(c.rest>0){c.rest=Math.max(0,c.rest-dt);return}
    c.order=this.intent(c)
    if(c.aim===c.at||this.canFire(c))return
    if(c.men.length<rules.claim&&this.owner[c.aim]!==c.team&&!this.count[c.aim][c.team]){
      c.order='Need help'
      return
    }
    const path=this.path(c,c.aim)
    if(!path){c.aim=c.at;c.order='Hold';this.note(c.name+' halted. Route cut.');return}
    const to=path[1]
    if(this.contested.has(c.at)&&this.owner[to]!==c.team){c.order='Pinned';return}
    const crossing=this.companies.some(o=>o.team!==c.team&&o.move?.from===to&&o.move.to===c.at)
    if(crossing){c.order='Intercept';return}
    this.travel(c,to)
  }
  retreat(c){
    const exits=adjacent[c.at].filter(n=>this.owner[n]===c.team&&!this.contested.has(n)&&
      !this.companies.some(o=>o.team!==c.team&&o.move?.from===n&&o.move.to===c.at))
    const to=exits.find(n=>n===homes[c.team])||exits.find(n=>this.supply[c.team].has(n))||exits[0]
    if(!to)return false
    this.travel(c,to,true)
    this.note(c.name+' falling back to '+posts[to][0]+'.')
    return true
  }
  fight(){
    const strikes=[]
    for(const c of this.companies){
      if(!c.men.length||c.move)continue
      const supplied=this.supply[c.team].has(c.at)||adjacent[c.at].some(n=>this.supply[c.team].has(n))
      if(!this.contested.has(c.at)){
        c.morale=Math.min(100,c.morale+(supplied?5:0))
        if(this.canFire(c)&&++c.shots>=rules.volley){
          strikes.push([c.aim,1-c.team,Math.ceil(c.men.length/6)])
          c.shots=0
        }
        continue
      }
      c.morale=Math.max(0,c.morale-(supplied?3:9))
    }
    for(const k of this.contested)for(const t of [0,1]){
      const cover=this.owner[k]===t&&['hall','gate','keep'].includes(k)?1.55:1
      const bows=this.companies.filter(c=>!c.move&&c.at===k&&c.team===t&&c.bows).reduce((n,c)=>n+c.men.length,0)
      const power=(this.count[k][t]-.45*bows)*cover
      strikes.push([k,1-t,Math.max(1,Math.round(power/7))])
    }
    for(const [k,t,n] of strikes){
      const guard=this.guards[k][t]
      for(let i=0;i<n;i++){
        if(guard.length){this.dead.push(guard.pop());continue}
        const c=this.companies.filter(c=>!c.move&&c.team===t&&c.at===k&&c.men.length).sort((a,b)=>b.men.length-a.men.length)[0]
        if(!c)break
        this.dead.push(c.men.pop())
        c.morale=Math.max(0,c.morale-6)
        if(!c.men.length){c.order='Lost';this.note(c.name+' lost at '+posts[k][0]+'.')}
      }
    }
    this.recount()
    for(const c of this.companies)if(!c.move&&c.men.length&&c.morale<=rules.rout&&this.contested.has(c.at))this.retreat(c)
  }
  settle(){
    this.recount()
    for(const [k,counts] of Object.entries(this.count)){
      const t=1-this.owner[k]
      if(counts[1-t]||counts[t]<rules.claim)continue
      if(k===homes[1-t]&&!adjacent[k].some(n=>this.supply[t].has(n)))continue
      this.owner[k]=t
      this.note(posts[k][0]+(t===this.side?' secured.':' lost.'))
    }
    this.recount()
    const lost=[0,1].filter(t=>this.owner[homes[t]]!==t||!this.companies.some(c=>c.team===t&&c.men.length))
    if(!lost.length)return
    this.winner=lost.length===2?-1:1-lost[0]
    this.paused=true
    this.note(this.winner===-1?'Stalemate. Both forces broke.':this.winner===this.side?'Victory. The siege is over.':'Defeat. The enemy holds the field.')
  }
  tick(dt){
    if(this.paused||this.winner!==null)return
    this.clock+=dt*this.speed
    while(this.clock>=rules.step&&!this.paused){
      this.clock-=rules.step
      if(this.time%rules.decision===0)this.commander.think()
      this.time+=rules.step
      for(const c of this.companies)this.march(c,rules.step)
      this.recount()
      if(Number.isInteger(this.time))this.fight()
      this.settle()
    }
  }
}

class SiegeCommander {
  constructor(battle){this.b=battle}
  think(){
    const b=this.b
    for(const c of b.companies){
      if(!c.auto||c.move||!c.men.length||c.rest||b.contested.has(c.at))continue
      const t=c.team,enemy=1-t
      const threats=[]
      for(const k of Object.keys(posts)){
        const incoming=b.companies.filter(o=>o.move?.to===k&&o.team===enemy).reduce((a,o)=>a+o.men.length,0)
        const pressure=b.count[k][enemy]+incoming
        if(!pressure||b.owner[k]!==t||!b.path(c,k))continue
        const allies=b.count[k][t]+b.companies.filter(o=>o.team===t&&o.move?.to===k).reduce((a,o)=>a+o.men.length,0)
        if(pressure>=allies)threats.push([k,pressure-allies+(k===homes[t]?30:0)])
      }
      threats.sort((a,b)=>b[1]-a[1])
      let target
      if(c.bows){
        target=adjacent[c.at].filter(k=>b.count[k][enemy]).sort((a,d)=>b.count[d][enemy]-b.count[a][enemy])[0]
      }
      if(!target&&t===1&&c.role==='reserve'&&threats.length)target=threats[0][0]
      if(!target&&t===1&&c.role==='last'){
        if(b.owner.hall===0||b.contested.has('hall'))target='hall'
        else target='keep'
      }
      if(!target&&t===0){
        const lane=c.role
        const road=lane==='west'?['west','forge']:lane==='east'?['east','watch']:['gate','market']
        const plan=[...road,'hall','keep']
        target=plan.find(k=>b.owner[k]!==t&&b.path(c,k))
        if(!target&&threats.length)target=threats[0][0]
        if(!target)target=Object.keys(posts).find(k=>b.owner[k]!==t&&b.path(c,k))
      }
      if(!target&&t===1){
        const near=adjacent[c.at].filter(k=>b.owner[k]===enemy)
        target=near.find(k=>k!=='camp'&&b.count[k][enemy]<c.men.length*.7)
        if(!target&&c.role==='reserve'&&c.at!=='hall'&&b.owner.hall===t&&b.path(c,'hall'))target='hall'
        if(!target&&c.bows&&threats.length)target=adjacent[threats[0][0]].find(k=>b.owner[k]===t&&b.path(c,k))
        if(!target&&!c.bows&&near.includes('camp')&&b.count.camp[0]<c.men.length*.55&&b.time>=10)target='camp'
      }
      if(target&&target!==c.aim&&b.issue(c,target,true)){
        const reason=b.owner[target]===t?' reinforcing ':t?' counterattacking ':' advancing on '
        b.note(c.name+reason+posts[target][0]+'.')
      }else if(!target&&t===1&&c.aim!==c.at)b.issue(c,c.at,true)
    }
  }
}

if(typeof module!=='undefined')module.exports={SiegeBattle,posts,adjacent,roster}
