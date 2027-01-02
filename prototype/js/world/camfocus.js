'use strict';
/* ---------- what the camera keeps to (the owner, 2027-01-02: "Stop forcing camera to player units. Let them decide where to focus with
   options."): the player's choice (ui.js PREFS camfocus; the Camera menu's Focus button, ui/hud.js ViewPad; Settings, Interface):
   free  the view goes with you until you move it; then it stays where you put it, whatever happens: you walk, a window opens, a fight
         begins or ends by you (world/worldcamera.js, battle/worldbattle.js). Back to me takes it to you again
   me    moved off you it comes back by itself: on the map as soon as you walk, in a fight CAM_FOCUS.pause s after your last touch
   sel   as me, but after the army of yours chosen on the map (ui/highcommand.js), the group chosen in a fight; none chosen, after you
   A dungeon keeps to its leader the same ways (battle/delve.js). What is no choice: a ride at the tilt (its own view, yours given back
   after), a bout you enter, a way out of a cage begun, and you put down elsewhere at once (captured, a ship: leap px in a frame)
   (pause: s; ease: how fast a fight's view goes after whom it keeps to, a share a second; edge: CSS px in from the screen's side
   where your hero counts as off it) ---------- */
const CAM_FOCUS={pause:2.5,ease:4,leap:480,edge:12,kinds:['free','me','sel'],short:{free:'Free',me:'Me',sel:'Chosen'},
  say:{free:'Camera: free. It stays where you put it.',me:'Camera: on you. Move it, and it comes back to you.',sel:'Camera: on the army or group you choose, or on you.'}};
class CamFocus{
  static at=-1e9;
  static seen={p:null,x:0,y:0};
  static get kind(){return prefGet('camfocus')}
  static get stays(){return this.kind==='free'}
  // whom the map's view goes with, and whether they are on their way now
  static map(){return this.kind==='sel'&&typeof HighCommand!=='undefined'&&HighCommand.army()||P}
  static goes(){const p=this.map(),s=this.seen,on=p===P?P.tx!=null||!!G.chase:s.p===p&&(s.x!==p.x||s.y!==p.y);s.p=p;s.x=p.x;s.y=p.y;return on}
  // whom a fight's goes with: the chosen group's middle, else your hero, else who of yours still stands
  static unit(){const live=u=>u.hp>0&&!u.left;
    if(this.kind==='sel'&&B.sel!=='all'){const L=selGroups().flatMap(grpUnits).filter(live);if(L.length)return{x:L.reduce((a,u)=>a+u.x,0)/L.length,y:L.reduce((a,u)=>a+u.y,0)/L.length}}
    return B.hero&&live(B.hero)?B.hero:B.units.find(u=>u.team===0&&live(u)&&!u.rout)||null}
  // (the view moved by the player's own hand: battle/camera.js)
  static touch(){this.at=performance.now();MapCam.own=true;if(B?.delve)B.delve.panned=this.at}
  // each frame of a fight on the map (battle/camera.js camTick): the view eased after whom it keeps to
  static tick(dt){const w=B.world;if(!w||this.stays||B.over||!MapCam.live()||MapCam.moving()||performance.now()-this.at<CAM_FOCUS.pause*1000)return;
    const u=this.unit();if(!u)return;const p=w.world(u),m=w.mid,dx=p.x-m.x,dy=p.y-m.y,k=1-Math.exp(-CAM_FOCUS.ease*dt);
    if(Math.max(Math.abs(dx),Math.abs(dy))>CAM_FOLLOW.dead)w.look(m.x+dx*k,m.y+dy*k)}
  // (your hero off the screen in a fight: Back to me is offered, WorldCamera#button)
  static lost(){const h=B&&G.mode==='battle'&&!B.over&&B.hero;if(!h||h.hp<=0||h.left)return false;
    if(B.delve){const c=B.cam,V=bview();return !c.fit&&Math.hypot(h.x-c.x-V.w/c.z/2,h.y-c.y-V.h/c.z/2)>Math.min(V.w,V.h)/c.z/2}
    if(!B.world||!MapCam.live()||typeof HighCommand==='undefined')return false;const p=B.world.world(h),q=HighCommand.at(p.x,p.y),e=CAM_FOCUS.edge,d=dprOf();
    return !q||q.x<e||q.y<e||q.x>cv.width/d-e||q.y>cv.height/d-e}
  // Back to me, on the map or in a fight
  static back(){if(!B)return MapCam.home();this.at=-1e9;if(B.delve){B.delve.panned=-1e9;if(B.cam.fit)B.delve.frame();return true}
    const w=B.world,h=B.hero;if(!w||!h||!MapCam.live())return false;MapCam.glideOn(MapCam.nearest(MapCam.s||VS),()=>w.world(h));MapCam.own=false;return true}
  // the next choice (the Camera menu's button), and what a choice does at once: the view sets out for whom it keeps to now
  static next(){const K=CAM_FOCUS.kinds,k=K[(K.indexOf(this.kind)+1)%K.length];prefSet('camfocus',k);toast(CAM_FOCUS.say[k])}
  static changed(k){this.at=-1e9;if(k==='free'||typeof MapCam==='undefined'||!MapCam.live())return;if(B?.delve)B.delve.panned=-1e9;else if(!B&&MapCam.free&&!MapCam.afar)MapCam.home()}
  // (an army chosen or let go on the map: the view slides to whom it keeps to then)
  static picked(){if(this.kind==='sel'&&!B&&G.mode==='world'&&MapCam.live()&&!MapCam.afar){MapCam.loose();MapCam.homing=true}}
}
