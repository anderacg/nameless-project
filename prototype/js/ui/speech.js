'use strict';
/* ---------- a word over someone's head on the map (the owner, 2026-12-04: "If some busy and not bring the dialogue, just add a text
   callout above their head like they saying and ensure player cannot spam clicking with them"; numbers: data/dialogue.js SPEECH) ----------
   Speech.say(o, text): a bubble over o's head (its anchor: gfx/worldui.js EnemyDifficulty.worldAnchor) for a while, longer for a
   longer line, faded in and out; while it shows and SPEECH.cool seconds after, o says nothing more (busy: a click on o does
   nothing). Real time, as the map's marks are; drawn while o is in your sight. Your own stay under way (story/steps.js Steps.timer:
   an inspection) is a bubble over you with its timer. Its picture in device px (gfx/render.js devPic), Arial, made once a line ---------- */
class Speech{
  static list=new Map();
  static now(){return performance.now()/1000}
  // (o says text; false: o is still saying something, or was a moment ago)
  static say(o,text){if(!o||!text||this.busy(o))return false;const C=SPEECH,t=this.now();this.list.set(o,{text:String(text),t,end:t+Math.min(C.max,C.hold+String(text).length*C.per)});return true}
  static busy(o){const c=this.list.get(o);return !!c&&this.now()<c.end+SPEECH.cool}
  // (what o says now; null: nothing)
  static said(o){const c=this.list.get(o);return c&&this.now()<c.end?c.text:null}
  // (a line's rows, broken to SPEECH.w css px, and its size: measured once a line)
  static lay(text){const C=SPEECH,k='lay|'+text;let L=this.lays.get(k);if(L)return L;const g=this.meter||(this.meter=document.createElement('canvas').getContext('2d'));g.font=C.size+'px Arial';
    const rows=[];let row='';for(const w of text.split(' ')){const t=row?row+' '+w:w;if(row&&g.measureText(t).width>C.w){rows.push(row);row=w}else row=t}if(row)rows.push(row);
    L={rows,w:Math.ceil(Math.max(...rows.map(r=>g.measureText(r).width)))};this.lays.set(k,L);return L}
  static lays=new Map();
  /* (its picture: a pale bubble, outlined dark, its tail under its middle, its rows; with a timer (share), a bar under them filled
     that far) */
  static pic(text,share){const C=SPEECH,d=dprOf(),L=this.lay(text),[px,py]=C.pad,bar=share!=null,w=(L.w+px*2)*d,h=(L.rows.length*C.line+py*2+(bar?C.bar+3:0)+C.tail)*d,q=bar?Math.round(share*20):0;
    return devPic('speech|'+text+'|'+q,w,h,(g,W2,H)=>{const s=W2/(L.w+px*2),B=H-C.tail*s,r=4*s,m=W2/2;g.lineJoin='round';
      g.beginPath();g.moveTo(r,0);g.arcTo(W2,0,W2,B,r);g.arcTo(W2,B,0,B,r);g.lineTo(m+C.tail*s,B);g.lineTo(m,H-s);g.lineTo(m-C.tail*s,B);g.arcTo(0,B,0,0,r);g.arcTo(0,0,W2,0,r);g.closePath();
      g.fillStyle=C.fill;g.fill();g.strokeStyle=C.edge;g.lineWidth=Math.max(1,s);g.stroke();
      g.fillStyle=C.ink;g.font=C.size*s+'px Arial';g.textAlign='center';g.textBaseline='middle';L.rows.forEach((t,i)=>g.fillText(t,m,(py+C.line*(i+.5))*s));
      if(bar){const y=(py+L.rows.length*C.line+1)*s,bw=W2-px*2*s;g.fillStyle=C.track;g.fillRect(px*s,y,bw,C.bar*s);g.fillStyle=C.fillBar;g.fillRect(px*s,y,bw*q/20,C.bar*s)}})}
  // (one bubble over o, a alpha)
  static put(o,cam,c,a){const p=EnemyDifficulty.worldAnchor(o,cam),w=c.width/VS,h=c.height/VS;ctx.globalAlpha=clamp(a,0,1);EnemyDifficulty.over(p,SPEECH.up,()=>ctx.drawImage(c,snapV(p.x-w/2),snapV(p.top-SPEECH.up-h),w,h))}
  static draw(cam){if(B&&!WorldCombat.live()||G.mode==='title'){this.list.clear();return}const now=this.now(),C=SPEECH,V=vis(),T=typeof Steps!=='undefined'&&!P.stay&&!B?Steps.timer():null;
    for(const [o,c] of this.list)if(now>c.end+C.cool||o.gone||o.dead)this.list.delete(o);
    if(!this.list.size&&!T)return;ctx.save();ctx.imageSmoothingEnabled=false;
    try{for(const [o,c] of this.list){if(now>c.end||o.hid||o.inside||!inSight(o.x,o.y)||o.inView&&!o.inView(V))continue;const e=now-c.t;this.put(o,cam,this.pic(c.text),Math.min(e,c.end-now)/C.fade)}
      if(T)this.put(P,cam,this.pic(T.text+'… '+Math.ceil(T.left)+'s',T.share),1)}
    finally{ctx.restore()}}
}
onWorld(()=>Speech.list.clear());
