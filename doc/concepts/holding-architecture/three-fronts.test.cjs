'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const {SiegeBattle,roster,adjacent}=require('./three-fronts.js')

function checkRoster(b){
  const ids=[...b.dead,...b.companies.flatMap(c=>c.men),...Object.values(b.guards).flat(2)]
  assert.equal(ids.length,roster.reduce((sum,r)=>sum+r[3],0))
  assert.equal(new Set(ids).size,ids.length)
  for(const c of b.companies)if(c.move)assert(adjacent[c.move.from].includes(c.move.to))
}
function run(b,seconds){
  b.paused=false
  for(let i=0;i<seconds*4&&!b.paused;i++){
    b.tick(.25)
    checkRoster(b)
  }
}
test('three approaches run on one clock and the gate draws a reserve',()=>{
  const b=new SiegeBattle()
  b.tick(4)
  assert.equal(b.time,0)
  run(b,2.5)
  assert.deepEqual(b.mine.slice(0,3).map(c=>c.move.to),['gate','west','east'])
  assert.equal(b.mine[3].at,'camp')
  assert.equal(b.companies.find(c=>c.role==='reserve').aim,'gate')
  run(b,3)
  assert.equal(b.contested.size,3)
})
test('the reserve responds to a different front and cannot be duplicated',()=>{
  const b=new SiegeBattle()
  for(const c of b.mine)b.issue(c,'east')
  run(b,2.5)
  const guard=b.companies.find(c=>c.role==='reserve')
  assert.equal(guard.aim,'east')
  assert.equal(b.count.hall[1],0)
  assert(!b.issue(guard,'keep'))
})
test('guards transfer existing soldiers and cannot be recalled from elsewhere',()=>{
  const b=new SiegeBattle()
  const [v,r,,a]=b.mine
  assert(b.post(v));assert.equal(v.men.length,13)
  assert(!b.post(v));assert(!b.post(a,true))
  assert(b.post(r,true));assert.equal(r.men.length,14)
  assert(b.post(v));b.issue(v,'west');run(b,2)
  assert(!b.post(v,true));assert.equal(b.guards.camp[0].length,3)
})
test('an isolated army cannot capture the citadel and a contested post cannot relay supply',()=>{
  const b=new SiegeBattle()
  const [v,r]=b.mine
  assert(!b.issue(v,'keep'))
  b.owner.hall=0
  for(const c of b.companies)if(c.team===1)c.at='west'
  v.at='keep';b.settle()
  assert.equal(b.owner.keep,1)
  b.owner.gate=b.owner.market=0
  b.companies[4].at='gate';r.at='gate';b.settle()
  assert(!b.supply[0].has('hall'))
  b.companies[4].at='west';b.settle()
  assert.equal(b.winner,0)
})
test('one survivor cannot claim a post and manual orders release a captain',()=>{
  const b=new SiegeBattle()
  const [v]=b.mine
  v.auto=true
  assert(b.issue(v,'west'));assert(!v.auto)
  b.dead.push(...v.men.splice(1));v.at='forge'
  b.settle()
  assert.equal(b.owner.forge,1)
  checkRoster(b)
})
test('leaving camp open allows a defender sortie to win',()=>{
  const b=new SiegeBattle()
  for(const c of b.mine)b.issue(c,'gate')
  run(b,30)
  assert.equal(b.winner,1);assert.equal(b.owner.camp,1)
})
test('reinforcing the hall and then delegating can save the city',()=>{
  const b=new SiegeBattle(1)
  for(const c of b.mine.slice(3))b.issue(c,'hall')
  run(b,14)
  for(const c of b.mine)c.auto=true
  run(b,60)
  assert.equal(b.winner,1)
})
test('a split assault can win with no reinforcements or duplicate casualties',()=>{
  const b=new SiegeBattle()
  for(const c of b.mine)c.auto=true
  run(b,60)
  assert.equal(b.winner,0);assert(b.dead.length>0)
  const t=b.time
  b.tick(1);assert.equal(b.time,t)
})
