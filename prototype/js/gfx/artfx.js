'use strict';
/* ---------- the weapon arts' looks (the owner, 2026-12-01: "Make cool effects for each"; battle/weaponarts.js): each its own showpiece,
   in skillfx.js's way: crisp pixels, drawn only, FXP particles by the real clock and the stream fxr (never Math.random), told by the
   battle's events (cast; art: a flurry's cut, a rush's or an art shot's foe), nothing kept by the battle, none of it with Battle
   effects Light (fxp keeps none). What each leaves (ART_FX its numbers):
     flurry: a white-hot blade streak for each cut, crossing, the arm's after-images behind it, sparks where it bites, the last a flash;
     rend: a deep red rend over the foe, blood thrown; he drips while he bleeds; cracked armour glints and sheds flakes (artMark);
     shadow: a puff of smoke where he vanishes, his dark after-images to the foe, a violet flash and a crescent cut behind him;
     impale: a long streak tapering to its point through every foe in line, a spray out of the back of each; the pinned, a stake
       and a ring at his feet, dust where he is held (artMark);
     crescent: a wide glowing crescent sweeping the arc, grass and dirt thrown out, the foes in it streaking back;
     skull: a heavy blow down from overhead, a shockwave, the ground cracked under the foe, debris and stars;
     rush: a dust wake and speed lines behind him, his shield's rim lit; at each foe he throws down, a burst and a ring;
     pierceshot: a glowing arrow's streak along its path, staying a moment, sparks bursting through each foe;
     heavybolt: a heavy dark trail, where it strikes a shock ring and debris, and a jolt over the one it staggers ---------- */
const ART_FX={flurry:{r:16,life:.26,span:1.8,sparks:7},rend:{drops:9,life:.4},shadow:{ghosts:4,flash:14,life:.45},
  impale:{life:.42,w:3,spray:6},crescent:{life:.42,w:6,bits:12},skull:{drop:.1,ring:30,cracks:6,bits:10},
  rush:{puffs:7,lines:4,ring:20},pierceshot:{life:.5,sparks:7},heavybolt:{life:.7,ring:26,bits:10},
  bleed:{every:.35},crack:{flake:1.3}};
// (particles of these kinds drawn by solid paint, the rest by light added)
const ART_SOLID=new Set(['waDrop','waGhost']);
// (a white-hot, a fringe colour; its alpha a)
const waCol=(c,a)=>'rgba('+c+','+Math.max(0,Math.min(1,a)).toFixed(2)+')';
// (sparks flying out from (x, y) round angle a, spread sp: n of them, colour c)
const waSparks=(x,y,a,sp,n,c,v=60)=>{for(let i=0;i<n;i++){const b=a+(fxr()-.5)*sp,s=v*(.5+fxr());fxp({k:'waSpark',x,y,vx:Math.cos(b)*s,vy:Math.sin(b)*s*.6,col:c,life:.25+fxr()*.2})}};
const waBits=(x,y,n,cols,v=60,up=50)=>{for(let i=0;i<n;i++){const b=fxr()*6.283,s=v*(.4+fxr()*.6);fxp({k:'skBit',x,y,vx:Math.cos(b)*s,vy:Math.sin(b)*s*.4,z:1,vz:up*(.5+fxr()),g:240,col:cols[i%cols.length],life:.7,area:true})}};
const waRing=(x,y,r,c,del=0)=>fxp({k:'waShock',x,y,r,col:c,del,life:.4+del,area:true});
const waPuff=(x,y,n,col,up)=>skDust(x,y,n,col,up);
// what each cast leaves (d: its event, with what its cast told: battle/weaponarts.js ART_CAST)
const ART_LOOK={
  rend(u,d){const S=ART_FX.rend,e=d.e;if(!e)return;const y=bodyY(e,FX_BODY.chest);fxp({k:'waSlash',x:e.x,y,fol:e,a:d.a+Math.PI/2*(u.face||1),r:12,span:2.4,tilt:1,w:5,col:'210,30,30',hot:'255,120,100',life:S.life});
    for(let i=0;i<S.drops;i++){const b=d.a+(fxr()-.5)*1.6,s=30+fxr()*50;fxp({k:'waDrop',x:e.x,y:e.y,vx:Math.cos(b)*s,vy:Math.sin(b)*s*.4,z:fxUp(8)+fxr()*4,vz:20+fxr()*40,g:200,life:.6+fxr()*.3,area:true})}
    waSparks(e.x,y,d.a,1.2,4,'200,210,220',50)},
  shadow(u,d){const S=ART_FX.shadow,f=d.from,e=d.e;if(!f||!e)return;waPuff(f.x,f.y,7,'60,40,80',16);const sp=actorSprite(u,0,true);
    for(let i=0;i<S.ghosts;i++){const q=(i+.5)/S.ghosts;fxp({k:'waGhost',x:f.x+(u.x-f.x)*q,y:f.y+(u.y-f.y)*q,sp,face:u.x>=f.x?1:-1,col:'#6a48b0',del:i*.025,life:i*.025+.35})}
    fxp({k:'waFlash',x:u.x,y:bodyY(u,FX_BODY.chest),r:S.flash,col:'170,110,255',life:.3});
    fxp({k:'waSlash',x:e.x,y:bodyY(e,FX_BODY.chest),fol:e,a:d.a+Math.PI,r:10,span:2.4,tilt:-(u.face||1),w:3,col:'150,90,240',hot:'240,220,255',del:.04,life:S.life})},
  impale(u,d){const S=ART_FX.impale,y=bodyY(u,FX_BODY.swing);fxp({k:'waThrust',x:u.x,y,a:d.a,len:d.len,w:S.w,life:S.life,area:true});
    (d.hit||[]).forEach((e,i)=>{waSparks(e.x,bodyY(e,FX_BODY.chest),d.a,.7,S.spray,'255,240,200',70);if(!i){waPuff(e.x,e.y,5,'170,150,120',8);waRing(e.x,e.y,fxUp(9),'255,220,150',.05)}})},
  crescent(u,d){const S=ART_FX.crescent;fxp({k:'waCrescent',x:u.x,y:bodyY(u,FX_BODY.swing),a:d.a,r:d.R,arc:WEAPON_ARTS.crescent.arc,w:S.w,life:S.life,area:true});
    for(let i=0;i<S.bits;i++){const b=d.a+(fxr()-.5)*2*WEAPON_ARTS.crescent.arc,r=d.R*(.5+fxr()*.5),v=50+fxr()*60;fxp({k:'skBit',x:u.x+Math.cos(b)*r,y:u.y+Math.sin(b)*r*.5,vx:Math.cos(b)*v,vy:Math.sin(b)*v*.4,z:1,vz:30+fxr()*40,g:220,col:fxr()<.6?'#5a7a2e':'#7a6040',life:.7,area:true})}
    for(const e of foesOf(u))if(Math.hypot(e.x-u.x,e.y-u.y)<d.R+4&&angGap(Math.atan2(e.y-u.y,e.x-u.x),d.a)<WEAPON_ARTS.crescent.arc)fxp({k:'waStreak',x:e.x,y:bodyY(e,FX_BODY.chest),fol:e,a:Math.atan2(e.y-u.y,e.x-u.x),life:.4})},
  skull(u,d){const S=ART_FX.skull,e=d.e;fxp({k:'waSlam',x:u.x,y:bodyY(u,1.1),tx:e?e.x:u.x+Math.cos(d.a)*fxUp(14),ty:e?bodyY(e,.5):u.y,life:.22,area:true});if(!e)return;
    waRing(e.x,e.y,fxUp(S.ring),'255,235,190',S.drop);fxp({k:'waFlash',x:e.x,y:bodyY(e,.9),r:10,col:'255,240,200',del:S.drop,life:S.drop+.2});
    for(let i=0;i<S.cracks;i++){const b=i/S.cracks*6.283+fxr()*.6,pts=[[0,0]],L=fxUp(10+fxr()*8);for(let s=1;s<=4;s++){const j=(fxr()-.5)*.6;pts.push([Math.cos(b+j)*L*s/4,Math.sin(b+j)*L*s/4*.45])}fxp({k:'skFissure',x:e.x,y:e.y,pts,del:S.drop,life:S.drop+1.4,area:true})}
    for(let i=0;i<5;i++){const b=-Math.PI/2+(i-2)*.5;fxp({k:'waStar',x:e.x,y:bodyY(e,1),vx:Math.cos(b)*30,vy:Math.sin(b)*30,col:'255,230,120',del:S.drop,life:S.drop+.45})}
    waBits(e.x,e.y,S.bits,['#8a7458','#5e4c38','#a89070'],70,60)},
  rush(u,d){const S=ART_FX.rush;for(let i=0;i<S.puffs;i++){const q=i/(S.puffs-1);fxp({k:'skSmoke',x:d.sx+(d.tx-d.sx)*q,y:d.sy+(d.ty-d.sy)*q,sv:[-Math.cos(d.a)*10+(fxr()-.5)*8,-4-fxr()*4],r:2+fxr()*2,col:'190,170,130',del:q*WEAPON_ARTS.rush.dur,life:q*WEAPON_ARTS.rush.dur+.7,area:true})}
    fxp({k:'waSpeed',x:u.x,y:bodyY(u,FX_BODY.chest),fol:u,a:d.a,life:WEAPON_ARTS.rush.dur+.12});fxp({k:'waRim',x:u.x,y:bodyY(u,FX_BODY.chest),fol:u,a:d.a,life:WEAPON_ARTS.rush.dur+.1})},
  pierceshot(u,d){if(d.shot)fxp({k:'waTrail',x:d.shot.x,y:d.shot.y,ox:d.shot.x,oy:d.shot.y,shot:d.shot,heavy:false,life:ART_FX.pierceshot.life+1.2,area:true});fxp({k:'waFlash',x:u.x,y:bodyY(u,FX_BODY.chest),r:7,col:'255,230,150',life:.15})},
  heavybolt(u,d){if(d.shot)fxp({k:'waTrail',x:d.shot.x,y:d.shot.y,ox:d.shot.x,oy:d.shot.y,shot:d.shot,heavy:true,life:ART_FX.heavybolt.life+1.2,area:true});waPuff(u.x,bodyY(u,FX_BODY.chest),4,'90,84,78',10)}};
// what each of a weapon art's blows leaves (the art event: a flurry's cut i, a rush's foe, an art shot's)
const ART_HIT={
  flurry(u,d){const S=ART_FX.flurry,y=bodyY(u,FX_BODY.swing),tilt=d.i%2?-1:1;fxp({k:'waSlash',x:u.x,y,fol:u,a:d.a+tilt*.3,r:S.r,span:S.span,tilt,w:3,arm:true,col:'255,220,140',hot:'255,255,255',life:S.life});
    if(d.e){const ey=bodyY(d.e,FX_BODY.chest);waSparks(d.e.x,ey,d.a,1.4,S.sparks,'255,230,160');fxp({k:'waStar',x:d.e.x,y:ey,r:d.last?10:5,col:'255,250,220',life:d.last?.3:.16});if(d.last){fxp({k:'waFlash',x:d.e.x,y:ey,r:12,col:'255,240,200',life:.2})}}},
  rush(u,d){const e=d.e,S=ART_FX.rush;fxp({k:'waStar',x:e.x,y:bodyY(e,FX_BODY.chest),r:8,col:'220,236,255',life:.25});waRing(e.x,e.y,fxUp(S.ring),'200,225,255');waBits(e.x,e.y,4,['#a89a78','#7a6a50'],50,40)},
  pierceshot(u,d){const e=d.e,y=bodyY(e,FX_BODY.chest);waSparks(e.x,y,d.a,.9,ART_FX.pierceshot.sparks,'255,236,150',80);fxp({k:'waStar',x:e.x,y,r:6,col:'255,240,180',life:.2})},
  heavybolt(u,d){const e=d.e,S=ART_FX.heavybolt;waRing(e.x,e.y,fxUp(S.ring),'230,210,180');waBits(e.x,e.y,S.bits,['#6e5a44','#4a3c2e','#9a8466'],80,70);fxp({k:'waFlash',x:e.x,y:bodyY(e,FX_BODY.chest),r:10,col:'255,210,150',life:.18});
    fxp({k:'waJolt',x:e.x,y:bodyY(e,1),fol:e,life:WEAPON_ARTS.heavybolt.stun})}};
battleOn((type,d)=>{if(!skOn()||!d||!d.u)return;if(type==='cast'&&ART_LOOK[d.id])ART_LOOK[d.id](d.u,d);if(type==='art'&&ART_HIT[d.id])ART_HIT[d.id](d.u,d)});
/* ---------- drawing (from skillfx.js's skillFxGround, skillFxAir) ---------- */
// on the ground: the shockwaves
function artFxGround(){ctx.save();ctx.globalCompositeOperation='lighter';fxEach(FXP,p=>{if(p.k!=='waShock')return;const g=skAge(p);if(!g)return;const [a,q]=g,r=p.r*(.25+.85*Math.sqrt(q)),n=Math.max(12,Math.round(r*1.4));
  ctx.fillStyle=waCol(p.col,a*.9);for(let i=0;i<n;i++){const b=i/n*6.283;ctx.fillRect(Math.round(p.x+Math.cos(b)*r),Math.round(p.y+Math.sin(b)*r*.42),2,1)}
  if(q<.3){ctx.fillStyle=waCol('255,255,255',(1-q/.3)*.7);for(let i=0;i<n;i+=2){const b=i/n*6.283;ctx.fillRect(Math.round(p.x+Math.cos(b)*r*.8),Math.round(p.y+Math.sin(b)*r*.8*.42),1,1)}}},fxOnMan);ctx.restore()}
// in the air: the rest
function artFxAir(){ctx.save();fxEach(FXP,p=>{if(p.k[0]!=='w'||p.k[1]!=='a'||p.k==='waShock')return;const g=skAge(p);if(!g)return;const [a,q,s]=g,k=worldEffectScale();ctx.globalCompositeOperation=ART_SOLID.has(p.k)?'source-over':'lighter';
  if(p.k==='waSlash'){const sw=Math.min(1,q/.35),b0=p.a-p.span/2*p.tilt,head=b0+p.span*p.tilt*sw,N=Math.ceil(p.r*p.span*1.3),fade=q<.35?1:1-(q-.35)/.65;
    // (the arm's after-images: dim strokes from his body to where the blade was a moment ago)
    if(p.arm)for(const lag of [.12,.24]){const b=b0+p.span*p.tilt*Math.max(0,sw-lag);ctx.fillStyle=waCol(p.col,fade*.35*(1-lag*2));pxLine(p.x+Math.cos(b)*3,p.y+Math.sin(b)*1.5,p.x+Math.cos(b)*p.r,p.y+Math.sin(b)*p.r*.55)}
    for(let i=0;i<=N;i++){const t=i/N,b=head-p.span*p.tilt*sw*t,w=Math.max(1,Math.round(p.w*(1-t))),x=p.x+Math.cos(b)*p.r,y=p.y+Math.sin(b)*p.r*.55;
      ctx.fillStyle=t<.15?waCol(p.hot,fade):waCol(p.col,fade*(1-t));for(let j=0;j<w;j++)ctx.fillRect(Math.round(x-Math.cos(b)*j),Math.round(y-Math.sin(b)*j*.55),1,1)}}
  else if(p.k==='waSpark'){ctx.fillStyle=waCol(p.col,a*1.5);const x=Math.round(p.x),y=Math.round(p.y);ctx.fillRect(x,y,1,1);ctx.fillStyle=waCol(p.col,a*.6);ctx.fillRect(Math.round(p.x-p.vx*.03),Math.round(p.y-p.vy*.03),1,1)}
  else if(p.k==='waStar'){const x=Math.round(p.x),y=Math.round(p.y),r=Math.round((p.r||4)*(q<.3?q/.3:1-(q-.3)*.8));ctx.fillStyle=waCol(p.col,a*1.2);ctx.fillRect(x-r,y,2*r+1,1);ctx.fillRect(x,y-r,1,2*r+1);
    const r2=Math.round(r*.45);for(let i=1;i<=r2;i++){ctx.fillRect(x-i,y-i,1,1);ctx.fillRect(x+i,y-i,1,1);ctx.fillRect(x-i,y+i,1,1);ctx.fillRect(x+i,y+i,1,1)}ctx.fillStyle=waCol('255,255,255',a*1.4);ctx.fillRect(x-1,y-1,3,3)}
  else if(p.k==='waFlash'){const r=p.r*(.5+.5*q),gr=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);gr.addColorStop(0,waCol(p.col,a*.9));gr.addColorStop(1,waCol(p.col,0));ctx.fillStyle=gr;ctx.beginPath();ctx.arc(p.x,p.y,r,0,6.283);ctx.fill()}
  else if(p.k==='waDrop'){ctx.globalAlpha=Math.min(1,a*2);ctx.fillStyle=p.z>0?'#a01818':'#5a0c0c';ctx.fillRect(Math.round(p.x),Math.round(p.y-p.z),1,p.z>0?2:1);ctx.globalAlpha=1}
  else if(p.k==='waGhost'){ctx.globalAlpha=a*.45;ctx.save();ctx.translate(Math.round(p.x),Math.round(p.y));if(p.face<0)ctx.scale(-1,1);ctx.drawImage(skTint(p.sp,p.col),-Math.floor(p.sp.width/2),-p.sp.height+2);ctx.restore();ctx.globalAlpha=1}
  else if(p.k==='waThrust'){const ext=Math.min(1,q/.18),L=p.len*ext,f=q<.4?1:1-(q-.4)/.6,ca=Math.cos(p.a),sa=Math.sin(p.a),n=Math.ceil(L);
    for(let i=0;i<=n;i++){const t=i/Math.max(1,p.len),w=Math.max(1,Math.round(p.w*k*(1-t*.85))),x=p.x+ca*i,y=p.y+sa*i*.9;ctx.fillStyle=waCol('170,210,255',f*(.25+.5*t));
      for(let j=-w;j<=w;j++)ctx.fillRect(Math.round(x-sa*j),Math.round(y+ca*j),1,1);ctx.fillStyle=waCol('255,255,255',f*(.5+.5*t));ctx.fillRect(Math.round(x),Math.round(y),1,1)}
    if(ext<1||q<.5){const x=p.x+ca*L,y=p.y+sa*L*.9;ctx.fillStyle=waCol('255,255,255',f);ctx.fillRect(Math.round(x)-1,Math.round(y),3,1);ctx.fillRect(Math.round(x),Math.round(y)-1,1,3)}
    // (speed lines alongside)
    ctx.fillStyle=waCol('200,225,255',f*.5);for(const o of [-4,4]){const ox=-sa*o*k,oy=ca*o*k;pxLine(p.x+ox+ca*L*.2,p.y+oy+sa*L*.18,p.x+ox+ca*L*(.2+.45*ext),p.y+oy+sa*L*(.2+.45*ext)*.9)}}
  else if(p.k==='waCrescent'){const sw=Math.min(1,q/.3),f=q<.3?1:1-(q-.3)/.7,b0=p.a-p.arc,span=2*p.arc*sw,N=Math.ceil(p.r*span*1.2);
    for(let i=0;i<=N;i++){const t=i/Math.max(1,N),b=b0+span*t,mid=Math.sin(Math.PI*t),w=Math.max(1,Math.round(p.w*k*(.3+.7*mid)*(.4+.6*t))),hot=t>.9;
      for(let j=0;j<w;j++){const r=p.r-j,x=p.x+Math.cos(b)*r,y=p.y+Math.sin(b)*r*.5;ctx.fillStyle=j===0?waCol('255,255,255',f*(.4+.6*t)):waCol(hot?'255,250,220':'255,214,130',f*(.15+.55*t)*(1-j/w*.6));ctx.fillRect(Math.round(x),Math.round(y),1,1)}}}
  else if(p.k==='waStreak'){ctx.fillStyle=waCol('235,235,255',a*.8);const ca=Math.cos(p.a),sa=Math.sin(p.a);for(const o of [-3,0,3]){const L=5+Math.abs(o);pxLine(p.x-ca*4+(-sa*o),p.y-sa*2+ca*o*.5,p.x-ca*(4+L)+(-sa*o),p.y-sa*(2+L*.5)+ca*o*.5)}}
  else if(p.k==='waSlam'){const t=Math.min(1,q/.45),f=q<.45?1:1-(q-.45)/.55,cx=(p.x+p.tx)/2,cy=Math.min(p.y,p.ty)-fxUp(22),N=28;
    for(let i=0;i<=N*t;i++){const u=i/N,x=(1-u)*(1-u)*p.x+2*(1-u)*u*cx+u*u*p.tx,y=(1-u)*(1-u)*p.y+2*(1-u)*u*cy+u*u*p.ty,head=u>t-.15,w=Math.max(1,Math.round((head?5:3)*k*(.4+.6*u)));
      ctx.fillStyle=head?waCol('255,255,255',f):waCol('255,220,160',f*u*.8);ctx.fillRect(Math.round(x-w/2),Math.round(y-w/2),w,w)}}
  else if(p.k==='waSpeed'){const ca=Math.cos(p.a),sa=Math.sin(p.a),f=Math.min(1,a*3);for(let i=0;i<ART_FX.rush.lines;i++){const o=(i-(ART_FX.rush.lines-1)/2)*3,L=6+((i*7)%5);
      ctx.fillStyle=waCol('235,240,255',f*.7);pxLine(p.x-ca*5-sa*o,p.y-sa*3+ca*o*.6,p.x-ca*(5+L)-sa*o,p.y-sa*(3+L*.6)+ca*o*.6)}}
  else if(p.k==='waRim'){const f=Math.min(1,a*3),fl=Math.floor(s*20)%2;for(let i=-6;i<=6;i++){const b=p.a+i/6*1.1,x=p.x+Math.cos(b)*8,y=p.y+Math.sin(b)*6;ctx.fillStyle=waCol(Math.abs(i)<2||fl?'255,255,255':'170,210,255',f);ctx.fillRect(Math.round(x),Math.round(y)-1,2,3)}}
  else if(p.k==='waTrail'){const sh=p.shot;if(sh&&sh.life>0){p.ex=sh.x;p.ey=sh.y;p.end=s}const ex=p.ex!=null?p.ex:p.ox,ey=p.ey!=null?p.ey:p.oy,gone=p.end!=null&&!(sh&&sh.life>0)?Math.max(0,s-p.end):0,
      f=Math.max(0,1-gone/(p.heavy?ART_FX.heavybolt.life:ART_FX.pierceshot.life)),L=Math.hypot(ex-p.ox,ey-p.oy),n=Math.ceil(L/2),dx=(ex-p.ox)/Math.max(1,L),dy=(ey-p.oy)/Math.max(1,L);if(!f||!L)return;
    for(let i=0;i<=n;i++){const t=i/Math.max(1,n),x=p.ox+(ex-p.ox)*t,y=p.oy+(ey-p.oy)*t,w=Math.max(1,Math.round((p.heavy?2:1)*k*(.4+.6*t)));
      if(p.heavy){ctx.globalCompositeOperation='source-over';ctx.fillStyle='rgba(38,32,28,'+(f*t*.55).toFixed(2)+')';ctx.fillRect(Math.round(x-dy*w),Math.round(y+dx*w)-w,w*2,w*2);
        if(i%7===Math.floor(s*30)%7){ctx.globalCompositeOperation='lighter';ctx.fillStyle=waCol('255,150,60',f*t);ctx.fillRect(Math.round(x),Math.round(y)-w-1,1,1)}}
      else{ctx.fillStyle=waCol('255,214,110',f*t*.6);ctx.fillRect(Math.round(x)-w,Math.round(y)-w,2*w+1,2*w+1);ctx.fillStyle=waCol('255,250,215',f*t*.9);ctx.fillRect(Math.round(x),Math.round(y),1,1)}}
    if(sh&&sh.life>0){ctx.globalCompositeOperation='lighter';ctx.fillStyle=waCol(p.heavy?'255,190,120':'255,255,230',1);ctx.fillRect(Math.round(ex)-1,Math.round(ey)-1,3,3)}}
  else if(p.k==='waJolt'){const x=Math.round(p.x),y=Math.round(p.y)-3,fl=Math.floor(s*12)%2;ctx.fillStyle=waCol(fl?'255,240,140':'255,255,255',Math.min(1,a*3));
    for(const [dx,dy] of [[0,0],[1,-1],[0,-2],[1,-3],[-3,-1],[-4,-2],[-3,-3],[3,-1],[4,-2],[3,-3]])ctx.fillRect(x+dx,y+dy-(fl?1:0),1,1)}
  ctx.globalCompositeOperation='source-over'},fxOnMan);ctx.restore()}
/* ---------- on a marked man (battle/weaponarts.js ArtMarks; from skillfx.js skillMark, in his own frame): bleeding, drops running
   off him; cracked armour, cracks glinting and flakes falling; pinned, a stake and a ring at his feet ---------- */
function artMark(u,x,y,h){const M=u.art;if(!SKILL_FX.on||u.hp<=0||fxLite())return;const t=performance.now()/1000,id=u.id|0,X=Math.round(x),Y=Math.round(y);ctx.save();
  if(M.bleed){const E=ART_FX.bleed.every;for(let i=0;i<2;i++){const ph=((t+i*E*.5+id*.37)/E)%1,dy=Math.round(h*(.55-.55*ph));ctx.fillStyle=ph<.85?'#a01818':'#5a0c0c';ctx.fillRect(X+(i?2:-2),Y-dy,1,ph<.85?2:1)}
    ctx.fillStyle='rgba(150,20,20,.8)';ctx.fillRect(X-1,Y-Math.round(h*.55),2,1);ctx.fillRect(X,Y-Math.round(h*.5),1,2)}
  if(M.crack>0){const top=Y-Math.round(h*.7),gl=Math.floor(t*6+id)%5===0;ctx.fillStyle=gl?'#ffffff':'#c8d0d8';
    for(const [dx,dy] of [[-2,0],[-1,1],[-1,2],[0,3],[1,1],[2,2],[2,3]])ctx.fillRect(X+dx,top+dy,1,1);
    const ph=((t+id*.21)/ART_FX.crack.flake)%1;if(ph<.6){ctx.fillStyle='rgba(200,210,220,'+(1-ph/.6).toFixed(2)+')';ctx.fillRect(X+2-Math.round(ph*3),top+4+Math.round(ph*h*.6),1,1)}}
  if(M.pin){const p=.5+.5*Math.sin(t*10);ctx.fillStyle='#4a3018';ctx.fillRect(X+3,Y-6,1,7);ctx.fillStyle='#c8c0b0';ctx.fillRect(X+3,Y-7,1,1);ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,220,150,'+(.4+.4*p).toFixed(2)+')';
    for(let i=0;i<16;i++){if(i%4===3)continue;const b=i/16*6.283;ctx.fillRect(Math.round(X+Math.cos(b)*5),Math.round(Y+Math.sin(b)*2),1,1)}}
  ctx.restore()}
