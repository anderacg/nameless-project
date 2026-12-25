'use strict';
/* ---------- the boss bar (battle/bosses.js BossMind): over the field at the top middle, under the balance of power (on a phone at the
   very top), in the battle HUD's frame (style.css 7. battle HUD, "the boss bar"): its name and phase, a bar of its health (a pale
   one easing after the red: what it just lost), a pip at each phase's share, lit once reached, and a move winding up (its word, its
   wind-up filling). Kept in #bbar, so it goes with
   the HUD; shown while the fight has a boss. Its moments as the HUD's banners (battlehud.js callout) ---------- */
const BossBar={el:null,key:'',ease:1,lt:0,b:null,
  make(){const host=document.getElementById('bbar');if(!host)return null;const el=document.createElement('div');el.className='bboss';el.id='bBoss';el.hidden=true;el.setAttribute('role','status');
    el.innerHTML='<div class="bb-head"><img class="bb-art" alt="" hidden><img class="bb-crest" alt="" src="'+mapGlyphUrl(wuiArrow('boss',MAP_BOSS_COL))+'"><b class="bb-name"></b><span class="bb-phase"></span></div><div class="bb-bar"><i class="bb-ease"></i><i class="bb-hp"></i><span class="bb-pips"></span></div><div class="bb-move" hidden><em></em><span><i></i></span></div>';host.appendChild(el);return el},
  // (each drawn frame, gfx/bossfx.js bossFxAir: its words when they change, its bars by the real clock)
  sync(b){if(!b){const el=this.el;if(el&&!el.hidden){el.hidden=true;this.key=''}return}const el=this.el||(this.el=this.make());if(!el)return;
    if(b!==this.b){this.b=b;this.ease=b.share;this.lt=0;this.key='';const img=el.querySelector('.bb-art'),src=Busts.pic(()=>ST[b.u.type]?.beast?beastLook(b.u.type,b.u.worldSide??spriteTeam(b.u),b.u.v):unitLook(b.u),()=>NamedPortraits.painted(b.id));// (its model's picture, gfx/busts.js; else its painting)
      img.hidden=!src;if(src)img.src=src;else img.removeAttribute('src')}
    const R=b.R,ld=b.u.leader,name=ld?ld.name+', '+R.n.replace(/^The /,'the '):R.n,key=b.id+'|'+b.ph+'|'+b.slain+'|'+name;
    if(key!==this.key){this.key=key;el.hidden=false;el.dataset.boss=b.id;el.classList.toggle('rage',!!b.rage);el.querySelector('.bb-name').textContent=name;el.querySelector('.bb-phase').textContent=b.slain?'Slain':b.phase.n;
      el.querySelector('.bb-pips').innerHTML=R.phases.filter(p=>p.at<1).map(p=>'<span class="bb-pip'+(b.share<=p.at?' on':'')+'" style="left:'+(p.at*100)+'%" title="'+htmlText(p.n)+'"></span>').join('');}
    const now=performance.now()/1000,dt=this.lt?Math.min(.1,now-this.lt):0;this.lt=now;this.ease=Math.max(b.share,this.ease-(this.ease-b.share)*Math.min(1,dt*BOSSES.bar.ease));
    el.querySelector('.bb-hp').style.width=(b.share*100).toFixed(1)+'%';el.querySelector('.bb-ease').style.width=(this.ease*100).toFixed(1)+'%';
    // (a move winding up: its word and its wind-up filling, so it reads on a phone too)
    const M=b.move&&!b.move.rest&&b.move.X.say?b.move:null,mv=el.querySelector('.bb-move');mv.hidden=!M;if(M){mv.querySelector('em').textContent=M.X.say;mv.querySelector('i').style.width=Math.min(100,M.t/M.T*100).toFixed(0)+'%'}}
};
// its moments, as banners
battleOn((type,d)=>{if(type!=='boss'||!d||!d.b)return;const b=d.b,R=b.R,M=d.m,X=M&&M.X;
  if(d.k==='open')return callout(R.n+'!',b.u.team,'boss:open',{major:true});
  if(d.k==='phase')return d.p.cry&&callout(d.p.cry,b.u.team,'boss:phase:'+b.ph,{major:true});
  if(d.k==='begin')return X.cry&&callout(X.cry,b.u.team,'boss:'+M.k+':'+B.t.toFixed(1),{major:true});
  if(d.k==='land')return X&&X.done&&callout(X.done,b.u.team,'boss:done:'+B.t.toFixed(1),{major:true});
  if(d.k==='break')return X.broken&&callout(X.broken,0,'boss:break:'+B.t.toFixed(1),{major:true});
  if(d.k==='fall')return callout(R.n+' falls!',0,'boss:fall',{major:true})});
