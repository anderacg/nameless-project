'use strict';
/* ---------- pools: things made over and over, kept and handed out again (the owner, 2026-11-29: "make it generic and profile
   first") ----------
   A thing made every frame and dropped is garbage the browser must collect, and a collection is a pause. A pool keeps such things.
   Two kinds, by how their things are let go:
     Pool(name, make, most): things that live as long as they live (a spark, an arrow). take(): one to use; give(o): back for the
       next taker; sweep(list, keep): the members of list keep(o) refuses given back, the rest kept in their order, in place (a
       filter that makes no array); drain(list): all of list given back, the list emptied. most: idle ones kept at most (the rest
       left to the collector).
     FramePool(name, make): a frame's things, all let go together (a draw list's entries, a sight's eyes). rewind() at the frame's
       start; take() then hands out the same ones in the same order every frame; nothing is given back.
   A taken thing's fields are as its last user left them: the taker sets every field it reads (make() builds it with every field
   it will ever have, so its shape never changes).
   Each counts itself (made: built so far; out: in use now; idle: waiting) and is listed by its name in Pools.all, for the tests
   and the developer's numbers (Pools.report) ---------- */
const Pools={all:new Map(),
  add(p){this.all.set(p.name,p);return p},
  report(){return [...this.all.values()].map(p=>p.name+' '+p.out+' out, '+p.idle+' idle, '+p.made+' made').join('; ')}};
class Pool{
  constructor(name,make,most=Infinity){this.name=name;this.make=make;this.most=most;this.free=[];this.made=0;this.out=0;Pools.add(this)}
  get idle(){return this.free.length}
  take(){this.out++;if(this.free.length)return this.free.pop();this.made++;return this.make()}
  give(o){this.out--;if(this.free.length<this.most)this.free.push(o)}
  sweep(list,keep){let n=0;for(let i=0;i<list.length;i++){const o=list[i];if(keep(o))list[n++]=o;else this.give(o)}list.length=n;return list}
  drain(list){for(let i=0;i<list.length;i++)this.give(list[i]);list.length=0;return list}
}
class FramePool{
  constructor(name,make){this.name=name;this.make=make;this.all=[];this.out=0;Pools.add(this)}
  get made(){return this.all.length}
  get idle(){return this.all.length-this.out}
  rewind(){this.out=0}
  take(){const a=this.all;return this.out<a.length?a[this.out++]:(a[this.out++]=this.make())}
}
