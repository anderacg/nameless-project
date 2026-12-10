'use strict';
/* ---------- the map's camera (doc/STRATEGIC_ZOOM_DESIGN.md; the owner, 2026-12-10: "Can you design the strategic map zoom out and
   zoom in seamlessly?"): where the map's view stands and how far, in one place. G.cam stays what it was, the view's corner in game
   px to 1/VS of one (what a click adds to; a fight on the map moves it itself: battle/camera.js); the camera sets it each frame
   (place), says which point of the map lies under a point of the canvas (at), and steps the zoom (step: core.js mapZoom, its
   older name). The screen's fit and the zoom's range: core.js MAPZOOM, fitScreen ---------- */
class WorldCamera{
  // the view's corner this frame: after your band (or who speaks: DialogueBox.camAt), eased (render.js camFollow), kept on the map
  place(){const C=G.cam,T=DialogueBox.camAt(P.x,P.y),F=camFollow(T?T.x:P.x,T?T.y:P.y);C.x=snapV(clamp(F.x-VW/2,0,MW*TILE-VW));C.y=snapV(clamp(F.y-VH/2,0,MH*TILE-VH));return C}
  // the map's point under canvas point p (input.js toCanvas): across as it lies, down the ground whose lifted picture shows there
  at(p){const x=G.cam.x+p.x;return{x,y:liftGround(x,G.cam.y+p.y).y}}
  /* a step of the zoom (d: 1 in, -1 out) within its range, remembered (ui.js PREFS mapzoom); back at auto it is auto again. False
     at the end of the range. (On the scales the world's finer art fits, whole: even ones while WORLD_VIEW.fine is 2 (render.js
     sceneRes), a step two at a time; the tests' fixed view a step of one) */
  step(d){const Z=MAPZOOM,cur=Z.map?VS:Z.auto,f=FIXED_VIEW?1:WORLD_VIEW.fine,n=f>1?(d>0?cur+f-cur%f:cur%f?cur-cur%f:cur-f):cur+d,s=Math.max(Z.lo,Math.min(Z.hi,n));
    if(s===cur)return false;prefSet('mapzoom',s===Z.auto?0:s);return true}
}
const MapCam=new WorldCamera();
