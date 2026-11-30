'use strict';
// (temporary) around each hideout: a tap on the ground in 8 ways; does the band move, a page open, or nothing?
Kit.suite(({ok,info})=>{const t=T,G=t.G,P=t.P,q=new URLSearchParams(location.search);
 Kit.begin('soldier',1);Kit.world();const hd=window.heroDies;window.heroDies=()=>{};G.mode='world';G.modal=false;t.CHEAT.noFog=true;t.W.seen.fill(1);G.encCool=99;G.mouse.type=q.get('mouse')||'touch';
 const OP={},H=t.W.sites.filter(s=>s instanceof t.Lair&&!s.cleared),fails={},kinds={},samples=[];let tries=0,moved=0,opened=0,stuck=0;
 const dirs=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
 const full=q.get('full')==='1',step=()=>full?t.updateWorld(1/30):t.marchStep(1/30*t.WORLD_PACE*G.speed);
 for(const s of H.slice(0,+q.get('n')||40)){if(s.known&&!s.known())s.seen=true;s.spotted=true;if(full){P.x=s.x;P.y=s.y+5*16;G.mode='world';for(let i=0;i<90&&G.mode==='world';i++)t.updateWorld(1/30);if(window.B)try{t.BattleSetup.undo()}catch(e){}window.B=null;G.mode='world';G.modal=false;G.enc=null;t.hidePanel&&t.hidePanel()}
  for(const r of [0,.6,1.2,2.5])for(const [ax,ay] of (r?dirs:[[0,0]])){const x=s.x+ax*r*16,y=s.y+ay*r*16;if(!t.passable(t.terrAt(x,y)))continue;
   for(const [bx,by] of dirs){const wx=x+bx*3*16,wy=y+by*3*16;if(!t.passable(t.terrAt(wx,wy)))continue;
    G.dead=null;P.x=x;P.y=y;P.tx=P.ty=null;P.stuck=0;G.chase=null;G.follow=null;G.mode='world';G.site=null;G.modal=false;t.MARCH_ARMIES.get(P)?.relocate(P.x,P.y);
    const o=t.pickAt(wx,wy),k=o?(o.mapKind||'?')+(o instanceof t.Hideout?':hideout':''):'ground';kinds[k]=(kinds[k]||0)+1;
    t.worldMove(wx,wy);tries++;const x0=P.x,y0=P.y;let n=0;for(let i=0;i<150&&G.mode==='world';i++){G.encCool=99;step()}
    const d=Math.hypot(P.x-x0,P.y-y0);if(G.mode!=='world'){opened++;const w=G.mode+(G.enc?' enc:'+(G.enc.kind||'?')+(G.enc.title?' '+G.enc.title:''):'')+(G.site?' site':'')+(window.B?(window.B.world?' mapfight':' fight'):'');OP[w]=(OP[w]||0)+1}else if(d>=4)moved++;else{stuck++;const A=t.MARCH_ARMIES.get(P),u=A&&A.units[0],why=k+' wall '+(u&&u.wt>0?'yes':'no')+' men '+(A?A.units.length:0)+' terr '+t.terrAt(P.x,P.y)+' slope '+t.WM.slope[Math.floor(P.y/16)*t.MW+Math.floor(P.x/16)]+' tx '+(P.tx==null?'null':'set')+' chase '+(G.chase?G.chase.mapKind:'-')+' moved '+d.toFixed(1);const wk=why.replace(/ moved .*/,'').replace(/ terr \d+ slope \d+/,'');fails[wk]=(fails[wk]||0)+1;if(samples.length<12)samples.push(s.name+' '+(s.x|0)+','+(s.y|0)+' from '+(x|0)+','+(y|0)+' to '+(wx|0)+','+(wy|0)+': '+why)}
    if(G.mode!=='world'){if(window.B)try{t.BattleSetup.undo()}catch(e){}window.B=null;t.hidePanel&&t.hidePanel();G.mode='world';G.site=null;G.enc=null;G.modal=false}}}}
 window.heroDies=hd;info(H.length+' lairs; '+tries+' taps: moved '+moved+', a page opened '+opened+', nothing '+stuck);info('opened: '+JSON.stringify(OP));info('picked: '+JSON.stringify(kinds));info('nothing: '+JSON.stringify(fails));for(const l of samples)info(l);ok(true,'probe')});
