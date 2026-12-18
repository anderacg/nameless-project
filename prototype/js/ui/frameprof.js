'use strict';
/* ---------- frame timings (the owner, 2026-11-03, after a code review: measure before optimising, and on the phone itself): off
   by default; on (Settings → Developer tools, or perf in the console), a small readout at the top of the screen, made again every
   FRAMEPROF.every s: a frame's update (the simulation: updateWorld, updateBattle) and draw (frame) ms, their median (one spike
   does not make the rest look slow) and worst over the last FRAMEPROF.win s, the frames a second of those asked (Settings → Graphics
   "Frame rate") and the slow ones (update, draw and background work over FRAMEPROF.slow ms), the ms between one frame and the next
   (what the screen got: the work above is the script's alone, none of the graphics chip's), the 30 held if it is (core/time.js
   Time.note), and the FRAMEPROF.top
   systems costing most (core/systems.js, each one timed as it runs: frame, hour and day; ms a frame on average, its worst).
   The 3D view's frame in its parts among them (gfx/world3d.js World3D timed: "3D figures", "3D picture drawn"…, and "3D pictures
   sent", each picture handed to the graphics chip, which is within "3D picture drawn").
   Its hook (Systems.timer) is set only while it is on: off, nothing is timed and nothing changes. Not saved ---------- */
const FRAMEPROF={on:false,win:5,slow:33,top:10,every:.5};
const FrameProf={rows:[],sys:new Map(),el:null,shown:0,
  // (a system's run, timed: Systems.timer while on)
  time(name,f){const a=performance.now();try{return f()}finally{const s=this.sys.get(name)||[];s.push([a,performance.now()-a]);if(s.length===1)this.sys.set(name,s)}},
  // (each frame of the loop: main.js)
  frame(upd,draw,background=0){const t=performance.now(),cut=t-FRAMEPROF.win*1000;this.rows.push([t,upd,draw,background]);while(this.rows[0][0]<cut)this.rows.shift();
    for(const [k,s] of this.sys){while(s.length&&s[0][0]<cut)s.shift();if(!s.length)this.sys.delete(k)}
    if(t-this.shown>=FRAMEPROF.every*1000){this.shown=t;this.show()}},
  // (the readout: its lines)
  lines(){const R=this.rows,n=Math.max(1,R.length),avg=i=>{const v=R.map(r=>r[i]).sort((a,b)=>a-b);return v.length?v[v.length>>1]:0},max=i=>Math.max(0,...R.map(r=>r[i])),f=x=>x.toFixed(1);
    const gap=R.slice(1).map((r,i)=>r[0]-R[i][0]).sort((a,b)=>a-b),held=Time.note();
    const span=R.length>1?(R[R.length-1][0]-R[0][0])/1000:1,slow=R.filter(r=>r[1]+r[2]+(r[3]||0)>FRAMEPROF.slow).length;
    const top=[...this.sys].map(([k,s])=>[k,s.reduce((a,x)=>a+x[1],0)/n,Math.max(...s.map(x=>x[1]))]).sort((a,b)=>b[1]-a[1]).slice(0,FRAMEPROF.top);
    return ['update '+f(avg(1))+' / '+f(max(1))+' ms, draw '+f(avg(2))+' / '+f(max(2))+' ms (median / worst)',
      'background '+f(avg(3))+' / '+f(max(3))+' ms (median / worst)',
      Math.round((R.length-1)/Math.max(.001,span))+' frames a second of '+RENDER.fps+' asked'+(RENDER.hold?' (adaptive)':'')+', '+slow+' slow (over '+FRAMEPROF.slow+' ms) in '+FRAMEPROF.win+' s',
      ...(gap.length?['between frames '+f(gap[gap.length>>1])+' / '+f(gap[gap.length-1])+' ms (median / worst)']:[]),...(held?[held]:[]),
      ...(typeof World3D!=='undefined'&&World3D.note()?[World3D.note()]:[]),...top.map(([k,a,m])=>k+': '+a.toFixed(2)+' ms a frame, worst '+f(m))]},
  show(){if(!this.el){this.el=document.createElement('div');this.el.className='frameprof';this.el.setAttribute('aria-hidden','true');document.body.appendChild(this.el)}this.el.textContent=this.lines().join('\n')},
  toggle(on=!FRAMEPROF.on){FRAMEPROF.on=!!on;Systems.timer=on?(name,f)=>this.time(name,f):null;this.rows=[];this.sys.clear();if(!on&&this.el){this.el.remove();this.el=null}return on?'Frame timings on.':'Frame timings off.'}};
