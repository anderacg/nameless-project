'use strict';
/* ---------- the region view: the war read from above (doc/COMMANDER_DESIGN.md step 3; the owner, 2026-12-30: "Go commander mode") ----------
   Seen from afar (the Country and Realm stops, where the armies' markers always show: ui/highcommand.js), the map says what a
   commander needs before an order:
   - Whose land: the paper has each realm's tint and borders already (gfx/farview.js); yours is marked over them, stronger, and a
     holding of yours under siege or raided is hatched (landPic: a picture kept, made again when land, owners or a siege change).
   - Where their hosts were last seen (world/sightings.js Sightings): a mark each, solid with its men counted while it is seen,
     paler where it was last seen with how long ago, a thin arrow to the holding it marched on.
   - Your holdings' food and guards: a plate over each holding of yours and of the realm you rule: food for N days, guards n of
     their room, and one word when it matters. Calm ones are slim; troubled ones red, placed first. A plate stands clear of the
     other plates, the armies' markers, the hosts' marks and the holdings' own marks, or is left out (the list has them all).
   - From reading to ordering: a tap on a plate opens that holding's card (its numbers, and Send an army to defend it, or to besiege a
     foe's you lie before); a tap on a host's mark sends the chosen army at it (Attack while it is seen, Go where it was last
     seen), or with none chosen opens its card. No new order: ArmyOrders and LordOrders carry them out.
   - The Armies window (HighCommandView#listHtml) has two more pages: The realm (your holdings, the worst first) and Seen (the hosts
     and how long ago); a row glides the map there.
   Its switch, Region, stands in the map's bar from afar and is remembered (REGION_VIEW.key). REGION_VIEW.on false: none of it.
   Drawn with the armies' markers (HighCommandView#draw: under them the land and the hosts, over them the plates), in CSS px; what
   it shows is looked up every REGION_VIEW.every ms and its words measured then, so a frame only places and draws.
   Numbers: data/armyorders.js REGION_VIEW; the look of the switch, the card and the rows: style.css "region" ---------- */
// (two boxes, each x0, y0, x1, y1: true if they meet)
const rvMeet=(a0,b0,a1,b1,c0,d0,c1,d1)=>a0<c1&&c0<a1&&b0<d1&&d0<b1;
class RegionMapView{
  constructor(){Object.assign(this,{open:true,tab:'armies',land:null,landAt:-1e9,at:-1e9,holds:[],spots:[],was:new Map(),old:new WeakMap(),code:[],live:false,k:1,ox:0,oy:0,cardOf:null,btnKey:'',solid:[],box:[],view:{L:null,ok:false,cv:null}});
    try{this.open=localStorage.getItem(REGION_VIEW.key)!=='0'}catch(e){}}
  // (it shows: switched on, the map seen from afar)
  shown(){return REGION_VIEW.on&&this.open&&MapCam.afar}
  toggle(){this.open=!this.open;try{localStorage.setItem(REGION_VIEW.key,this.open?'1':'0')}catch(e){}this.button();uiSfx('click')}
  // (its switch in the map's bar, Ashmark.html #camBar, made here beside the Legend: from afar only. HighCommandView#button)
  button(){const far=REGION_VIEW.on&&MapCam.afar,key=far+'|'+this.open;if(key===this.btnKey)return;let b=document.getElementById('camRegion');
    if(!b){const bar=document.getElementById('camBar');if(!bar)return;b=document.createElement('button');Object.assign(b,{id:'camRegion',type:'button',className:'btn sm',textContent:'Region',title:'Your land, your holdings’ food and guards, where hosts were last seen'});
      b.addEventListener('click',()=>this.toggle());bar.appendChild(b)}
    this.btnKey=key;b.hidden=!far;b.classList.toggle('on',this.open);b.setAttribute('aria-pressed',this.open)}

  // ---- the holdings it reads
  // (a holding of yours, or of the realm you rule; a foe's that you, an army of yours or a lord who serves you lies before)
  mine(t){return !t.gone&&(t.owner==='player'||!!Crown.rules&&t.owner===Crown.rules)}
  sieged(t){return ArmySiege.foe(t)&&seenTile(t.tx,t.ty)&&(ArmySiege.on(t)||!!mySiege(t)||t.besiegers().some(l=>LordOrders.serves(l)))}
  // (a holding of yours: its trouble and how bad, the worst first: [word, rank]; calm: ['', 9])
  trouble(t){const K=REGION_VIEW.plate,tm=Timed.of(t),now=Clock.hours();
    return t.besieged()?['Besieged',0]:tm.has('sacked')?['Sacked',1]:tm.has('raided')?['Raided',1]:Sightings.on(t).some(r=>Sightings.now(r)||now-r.at<REGION_VIEW.seen.fresh)?['Host marching',2]:
      foodDays(t)<K.hungry?['Hungry',3]:t.gar<t.garCap()*K.thin?['Under-manned',4]:['',9]}
  // (each: {t, mine, food: days, gar, cap, word, rank}, the worst first)
  rows(){const out=[];for(const t of TOWNS){if(this.mine(t)){const [word,rank]=this.trouble(t);out.push({t,mine:true,food:foodDays(t),gar:t.gar,cap:t.garCap(),word,rank})}else if(this.sieged(t))out.push({t,mine:false,food:0,gar:0,cap:0,word:'Your siege',rank:5})}
    return out.sort((a,b)=>a.rank-b.rank||a.t.name.localeCompare(b.t.name))}

  // ---- what it shows, looked up every REGION_VIEW.every ms: the hosts looked for, the plates and the marks made, their words measured
  fresh(g,now){if(now-this.at<REGION_VIEW.every)return;this.at=now;Sightings.look();const was=this.was,next=new Map();
    g.font='700 '+REGION_VIEW.plate.font+'px Arial,sans-serif';this.holds=this.rows().map(h=>{const p=this.plate(g,h,was.get(h.t.name));next.set(h.t.name,p);return p});this.was=next;
    g.font='700 '+REGION_VIEW.seen.font+'px Arial,sans-serif';this.spots=Sightings.all().map(r=>this.spot(g,r))}
  // (a holding's plate: its words a: food, b: guards, its size; where it stood kept (slot))
  plate(g,h,o){const K=REGION_VIEW.plate,p=Object.assign(o||{slot:-1,x:0,y:0,ax:0,ay:0,on:false,key:''},h),a=h.mine?Math.min(h.food,99)+'d':'',b=h.mine?h.gar+'/'+h.cap:'',key=a+'|'+b+'|'+h.word;
    if(key!==p.key){p.key=key;p.a=a;p.b=b;p.wa=a?g.measureText(a).width:0;p.wb=b?g.measureText(b).width:0;p.ww=h.word?g.measureText(h.word).width:0}
    p.bad=h.mine&&h.rank<9;p.h=h.mine&&h.word?K.tall:K.h;p.w=Math.ceil(Math.max(h.mine?K.pad*2+K.ico*2+K.sp*3+p.wa+p.wb:0,p.ww+K.pad*2));return p}
  // (a host's mark: its words, its colour, how pale, the holding its arrow goes to)
  spot(g,r){const S=REGION_VIEW.seen,s=this.old.get(r)||{r,lab:'',w:0,sx:0,sy:0,on:false,dn:false},now=Sightings.now(r),n0=r.n.replace(S.cut,''),nm=n0.length>18?n0.slice(0,17)+'…':n0,lab=now?nm+' '+r.m:nm+', '+Sightings.ago(r);this.old.set(r,s);
    if(lab!==s.lab){s.lab=lab;s.w=g.measureText(lab).width}const t=r.aim&&townBy(r.aim);
    s.now=now;s.o=now?Sightings.host(r):null;s.col=Sightings.col(r);s.a=now?1:S.pale*Math.max(.45,1-(Clock.hours()-r.at)/(S.forget*24));s.aim=t&&seenTile(t.tx,t.ty)?t:null;return s}

  // ---- whose land: yours marked over the paper's own tints and borders: its tint a picture kept, its rim and the hatch over a
  // holding of yours under siege or raided kept as paths (S px a tile), so they are drawn one width at every stop. Made again when
  // the land, its owners or a siege change: looked at every land.look ms
  landPic(now){const L=REGION_VIEW.land;if(now-this.landAt<L.look)return this.land;this.landAt=now;landFresh();const C=this.code;C.length=TOWNS.length;let key=landVer+':'+MW+':';
    for(let i=0;i<TOWNS.length;i++){const t=TOWNS[i];C[i]=ArmySiege.yours(t)?t.besieged()||t.ruined()?2:1:0;key+=C[i]?C[i]+t.owner+',':'0'}
    return this.land&&this.land.key===key?this.land:this.land=this.landMake(key,C)}
  landMake(key,C){const L=REGION_VIEW.land,S=Math.max(1,Math.min(L.px,Math.floor(L.most/Math.max(MW,MH))));let x0=MW,y0=MH,x1=-1,y1=-1;
    for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=LAND[y*MW+x];if(i>=0&&C[i]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
    if(x1<0)return{key,cv:null,rim:[],hat:null};
    const at=(x,y)=>{if(x<x0||y<y0||x>x1||y>y1)return -1;const i=LAND[y*MW+x];return i>=0&&C[i]?i:-1},src={at,col:i=>i<0?null:landCol(TOWNS[i].owner),side:(a,b)=>a>=0&&b<0?L.rim:null};
    const hat={at:(x,y)=>{const i=at(x,y);return i>=0&&C[i]===2?i:-1},col:i=>i<0?null:'x'},w=(x1-x0+1)*S,h=(y1-y0+1)*S;
    const hp=LandArt.tint(x0,y0,x1,y1,S,S/2,hat).get('x')||null,rim=[...LandArt.lines(x0,y0,x1,y1,S,S/2,src).values()];
    const pic=mkc(w,h,g=>{g.translate(-x0*S,-y0*S);g.globalAlpha=L.tint;for(const [c,p] of LandArt.tint(x0,y0,x1,y1,S,S/2,src)){g.fillStyle=c;g.fill(p)}
      if(hp){g.globalAlpha=L.hatch.wash;g.fillStyle=L.hatch.col;g.fill(hp)}});
    return{key,cv:pic,S,rim,hat:hp,x:x0*TILE,y:y0*TILE,w:(x1-x0+1)*TILE,h:(y1-y0+1)*TILE}}
  // (the land drawn: its picture, then under the map's own scale its rim and, clipped to the troubled land, the hatch across the view)
  landDraw(g,L,W,H){const k=this.k,K=REGION_VIEW.land,sc=TILE*k/L.S;g.imageSmoothingEnabled=true;g.drawImage(L.cv,this.ox+L.x*k,this.oy+L.y*k,L.w*k,L.h*k);
    g.save();g.translate(this.ox,this.oy);g.scale(sc,sc);g.lineCap='square';g.globalAlpha=K.rim[1];g.lineWidth=K.rim[0]/sc;for(let i=0;i<L.rim.length;i++){g.strokeStyle=L.rim[i].c;g.stroke(L.rim[i].p)}
    if(L.hat){const T=K.hatch,st=T.gap/sc,X0=-this.ox/sc,Y0=-this.oy/sc,X1=(W-this.ox)/sc,Y1=(H-this.oy)/sc;g.clip(L.hat);g.globalAlpha=T.a;g.strokeStyle=T.col;g.lineWidth=T.w/sc;g.beginPath();
      for(let c=Math.floor((X0-Y1)/st)*st;c<X1-Y0;c+=st){g.moveTo(Y0+c,Y0);g.lineTo(Y1+c,Y1)}g.stroke()}
    g.restore()}
  /* the land on the view: drawn afresh while the camera moves; once it stands a frame, kept as one picture of the view (device px,
     land.keep px at most) and laid from that, so a map you are reading costs one picture a frame */
  landView(g,L,W,H){const V=this.view,d=dprOf();
    if(V.L!==L||V.ox!==this.ox||V.oy!==this.oy||V.k!==this.k||V.W!==W||V.H!==H||V.d!==d){V.L=L;V.ox=this.ox;V.oy=this.oy;V.k=this.k;V.W=W;V.H=H;V.d=d;V.ok=false;this.landDraw(g,L,W,H);return}
    if(!V.ok){const q=d*Math.min(1,Math.sqrt(REGION_VIEW.land.keep/(W*d*H*d))),w=V.w=Math.ceil(W*q),h=V.h=Math.ceil(H*q),c=V.cv=grown(V.cv,w,h),x=c.getContext('2d');V.q=q;V.ok=true;
      x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(q,0,0,q,0,0);this.landDraw(x,L,W,H);x.restore()}
    g.imageSmoothingEnabled=true;g.drawImage(V.cv,0,0,V.w,V.h,0,0,V.w/V.q,V.h/V.q)}

  // ---- drawn (HighCommandView#draw, its transform CSS px): under the armies' ways and markers the land and the hosts' marks
  // (the map on a view W by H CSS px: a map point (x, y) at (ox + x*k, oy + y*k), as HighCommandView#at from afar)
  seat(W,H){const C=MapCam;this.k=C.s/dprOf();this.ox=W/2-C.cx*this.k;this.oy=H/2-C.cy*this.k}
  under(g,W,H){this.live=this.shown();if(!this.live)return;const now=performance.now();this.seat(W,H);
    this.fresh(g,now);const L=this.landPic(now);if(L&&L.cv)this.landView(g,L,W,H);
    this.seenDraw(g,W,H)}
  // (each host's mark: one seen now over its host, solid; an older one where it was last seen, paler; its arrow)
  seenDraw(g,W,H){const S=REGION_VIEW.seen,A=S.arrow,K=HIGH_COMMAND,L=this.spots,k=this.k,r=S.r;g.font='700 '+S.font+'px Arial,sans-serif';
    for(let i=0;i<L.length;i++){const s=L[i],o=s.o,x=this.ox+(o?o.x:s.r.x)*k,y=this.oy+(o?o.y:s.r.y)*k;s.sx=x;s.sy=y;s.on=x>-20&&y>-20&&x<W+20&&y<H+20;g.globalAlpha=s.a;
      if(s.aim){const tx=this.ox+(s.aim.tx+.5)*TILE*k,ty=this.oy+(s.aim.ty+.5)*TILE*k,l=Math.hypot(tx-x,ty-y);
        if(l>r*3&&(s.on||tx>0&&ty>0&&tx<W&&ty<H)){const ux=(tx-x)/l,uy=(ty-y)/l,ex=tx-ux*12,ey=ty-uy*12;g.globalAlpha=s.a*A.a;g.lineWidth=A.w;g.strokeStyle=s.col;g.setLineDash(A.dash);
          g.beginPath();g.moveTo(x+ux*r,y+uy*r);g.lineTo(ex,ey);g.stroke();g.setLineDash(this.solid);
          g.beginPath();g.moveTo(ex,ey);g.lineTo(ex-ux*A.head-uy*A.head*.5,ey-uy*A.head+ux*A.head*.5);g.lineTo(ex-ux*A.head+uy*A.head*.5,ey-uy*A.head-ux*A.head*.5);g.closePath();g.fillStyle=s.col;g.fill();g.globalAlpha=s.a}}
      if(!s.on)continue;
      g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();g.fillStyle=s.now?s.col:K.face;g.fill();g.lineWidth=s.now?1.5:2;g.strokeStyle=s.now?K.ink:s.col;g.stroke()}
    g.globalAlpha=1}
  // (each host's words, over the markers: over its mark; under it where a marker and its own words stand there)
  words(g,marks){const S=REGION_VIEW.seen,K=HIGH_COMMAND,L=this.spots,R=K.on+4,F=REGION_VIEW.plate.flag;g.font='700 '+S.font+'px Arial,sans-serif';g.lineWidth=3;g.strokeStyle=K.halo;
    for(let i=0;i<L.length;i++){const s=L[i];if(!s.on)continue;const hw=s.w/2+2,y=s.sy-S.r-8;s.dn=false;
      for(let j=0;j<marks.length&&!s.dn;j++){const m=marks[j];s.dn=rvMeet(s.sx-hw,y-7,s.sx+hw,y+7,m.x-F,m.y-R-16,m.x+F,m.y+R)}
      const ty=s.dn?s.sy+S.r+9:y;g.globalAlpha=s.a;g.strokeText(s.lab,s.sx,ty);g.fillStyle=s.now?K.text:s.col;g.fillText(s.lab,s.sx,ty)}
    g.globalAlpha=1}
  // over them the plates, laid clear of the markers (marks: HighCommandView#lay's)
  over(g,marks,W,H){if(!this.live)return;this.words(g,marks);this.lay(marks,W,H);const K=REGION_VIEW.plate,L=this.holds;g.font='700 '+K.font+'px Arial,sans-serif';g.textAlign='left';
    for(let i=L.length-1;i>=0;i--){const p=L[i];if(!p.on)continue;const x=p.x,y=p.y,w=p.w,h=p.h,my=y+h-K.h/2;
      if(p.rank<=1||!p.mine){g.setLineDash(REGION_VIEW.seen.arrow.dash);g.lineWidth=1.5;g.strokeStyle=K.badRim;g.beginPath();g.arc(p.ax,p.ay,p.hw+K.ring,0,Math.PI*2);g.stroke();g.setLineDash(this.solid)}
      g.beginPath();g.roundRect(x,y,w,h,4);g.fillStyle=p.bad?K.bad:K.bg;g.fill();g.lineWidth=1;g.strokeStyle=p.bad?K.badRim:K.rim;g.stroke();
      if(p.word){g.fillStyle=p.mine?K.word:K.food;g.fillText(p.word,x+(w-p.ww)/2,p.mine?y+(h-K.h)/2+2:y+h/2+.5)}
      if(!p.mine)continue;let q=x+(w-(K.ico*2+K.sp*3+p.wa+p.wb))/2;
      g.fillStyle=K.food;g.beginPath();g.ellipse(q+K.ico/2,my,K.ico/2,K.ico/2-1,0,0,Math.PI*2);g.fill();q+=K.ico+K.sp;g.fillStyle=p.food<K.hungry?K.word:K.text;g.fillText(p.a,q,my+.5);q+=p.wa+K.sp;
      g.fillStyle=K.men;g.beginPath();g.moveTo(q,my-4);g.lineTo(q+K.ico,my-4);g.lineTo(q+K.ico,my+1);g.lineTo(q+K.ico/2,my+4.5);g.lineTo(q,my+1);g.closePath();g.fill();q+=K.ico+K.sp;
      g.fillStyle=p.gar<p.cap*K.thin?K.word:K.text;g.fillText(p.b,q,my+.5)}
    g.textAlign='center'}
  /* where each plate stands: beside its holding's mark, in the first of its slots (REGION_VIEW.plate.slots; the one it had first)
     that is on the screen and clear; none clear, it is left out. The worst first, so they keep their places */
  lay(marks,W,H){const L=this.holds,k=this.k,n=REGION_VIEW.plate.slots.length;this.towns(W,H);
    for(let i=0;i<L.length;i++){const p=L[i],B=this.box,j=TOWNS.indexOf(p.t)*5;p.ax=B[j];p.ay=B[j+1];p.hw=B[j+2];p.up=B[j+3];p.dn=B[j+4];p.on=false}
    for(let i=0;i<L.length;i++){const p=L[i];if(p.ax<-10||p.ay<-10||p.ax>W+10||p.ay>H+10)continue;
      if(p.slot>=0&&this.fits(p,p.slot,i,marks,W,H)){p.on=true;continue}
      for(let s=0;s<n;s++)if(s!==p.slot&&this.fits(p,s,i,marks,W,H)){p.slot=s;p.on=true;break}}}
  // (every holding's mark on a view W by H, as the paper draws it (gfx/farview.js): five numbers each in box: its middle x, y, half
  // its width, how far it goes up (the province's word over it) and down (its name); half its width 0: not drawn, or off the view)
  towns(W,H){const K=REGION_VIEW.plate,F=FULLMAP,k=this.k,zs=fmIconScale(k*TILE),names=k*TILE>=F.names,B=this.box;B.length=TOWNS.length*5;
    for(let i=0,j=0;i<TOWNS.length;i++,j+=5){const t=TOWNS[i],x=this.ox+(t.tx+.5)*TILE*k,y=this.oy+(t.ty+.5)*TILE*k,ic=F.icon[F.kinds[t.kind]?t.kind:'village']*zs/2;
      B[j]=x;B[j+1]=y;B[j+2]=x<-60||y<-60||x>W+60||y>H+60||!seenTile(t.tx,t.ty)?0:Math.max(ic,K.mark);B[j+3]=names?Math.max(ic,K.over*zs+K.overH):ic;B[j+4]=ic+K.name}}
  // (plate p put in slot s: true if it is on the screen and clear of the i plates before it, the holdings' marks, the markers, the hosts' marks)
  fits(p,s,i,marks,W,H){const K=REGION_VIEW.plate,dx=K.slots[s][0],dy=K.slots[s][1],w=p.w,h=p.h,g=K.gap,x=dx?dx>0?p.ax+p.hw+g:p.ax-p.hw-g-w:p.ax-w/2,y=dy?dy>0?p.ay+p.dn+g:p.ay-p.up-g-h:p.ay-h/2,x1=x+w,y1=y+h;
    if(x<3||y<3||x1>W-3||y1>H-3)return false;const L=this.holds,M=HIGH_COMMAND,R=M.on+4,S=REGION_VIEW.seen,N=this.spots,B=this.box;
    for(let j=0;j<i;j++){const q=L[j];if(q.on&&rvMeet(x-g,y-g,x1+g,y1+g,q.x,q.y,q.x+q.w,q.y+q.h))return false}
    for(let j=0;j<B.length;j+=5)if(B[j+2]>0&&rvMeet(x,y,x1,y1,B[j]-B[j+2],B[j+1]-B[j+3],B[j]+B[j+2],B[j+1]+B[j+4]))return false;
    for(let j=0;j<marks.length;j++){const m=marks[j];if(rvMeet(x-g,y-g,x1+g,y1+g,m.x-K.flag,m.y-R-16,m.x+K.flag,m.y+R)||rvMeet(x,y,x1,y1,m.fx-4,m.fy-4,m.fx+4,m.fy+4))return false}
    for(let j=0;j<N.length;j++){const q=N[j],hw=Math.max(S.r,q.w/2)+2;if(q.on&&rvMeet(x,y,x1,y1,q.sx-hw,q.sy-S.r-(q.dn?2:15),q.sx+hw,q.sy+S.r+(q.dn?16:2)))return false}
    p.x=x;p.y=y;return true}

  // ---- a tap or a click at map point (wx, wy), no marker of an army's there (HighCommandView#tap; p: the army chosen): true if it
  // was a plate's (its card) or a host's mark's (the chosen army sent; none chosen, or a lord, its card); near both, the nearer's.
  // With no army to send a mark takes no tap: it is the map's own
  tap(wx,wy,p){if(!this.shown()||!HighCommand.on())return false;const q=HighCommand.at(wx,wy),pl=this.plateAt(q.x,q.y),send=!!p&&p!==P&&p.mapKind!=='lord',s=send||ArmyOrders.all().length?this.spotAt(q.x,q.y):null;if(!pl&&!s)return false;uiSfx('click');
    if(pl&&!(s&&Math.hypot(q.x-s.sx,q.y-s.sy)-REGION_VIEW.seen.r<this.off(pl,q.x,q.y)))this.card(pl.t);else if(send)this.sendAt(p,s.r);else this.cardSeen(s.r);return true}
  // (how far CSS px (x, y) is from plate p as drawn: 0 on it)
  off(p,x,y){return Math.hypot(Math.max(p.x-x,0,x-p.x-p.w),Math.max(p.y-y,0,y-p.y-p.h))}
  // (the plate at CSS px (x, y): a tap takes it within plate.hit px across and down at least; the nearest of two)
  plateAt(x,y){const K=REGION_VIEW.plate;let b=null,bd=1e9;for(const p of this.holds){if(!p.on)continue;const cx=p.x+p.w/2,cy=p.y+p.h/2,dx=Math.abs(x-cx),dy=Math.abs(y-cy);
      if(dx<=Math.max(p.w,K.hit)/2&&dy<=Math.max(p.h,K.hit)/2&&dx+dy<bd){bd=dx+dy;b=p}}return b}
  spotAt(x,y){let b=null,bd=REGION_VIEW.seen.tap;for(const s of this.spots){if(!s.on)continue;const d=Math.hypot(x-s.sx,y-s.sy);if(d<bd){bd=d;b=s}}return b}
  // (army p sent at the host of mark r: Attack while it is seen, else Go where it was last seen)
  sendAt(p,r){const o=Sightings.now(r)&&Sightings.host(r);HighCommand.select(p);return o?HighCommand.order('attack',ArmyOrders.at(o)):HighCommand.order('go',ArmyOrders.atPoint(r.x,r.y))}
  // (army or lord p sent to holding t: to besiege a foe's, to defend yours)
  sendTo(p,t){const lord=p.mapKind==='lord',k=lord?LordOrders.kindFor(t):ArmySiege.order(t);HighCommand.select(p);return !!k&&HighCommand.order(k,lord?t:ArmyOrders.atHold(t))}
  // (the view glided to map point (x, y), seen from above: as HighCommandView#show)
  go(x,y){if(!MapCam.live())return;const S=MapCam.stops(),s=MapCam.afar?MapCam.nearest(MapCam.s):S.find(q=>q<MAPZOOM.far-1e-6)??MapCam.end,w={x,y};MapCam.pin=null;MapCam.wheelAt=0;MapCam.glideOn(s,()=>w)}

  // ---- the cards (the frame rule: a header, the choices, the way out at the foot) and the Armies window's two pages
  // (who may be sent: the army chosen first, then your other armies, then the lords who serve you)
  senders(lords){const s=HighCommand.army(),all=[...ArmyOrders.all(),...(lords?LordOrders.all():[])];return s&&all.includes(s)?[s,...all.filter(p=>p!==s)]:all}
  pop(html){if(!openOver('armies',html))return false;panel.classList.add('armies');return true}
  card(t){this.cardOf=t;return this.pop(this.cardHtml(t))}
  cardSeen(r){this.cardOf=r;return this.pop(this.seenHtml(r))}
  cardHtml(t){const H=HighCommand,mine=this.mine(t),[word]=mine?this.trouble(t):['Your siege'],on=Sightings.on(t);
    const btns=this.senders(true).map(p=>{const lord=p.mapKind==='lord',k=lord?LordOrders.kindFor(t):ArmySiege.order(t);if(!k||k==='go')return '';
      return qwBtn('region-send',H.keyOf(p)+'|'+t.name,icon(ARMY_ORDERS[k].icon,16)+' Send '+htmlText(H.short(p))+' to '+ARMY_ORDERS[k].label.toLowerCase(),H.cmd(p).why(p,k,lord?t:ArmyOrders.atHold(t)))}).join('');
    return '<h2>'+htmlText(t.name)+'</h2><p class="muted">'+htmlText(t.label)+(t.owner&&FACS[t.owner]?' of '+htmlText(t.owner==='player'?'yours':FACS[t.owner].n):'')+'</p>'+
      '<div class="regionfacts">'+(mine?'<span><b>Food</b> '+foodDays(t)+' days</span><span><b>Guards</b> '+t.gar+' of '+t.garCap()+'</span>':'')+(word?'<span class="bad">'+word+'</span>':'<span>All quiet</span>')+'</div>'+
      on.map(r=>'<p class="muted">'+htmlText(r.n)+': '+Sightings.strength(r)+', marching on it, seen '+Sightings.ago(r)+'.</p>').join('')+
      '<div class="lab">Orders</div><div class="regionbtns">'+(btns||'<p class="muted">You have no army to send. A companion can lead one: see Armies.</p>')+
      qwBtn('region-walk',t.name,'Go there yourself',P.stay?'You are staying in '+P.stay.town+'.':'')+'</div>'+nav(null,['region-close',null,'Back to the map'])}
  seenHtml(r){const H=HighCommand,now=Sightings.now(r),k=now?'attack':'go';
    const btns=this.senders(false).map(p=>qwBtn('region-send',H.keyOf(p),icon(ARMY_ORDERS[k].icon,16)+' Send '+htmlText(H.short(p))+(now?' to attack':' there'))).join('');
    return '<h2>'+htmlText(r.n)+'</h2><p class="muted">'+Sightings.what(r)+(r.f&&FACS[r.f]?' of '+htmlText(FACS[r.f].n):'')+'</p>'+
      '<div class="regionfacts"><span><b>Strength</b> '+Sightings.strength(r)+'</span><span'+(now?' class="bad"':'')+'>'+(now?'In sight now':'Seen '+Sightings.ago(r))+'</span></div>'+
      (r.aim?'<p class="muted">'+(now?'Marching on ':'Was marching on ')+htmlText(r.aim)+'.</p>':'')+
      '<div class="lab">Orders</div><div class="regionbtns">'+(btns||'<p class="muted">You have no army to send. A companion can lead one: see Armies.</p>')+'</div>'+nav(null,['region-close',null,'Back to the map'])}
  // (the Armies window: its pages' switch, and the page chosen, if not the armies' own)
  tabsHtml(){if(!REGION_VIEW.on)return '';const b=(id,label)=>'<button class="btn sm'+(this.tab===id?' on':'')+'" type="button" data-act="region-tab" data-arg="'+id+'" aria-pressed="'+(this.tab===id)+'">'+label+'</button>';
    return '<div class="tabs regiontabs" role="group" aria-label="Armies, the realm, hosts seen">'+b('armies','Armies')+b('realm','The realm')+b('seen','Seen')+'</div>'}
  pageHtml(){if(!REGION_VIEW.on||this.tab==='armies')return '';const N=REGION_VIEW.list,realm=this.tab==='realm';
    const row=(x,y,bad,name,small,right)=>'<button type="button" class="card armyrow regionrow'+(bad?' bad':'')+'" data-act="region-go" data-arg="'+Math.round(x)+'|'+Math.round(y)+'"><span><strong>'+htmlText(name)+'</strong><small>'+small+'</small></span><b>'+right+'</b></button>';
    const all=realm?this.rows().filter(h=>h.mine):Sightings.all(),rows=all.slice(0,N).map(realm?h=>row(h.t.x,h.t.y,h.rank<9,h.t.name,'Food '+h.food+' days. Guards '+h.gar+' of '+h.cap+'.',h.word||'Quiet'):
      r=>row(r.x,r.y,Sightings.now(r),r.n,Sightings.strength(r)+(r.aim?', marching on '+htmlText(r.aim):''),Sightings.now(r)?'in sight':Sightings.ago(r))).join('');
    return '<h2>'+(realm?'The realm':'Hosts seen')+'</h2>'+this.tabsHtml()+'<div class="armylist">'+(rows||'<p class="muted">'+(realm?'You hold no land yet.':'No host of a foe’s has been seen.')+'</p>')+'</div>'+
      (all.length>N?'<p class="muted">And '+(all.length-N)+' more'+(realm?', calmer.':', older.')+'</p>':'')+nav(null,['army-close',null,'Back to the map'])}
}
const RegionView=new RegionMapView();
onWorld(()=>{RegionView.view.L=null;Object.assign(RegionView,{land:null,landAt:-1e9,at:-1e9,holds:[],spots:[],was:new Map(),cardOf:null,tab:'armies'})});
onAct('region-',(a,arg)=>{if(G.mode!=='armies')return;const R=RegionView,c=R.cardOf;
  if(a==='region-tab'){R.tab=arg;showPanel(HighCommand.listHtml());panel.classList.add('armies');return}
  closeOver();
  if(a==='region-go'){const [x,y]=arg.split('|').map(Number);R.go(x,y)}
  else if(a==='region-walk'){const t=townBy(arg);if(t)FarView.tap((t.tx+.5)*TILE,(t.ty+.5)*TILE)}
  else if(a==='region-send'){const i=arg.indexOf('|'),p=HighCommand.of(i<0?arg:arg.slice(0,i)),t=i<0?null:townBy(arg.slice(i+1));if(!p)return;if(t)R.sendTo(p,t);else if(Sightings.list.includes(c))R.sendAt(p,c)}});
