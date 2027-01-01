'use strict';
/* Campaign chrome: the round minimap over its spot on the map, the commands' art and the party's conditions. One design on every
   screen, a phone's (the owner, 2026-12-13: "Please remove square mini map completely, use one design for pc and mobile. Use latest
   ui design used in mobile only. Only position and layout should be different based in pc and mobile screen"): the Forged desktop
   chrome (its rail, company panel, command cards and square map slot) is gone. */
class CampaignHud{
  constructor(){
    this.screen=$('#screen');
    document.querySelector('.dockrow.sys').prepend(document.getElementById('menuBtn'));
    this.commandArt=[['campBtn','fire'],['mapBtn','map'],['mapToggle','map'],['charBtn','troops'],['skillBtn','skills'],['invBtn','bag'],['journalBtn','book']];
    this.mobileMini=document.createElement('button');this.mobileMini.type='button';this.mobileMini.className='campaign-mobile-survey';this.mobileMini.hidden=true;this.mobileMini.setAttribute('aria-label','Open full map');$('.hudlayer').appendChild(this.mobileMini);this.mobileMini.addEventListener('click',e=>{if(G.mode==='battle'&&B)this.look(e);else document.getElementById('mapBtn').click()});
    // its compass (the owner, 2026-12-17: "Make a compass at mini map ring as well"): the minimap is north up, so its N stands at
    // its top; on its ring a pointer of which way the view looks (World3D.looks), where the view can turn (ink-hud.css .mini-compass)
    this.compass=document.createElement('div');this.compass.className='mini-compass';this.compass.hidden=true;this.compass.setAttribute('aria-hidden','true');
    this.compass.innerHTML='<b>N</b><i hidden></i>';this.needle=this.compass.lastChild;$('.hudlayer').appendChild(this.compass);
  }
  art(name,cls){return icon(name,52,cls)}
  condition(kind,value){
    const names={fit:'Fitness',mor:'Morale',sta:'Stamina'},arts={fit:'fitness',mor:'morale',sta:'stamina'},v=Math.max(0,Math.min(100,Math.round(value))),bad=kind==='fit'&&v<50||kind==='mor'&&v<30||kind==='sta'&&v<SUPPLY.exhausted,warn=kind==='sta'&&v<SUPPLY.tired;
    return '<span class="campaign-condition'+(bad?' condition-bad':warn?' condition-warn':'')+'" data-condition="'+kind+'">'+this.art(arts[kind],'campaign-condition-art')+'<span class="campaign-condition-name">'+names[kind]+'</span><span class="campaign-condition-gauge" aria-hidden="true"><span class="campaign-condition-fill" style="width:'+v+'%"></span></span><strong>'+v+'%</strong></span>';
  }
  // (the world's HUD is up: on the map, no window over it)
  get phone(){return G.mode==='world'&&!G.modal}
  // (the round minimap: on the map, and over any fight (the field's own on a field away from the map: battle/camera.js drawFieldMini))
  get mini(){return this.phone||G.mode==='battle'&&!!B&&!G.modal}
  sync(){
    this.compass.hidden=this.mobileMini.hidden=!this.mini;const label=G.mode==='battle'?'Look there':'Open full map';if(this.mobileMini.getAttribute('aria-label')!==label)this.mobileMini.setAttribute('aria-label',label);
    HudControls.sync();
    // (each command's art laid into its button once; a button not on the page yet is passed by and tried again, never the end of the
    //  frame: a game's first HUD update on a phone stopped here on a button it did not find, the owner's stack, 2026-11-21)
    if(!this.iconsReady){let all=true;for(const [id,box] of this.commandArt){const el=document.getElementById(id);if(!el){all=false;continue}
        if(!el.querySelector('.campaign-command-art'))el.insertAdjacentHTML('afterbegin',this.art(box,'campaign-command-art'))}this.iconsReady=all}
    this.screen.classList.toggle('campaign-world',this.phone);
  }
  update(){this.sync()}
  // (the minimap laid over its spot on the map: the page measured again only when the window, the view or the minimap's box
  //  changed, else at least each second (measured each frame, after the HUD's writes, it made the browser lay the page out mid-frame))
  presentMini(face,r=worldMiniRect()){
    if(!this.mini)return false;this.shows=r;const target=this.mobileMini,key=innerWidth+'x'+innerHeight+'|'+VW+'x'+VH+'|'+r.x+','+r.y+','+r.w+','+r.h,now=performance.now(),P0=this.miniAt;
    if(!(P0&&P0.k===key&&now-P0.t<1000)){this.miniAt={k:key,t:now};// (the canvas's own box, not as a zoom's glide has it stretched: measured mid-glide, the round and its hour ring stood half as big
      // again over your band's panel, and stayed so on the whole map, where the minimap is not drawn)
      const host=target.parentNode,x0=cv.offsetLeft-host.offsetLeft,y0=cv.offsetTop-host.offsetTop,k=cv.offsetWidth/VW;
      const rim=Math.max(1,Math.min(Math.max(8,Math.ceil(UW_FRAME*k)),Math.floor(r.y*k),Math.floor((VW-r.x-r.w)*k)));
      target.style.setProperty('--phone-map-rim',rim+'px');target.style.left=x0+r.x*k-rim+'px';target.style.top=y0+r.y*k-rim+'px';target.style.width=r.w*k+2*rim+'px';
      // (its compass at its size, the pointer that far from its middle: --mini-half)
      const d=r.h*k+2*rim;target.style.height=this.compass.style.width=this.compass.style.height=d+'px';this.compass.style.setProperty('--mini-half',d/2+'px')}
    if(face.parentNode!==target){face.setAttribute('aria-hidden','true');target.replaceChildren(face)}
    this.point();return true;
  }
  // (the compass's pointer turned to where the view looks, written only when that moved a degree; none in a view that cannot turn)
  point(){const a=typeof World3D!=='undefined'&&World3D.turns()?Math.round(World3D.looks()*180/Math.PI):null;if(a===this.looked)return;
    this.looked=a;this.needle.hidden=a==null;if(a!=null)this.needle.style.transform='rotate('+a+'deg)'}
  // (a tap on it in a fight: the view looks there, the point under the finger read through what its face shows (battle/camera.js
  //  miniHit: the field's, or the map's in a fight on the map))
  look(e){const r=this.shows,c=this.mobileMini.querySelector('canvas')?.getBoundingClientRect();if(!r||!c?.width)return;
    const p={x:r.x+(e.clientX-c.left)/c.width*r.w,y:r.y+(e.clientY-c.top)/c.height*r.h};if(!B.world){const V=bview();p.x*=V.w/VW;p.y*=V.h/VH}
    const m=miniHit(p);if(m)camCentre(m.x,m.y)}
}
window.campaignHud=document.getElementById('screen')?new CampaignHud():null;
