'use strict';
// The shared parts the HUD and the drawing reuse (refactor, the owner, 2026-12-02: "Can you revisit the code a refactor potential
// fragmented codes into reusable classes or fucntions?"): grown (gfx/sprites.js: a scratch canvas at least so big, kept while it is),
// and in ui/ui.js Relayout (laid again when a part changes size), shownBox, boxIn (a part's box from its layer's corner) and Drawers
// (a bar's drawers, one open at a time).
Kit.suite(({ok})=>{
 const t=T;
 // ---- grown: kept while big enough, else a new one as big as both, least px a side at the least; make's own
 {const a=t.grown(null,10,20,64),b=t.grown(a,30,40,64),c=t.grown(b,100,8),made=[];const d=t.grown(c,120,8,0,(w,h)=>{made.push([w,h]);return t.mkg(w,h)});
  ok(a.width===64&&a.height===64&&b===a&&c!==b&&c.width===100&&c.height===64&&d.width===120&&made.length===1&&made[0][1]===64,'grown: made at 64 a side, kept while big enough, then as big as both; make\'s own canvas')}
 // ---- boxIn and shownBox
 const host=document.createElement('div');host.style.cssText='position:fixed;left:30px;top:40px;width:200px;height:100px';document.body.appendChild(host);
 try{
  const e=document.createElement('div');e.style.cssText='position:absolute;left:12px;top:7px;width:50px;height:20px';host.appendChild(e);
  {const b=t.boxIn(e,host);ok(b.left===12&&b.top===7&&b.right===62&&b.bottom===27&&b.width===50&&b.height===20,'boxIn: a part\'s box from its layer\'s corner ('+[b.left,b.top,b.right,b.bottom]+')')}
  {const shown=t.shownBox(e);e.style.display='none';const gone=t.shownBox(e);e.style.display='';e.style.height='0';ok(shown&&!gone&&!t.shownBox(e)&&!t.shownBox(null),'shownBox: laid out with some height; hidden, 0 tall or none, not')}
  // ---- Relayout: each part watched once
  {const r=new t.Relayout(()=>0).watch(e,host,e,null);ok(r.els.size===2&&r.watch(host)===r&&r.els.size===2,'Relayout: each part watched once')}
  // ---- Drawers: one open at a time, its button's aria-expanded; a drawer shown its own way; close says whether any was
  {const b=()=>{const x=document.createElement('button');host.appendChild(x);return x},p=()=>{const x=document.createElement('div');x.hidden=true;host.appendChild(x);return x};
   let side=false,after=0;const A={button:b(),panel:p()},B={button:b(),panel:p()},C={button:b(),show:v=>{side=v}},D=new t.Drawers([A,B,C],()=>after++);
   A.button.click();const one=!A.panel.hidden&&B.panel.hidden&&A.button.getAttribute('aria-expanded')==='true';
   B.button.click();const two=A.panel.hidden&&!B.panel.hidden&&A.button.getAttribute('aria-expanded')==='false';
   C.button.click();const three=B.panel.hidden&&side&&C.button.getAttribute('aria-expanded')==='true';
   C.button.click();const shut=!side&&C.button.getAttribute('aria-expanded')==='false';
   A.button.click();const was=D.close(),none=D.close();
   ok(one&&two&&three&&shut&&was&&!none&&A.panel.hidden&&after===5,'Drawers: one open at a time, its aria-expanded; one shown its own way; a second tap shuts it; close says whether any was open')}
 }finally{host.remove()}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
