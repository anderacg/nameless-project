'use strict';
// The 3D view's context lost (gfx/world3d.js watch, lose, again; WORLD3D.lost; the review of 2026-12-20: nothing listened, and on a
// phone short of memory the view stood black till the page was loaded again): a dark screen meanwhile (only3d), the view made again on
// a new canvas when the browser gives the context back, or when it has not after a while of the page in view; the setting kept.
window.RUN=async()=>{const r=Kit.report(),t=T,W=t.World3D,Q=t.WORLD3D,until=async(f,ms=30000)=>{const t0=Date.now();while(!f()&&Date.now()-t0<ms)await new Promise(z=>setTimeout(z,50));return f()};
 const frames=()=>{const ok=W.frame();return ok?W.V.r.info.render.calls:-1},views=()=>document.querySelectorAll('#world3d').length,lose=V=>V.r.getContext().getExtension('WEBGL_lose_context');
 try{
  Kit.begin('soldier',1);Kit.world();
  W.set(true);const up=await until(()=>W.state==='ready'||W.state==='off');
  if(!up||W.state!=='ready'){r.info('no 3D view in this browser ('+W.state+'): nothing to lose');return}
  const V0=W.V,c0=frames(),X=lose(V0);
  r.ok(c0>0&&!!X,'the view up and drawing ('+c0+' draws), its context one that can be lost');
  X.loseContext();await until(()=>W.state==='lost',5000);
  r.ok(W.state==='lost'&&!W.live()&&W.frame()===false&&V0.cv.style.display==='none','lost: nothing of it drawn, the view\'s canvas hidden ('+W.state+')');
  X.restoreContext();await until(()=>W.state!=='lost',5000);
  const V1=W.V,c1=W.state==='ready'?frames():-1;
  r.ok(W.state==='ready'&&V1&&V1!==V0&&!V0.cv.isConnected&&views()===1&&c1>0,'given back: made again on a new canvas, the old one gone, one view drawing ('+c1+' draws)');
  V0.cv.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));
  r.ok(W.state==='ready'&&W.V===V1,'the old canvas no longer listened to');
  // never given back (a phone may not): made again on a new canvas once the page has been in view a while
  lose(V1).loseContext();await until(()=>W.state==='lost',5000);
  W.frame();const held=W.state==='lost';W.lostAt-=Q.lost.wait+1;const c2=W.frame()?W.V.r.info.render.calls:-1;
  r.ok(held&&W.state==='ready'&&W.V!==V1&&views()===1&&c2>0,'not given back: still held before '+Q.lost.wait+' ms, then made again on a new canvas ('+c2+' draws)');
  // turned off while lost: made again hidden, the setting kept; on again, shown
  const V2=W.V,X2=lose(V2);X2.loseContext();await until(()=>W.state==='lost',5000);
  W.set(false);X2.restoreContext();await until(()=>W.state!=='lost',5000);
  r.ok(W.state==='idle'&&!Q.on&&W.V&&W.V!==V2&&W.V.cv.style.display==='none'&&!W.live(),'turned off while lost: made again but hidden, the map in 2D ('+W.state+')');
  W.set(true);r.ok(W.state==='ready'&&W.V.cv.style.display===''&&frames()>0,'turned on again: the view shown and drawing');
 }catch(e){r.exc(e)}
 finally{try{W.set(false)}catch(e){}r.out()}
};
