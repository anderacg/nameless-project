'use strict';
// What the camera keeps to (world/camfocus.js CamFocus; the owner, 2027-01-02: "Stop forcing camera to player units. Let them decide
// where to focus with options."): Free (from the start), the view stays where you put it while you walk, over a window and as a fight
// on the map begins and ends; Me, it comes back to you; Chosen, after the group you chose. Back to me whenever your hero is off the
// screen; the Focus button goes round the three. The camera's own view as on a phone (STRATEGIC_ZOOM.force), as tests/strategiczoom.js.
Kit.suite(({ok,info})=>{
 const t=T,G=t.G,P=t.P,C=t.MapCam,F=t.CamFocus,K=t.CAM_FOCUS,SZ=t.STRATEGIC_ZOOM,pn=performance.now,dprD=Object.getOwnPropertyDescriptor(window,'devicePixelRatio');window.requestAnimationFrame=()=>0;
 Object.defineProperty(window,'devicePixelRatio',{get:()=>3,configurable:true});
 const first=t.prefGet('camfocus');Kit.begin('soldier',1);Kit.clear();Kit.world();t.GUIDE.on=false;G.quietEvents=true;G.encCool=1e9;
 let now=1e7;performance.now=()=>now;const home=document.getElementById('camHome');
 try{
  const h=Kit.goHome('Ashford');Kit.goTo(h.x+160,h.y+120);t.reveal();SZ.force=true;t.fitScreen();
  const pass=(ms,f)=>{for(let i=0,n=Math.ceil(ms/20);i<n;i++){now+=20;f?.();t.frame()}},mid=()=>({x:C.mid.x,y:C.mid.y}),off=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),still=(x,y)=>{P.x=x;P.y=y;P.tx=P.ty=null;P.path=null};
  const X=P.x,Y=P.y;pass(200);
  ok(first==='free'&&C.live()&&off(mid(),P)<30,'free from the start, on you until you move it');
  // ---- Free
  C.pan(-60,-40);pass(100);const a=mid();ok(off(a,P)>5&&!home.hidden,'moved off you: Back to me is offered');
  for(let i=0;i<60;i++){P.x+=.6;P.tx=P.x+40;P.ty=P.y;now+=20;t.frame()}ok(off(mid(),a)<2&&C.free&&P.x>X+20,'you walk on, '+(P.x-X).toFixed(0)+' px: the view stays ('+off(mid(),a).toFixed(1)+' px)');
  still(P.x,P.y);t.showPanel('<div class="top"><h2>x</h2></div>');t.frame();pass(60);t.hidePanel();Kit.world();pass(100);ok(off(mid(),a)<2,'a window opened and shut: the view stays');
  ok(C.home(),'Back to me');pass(1500);ok(off(mid(),P)<30&&!C.free&&home.hidden,'and it is with you again');
  C.pan(-60,-40);pass(60);still(X+K.leap+200,Y);pass(60);ok(off(mid(),P)<40,'put down far off at once (captured, a ship): the view is with you there');still(X,Y);pass(60);
  // ---- Me: back as you walk
  t.prefSet('camfocus','me');C.pan(-60,-40);pass(100);const m0=mid();pass(400);ok(off(mid(),m0)<2,'on you: it waits while you stand');
  for(let i=0;i<120;i++){P.x+=.3;P.tx=P.x+40;P.ty=P.y;now+=20;t.frame()}{const d=off(mid(),P);still(P.x,P.y);pass(1500);ok(d<off(m0,P)&&off(mid(),P)<12&&!C.free,'and comes back as you walk ('+off(m0,P).toFixed(1)+' px off, then '+d.toFixed(1)+'; yours again once it is there)')}still(X,Y);pass(60);
  // ---- a fight on the map
  const fight=()=>{P.troops={hum_foot:3,hum_bow:2};const e=t.asParty({kind:'bandits',troops:['militia','militia'],x:P.x+70,y:P.y,cool:0});t.W.parties.push(e);G.enc={kind:'party',ref:e,list:e.troops.slice(),allies:[],foes:[],mine:true};t.startBattle({enemies:G.enc.list,tournament:false});const b=t.B;b.muster=null;b.ready=true;b.paused=true;return b};
  t.prefSet('camfocus','free');C.home();pass(1200);C.pan(-50,-innerHeight);pass(100);const v=mid();
  const b=fight();ok(b?.world,'a fight on the map');t.frame();pass(300);ok(off(mid(),v)<4,'Free: it begins, and the view stays where you were looking ('+off(mid(),v).toFixed(1)+' px)');
  ok(F.lost()&&!home.hidden,'your hero is off the screen: Back to me is offered in the fight too');F.back();pass(1200);ok(off(mid(),b.world.world(b.hero))<30&&!F.lost(),'and takes the view to your hero');
  // (in a fight: on you, K.pause s after your last touch; chosen, on the group)
  const tick=s=>{for(let i=0;i<s*50;i++){now+=20;F.tick(.02)}};
  F.touch();C.pan(0,-200);const p0=mid();tick(1);const p1=mid();ok(off(p0,p1)<1,'Free: a fight\'s view is never pulled');
  t.prefSet('camfocus','me');F.touch();tick(K.pause*.8);const p2=mid();tick(4);ok(off(p2,p0)<1&&off(mid(),b.world.world(b.hero))<t.CAM_FOLLOW.dead+6,'on you: left alone for '+K.pause+' s after your touch, then eased back to your hero');
  t.prefSet('camfocus','sel');const g=t.playerGroups().find(g=>t.grpUnits(g).some(u=>u.hp>0)&&!t.grpUnits(g).includes(b.hero));t.grpUnits(g).forEach(u=>{u.x+=200});b.sel=[g];F.at=-1e9;const u=F.unit(),L=t.grpUnits(g).filter(q=>q.hp>0);
  ok(Math.abs(u.x-L.reduce((s,q)=>s+q.x,0)/L.length)<1,'Chosen: after the group you chose');b.sel='all';ok(F.unit()===b.hero,'all of them chosen: after your hero');
  t.prefSet('camfocus','free');
  // (the fight over: Free keeps the view where you had it)
  C.pan(-30,-innerHeight/2);t.frame();const e0=mid();window.eval('B=null');G.enc=null;Kit.world();P.tx=P.ty=null;pass(1500);ok(C.free&&off(mid(),e0)<4,'Free: the fight over, the view stays ('+off(mid(),e0).toFixed(1)+' px)');
  // ---- the button's round
  const seen=[];for(let i=0;i<3;i++){F.next();seen.push(F.kind)}ok(seen.join()==='me,sel,free'&&K.kinds.every(k=>K.short[k]&&K.say[k]),'the Focus button goes round: '+seen);
  ok(t.PREFS.camfocus.def==='free'||t.PREFS.camfocus.def===undefined,'Free is the setting\'s default')
 }finally{SZ.force=false;performance.now=pn;if(dprD)Object.defineProperty(window,'devicePixelRatio',dprD);else delete window.devicePixelRatio;t.prefSet('camfocus','free')}
 ok(!ERR.length,'no runtime errors'+(ERR.length?': '+ERR[0]:''));
});
