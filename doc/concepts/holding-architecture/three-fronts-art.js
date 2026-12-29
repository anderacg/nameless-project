'use strict'

const passMaterials = {
  highland: {
    name:'Highland', stone:['#383441','#584f54','#7a7071','#9d9183','#c4b49b','#ead3ad'],
    roof:['#142937','#224554','#276167','#37837c','#57a48b','#a3ceaa'],
    trim:['#30242b','#623f32','#945934','#cc863d','#eab75e','#ffe39c'],
    grass:['#2c4034','#415339','#526039','#647347','#87944e'], floor:'#48504a',rock:'#353c4b'
  },
  frost: {
    name:'Frostpeak',stone:['#27283c','#404360','#606684','#8489a1','#afb6cb','#d1e2ec'],
    roof:['#1b2034','#323752','#444971','#555e8d','#778eb3','#a3c4db'],
    trim:['#351e29','#632c30','#a74332','#ce6640','#f4a768','#ffdf9e'],
    grass:['#657b91','#8b9eac','#adbec8','#c9dada','#e6f4f0'], floor:'#637386',rock:'#34405c'
  },
  dune: {
    name:'Sunstone',stone:['#482f33','#7f4838','#a96443','#c88656','#e6aa6d','#ffd992'],
    roof:['#142e3d','#184657','#246275','#37888b','#59b39e','#c3dbac'],
    trim:['#321f30','#603130','#923e29','#cb602b','#eda648','#ffe7a3'],
    grass:['#97633e','#ad7849','#c78a52','#d59b60','#f2c079'],floor:'#9b724e',rock:'#804a38'
  }
}
const cedar=['#281d25','#492b26','#703e2b','#985332','#c08246','#e6b376']
const brick=['#281e2a','#502b2c','#76382c','#a94d30','#ce6b3d','#ffac61']
const iron=['#161922','#282835','#414252','#565a6a','#7e8291','#b4b5b9']
const canvasCloth=['#32252a','#674033','#9c6944','#c59459','#e7c285','#fff0ba']

// All textures are painted once per material change, in map pixels.
class PassArt {
  constructor(g,style){
    this.g=g
    this.p=passMaterials[style]
    this.s=this.p.stone
    this.r=this.p.roof
    this.t=this.p.trim
    this.snow=style==='frost'
    this.dry=style==='dune'
    this.state=631
  }
  rand(n){
    this.state=this.state*16807%2147483647
    return Math.floor(this.state*n/2147483647)
  }
  box(x,y,w,h,c){
    this.g.fillStyle=c
    this.g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  stroke(x,y,u,v,c,size=1){
    const n=Math.max(Math.abs(u-x),Math.abs(v-y),1)
    for(let i=0;i<=n;i++)this.box(x+(u-x)*i/n,y+(v-y)*i/n,size,size,c)
  }
  glow(x,y,r,c){
    const g=this.g,light=g.createRadialGradient(x,y,0,x,y,r)
    light.addColorStop(0,c);light.addColorStop(1,'#ff860000')
    this.box(x-r,y-r,2*r,2*r,light)
  }
  stone(x,y,w,h,p=this.s){
    this.box(x,y,w,h,p[0])
    for(let j=0;j<h;j+=5){
      const row=Math.min(5,h-j)
      for(let i=0;i<w;){
        const width=Math.min(w-i,i===0&&j%10?5:8+this.rand(9))
        const shade=2+this.rand(2)
        this.box(x+i,y+j,width-1,row-1,p[shade])
        this.box(x+i,y+j,width-1,1,p[shade+1])
        if(row>2)this.box(x+i+1,y+j+1,1,row-2,'#ffe9bf24')
        if(width>6&&row>3)this.box(x+i+2+this.rand(width-5),y+j+2,2,1,p[shade-1])
        i+=width
      }
    }
    this.box(x+w-5,y,5,h,'#16182960')
  }
  cap(x,y,w){
    this.box(x-1,y,w+2,6,this.s[0])
    this.box(x,y,w,4,this.s[3])
    this.box(x,y,w,2,this.snow?'#f0fcff':this.s[5])
    for(let i=4;i<w;i+=11)this.box(x+i,y,1,4,this.s[1])
    if(this.snow)for(let i=0;i<w;i+=5)this.box(x+i,y-1,5,this.rand(4)+2,'#e5f4fb')
  }
  roof(x,y,w,h,p=this.r,hip=true){
    const step=4
    this.box(x-w/2,y,w,4,p[0])
    for(let j=0;j<h;j+=step){
      const edge=Math.floor(j*(hip ? .75 : .18))
      const a=x-w/2+edge,b=x+w/2-edge,v=y-j
      this.box(a-1,v-4,b-a+2,5,p[0])
      for(let i=a;i<b;){
        const n=Math.min(i===a&&j%8?4:7+this.rand(3),b-i)
        const lit=(i<x+w*.17?3:2)+this.rand(2)
        this.box(i,v-4,n-1,4,p[lit])
        this.box(i,v-1,n-1,1,p[lit-2])
        this.box(i+1,v-2,Math.min(3,n-1),1,p[lit+1])
        this.box(i,v-4,n-1,1,'#0c172844')
        if(this.snow&&(j>=h-4||this.rand(7)===0))this.box(i,v-4,n,2+this.rand(2),'#dceaf1')
        i+=n
      }
      for(const i of [a,b-3])this.box(i,v-4,3,4,this.t[3])
    }
    const d=Math.floor((h-4)*(hip ? .75 : .18))
    this.box(x-w/2+d-2,y-h-3,w-d*2+4,4,p[0])
    this.box(x-w/2+d-1,y-h-3,w-d*2+2,2,this.snow?'#ffffff':this.t[4])
    for(const dir of [-1,1])this.box(x+dir*(w/2-d)-1,y-h-6,3,6,this.t[4])
  }
  slit(x,y,lit=false){
    this.box(x-3,y-2,7,12,this.s[1])
    this.box(x-2,y-1,5,10,'#141320')
    this.box(x-1,y,2,7,lit?'#ffd16c':'#101527')
    this.box(x-3,y+9,7,2,this.s[4])
    if(lit)this.glow(x,y+3,10,'#ff84208a')
  }
  arch(x,y,r,fire=false){
    const top=y-r
    for(let d=-r-4;d<=r+4;d++){
      const h=Math.round(Math.sqrt((r+4)**2-d*d))
      this.box(x+d,top-h,1,h+r+1,this.s[4])
      if(Math.abs(d)<=r){
        const m=Math.round(Math.sqrt(r*r-d*d))
        this.box(x+d,top-m,1,r+m+1,'#181523')
      }
    }
    for(let i=0;i<=8;i++){
      const a=i*Math.PI/8
      this.stroke(x+r*Math.cos(a),top-r*Math.sin(a),x+(r+4)*Math.cos(a),top-(r+4)*Math.sin(a),this.s[1])
    }
    this.box(x-2,top-r-5,5,7,this.t[4])
    for(let j=0;j<r;j+=5)for(const d of [-r-4,r+1])this.box(x+d,top+j,4,1,this.s[1])
    if(fire){
      for(let d=-r+1;d<r;d++){
        const h=this.rand(r)+3
        this.box(x+d,y-h,1,h,'#ed4c19');this.box(x+d,y-h/2,1,h/2,'#ffe275')
      }
      this.glow(x,y-5,29,'#ff7b16c4')
    }
  }
  torch(x,y){
    this.box(x-2,y,5,7,iron[0]);this.box(x-3,y-2,7,3,iron[2])
    this.box(x-2,y-7,5,6,'#fe8d2f');this.box(x-1,y-8,3,6,'#ffe294')
    this.glow(x,y-5,16,'#ff912477')
  }
  tower(x,y,w,h,spire=false){
    const a=x-w/2,v=y-h
    this.box(a-3,v+9,w+13,h,'#13132579')
    this.box(a-2,v,w+4,h+2,'#161524')
    this.stone(a,v,w,h)
    this.box(a,v,w,7,'#110e2044')
    this.cap(a-2,y-5,w+4)
    this.cap(a-3,v+2,w+6)
    this.slit(x,v+13)
    if(h>33)this.box(a,v+26,w,2,this.t[3])
    if(spire)this.roof(x,v+1,w+10,16)
    else{
      this.box(a-2,v-6,w+4,8,this.s[1])
      for(let i=-2;i<=w-4;i+=Math.floor((w-3)/2)){
        this.box(a+i,v-9,6,10,this.s[3])
        this.box(a+i,v-9,6,3,this.snow?'#e8f9ff':this.s[5])
      }
    }
  }
  wall(x,y,w){
    this.box(x+4,y-20,w,31,'#13132080')
    this.stone(x,y-24,w,25)
    this.box(x,y-24,w,5,'#12132362')
    this.box(x,y-3,w,4,this.s[1])
    this.cap(x,y-28,w)
    this.box(x,y-34,w,6,this.s[1])
    for(let i=0;i<w-9;i+=13){
      this.box(x+i,y-37,9,11,this.s[3])
      this.box(x+i,y-37,9,3,this.snow?'#f6ffff':this.s[5])
      this.box(x+i+7,y-34,2,8,this.s[2])
    }
    for(let i=18;i<w-10;i+=32)this.slit(x+i,y-16)
  }
  stronghold(x,y,keep){
    const w=keep?128:106
    this.box(x-w/2,y-25,w+9,33,'#1416227a')
    this.stone(x-w/2,y-30,w,31)
    this.cap(x-w/2,y-5,w)
    this.roof(x,y-28,w+8,16,keep?this.r:iron,false)
    if(keep){
      for(const d of [-1,1]){
        this.box(x+d*42-6,y-27,12,20,iron[0])
        this.box(x+d*42-5,y-26,10,18,this.r[3])
        this.box(x+d*42-1,y-24,2,14,this.t[4])
        this.box(x+d*42-4,y-20,8,2,this.t[4])
      }
    }
    for(const d of [-1,1]){
      this.tower(x+d*w/2,y+2,24,keep?35:32,!keep)
      this.slit(x+d*26,y-18,true)
      this.torch(x+d*17,y-9)
    }
    this.arch(x,y,10)
    if(!keep)this.roof(x,y-23,45,16,this.r)
  }
  cottage(x,y,w,p,variant){
    this.box(x-w/2-2,y-23,w+9,29,'#13122379')
    this.box(x-w/2,y-24,w,24,cedar[1])
    this.box(x-w/2+2,y-20,w-4,17,this.dry?this.s[4]:'#c9a178')
    this.stone(x-w/2,y-5,w,6)
    this.box(x-w/2,y-19,w,4,'#31232a77')
    for(const d of [-1,1]){
      const edge=x+d*(w/2-2)
      this.box(edge-1,y-21,3,19,cedar[1])
      this.stroke(edge,y-6,x+d*9,y-18,cedar[2],2)
    }
    for(const d of [-1,1]){
      this.box(x+d*7-2,y-20,3,18,cedar[2])
      this.box(x+d*12-2,y-14,5,7,cedar[1])
      this.box(x+d*12-1,y-13,3,4,variant?'#ffce79':'#3a3442')
    }
    this.box(x-4,y-13,9,13,cedar[1])
    for(let i=0;i<3;i++)this.box(x-3+i*2,y-11,1,10,cedar[3])
    if(this.dry&&variant){
      this.cap(x-w/2-2,y-24,w+4)
      for(let i=0;i<w;i+=8)this.box(x-w/2+i,y-28,4,5,this.s[4])
    }else{
      this.roof(x,y-20,w+6,variant?16:12,p,!!variant)
      if(variant)this.stone(x+6,y-42,7,14)
    }
  }
  foundry(x,y){
    this.cottage(x+27,y-3,44,iron,0)
    this.stone(x-52,y-34,58,34,brick)
    for(const [a,h] of [[-39,64],[-18,53]]){
      this.stone(x+a-7,y-h,14,h-21,brick)
      for(const j of [0,12,24])this.box(x+a-8,y-h+j,16,3,iron[1])
      this.box(x+a-6,y-h-2,12,2,'#ff8c37')
      this.glow(x+a,y-h,16,'#ee58276b')
      for(let i=0;i<8;i++)this.box(x+a+i-6,y-h-6-i*3,8+this.rand(8),6,'#201e2b3a')
    }
    this.roof(x-24,y-23,64,12,iron,false)
    for(const d of [-39,-12])this.arch(x+d,y,8,true)
    this.torch(x+45,y-4)
  }
  barracks(x,y){
    this.cottage(x-13,y,80,this.r,1)
    if(this.dry)this.roof(x-12,y-14,54,8,this.r,false)
    for(const d of [-45,-28,4,18]){
      this.box(x+d-3,y-17,8,12,cedar[1])
      this.box(x+d-2,y-16,6,9,this.t[3])
      this.box(x+d,y-16,2,9,this.t[5])
    }
    this.tower(x+37,y+1,25,38,!this.dry)
    for(let i=0;i<4;i++){
      const u=x-57+i*5
      this.box(u,y-26,2,26,cedar[3]);this.box(u-1,y-29,4,5,iron[5])
    }
    this.box(x-59,y-12,22,3,cedar[2])
  }
  tent(x,y,w,h,p,stall=false){
    const a=x-w/2
    this.box(a-2,y-h/2,w+9,h/2+6,'#17141f6b')
    if(stall){
      this.box(a,y-h+3,w,h-3,cedar[1])
      for(let i=0;i<w;i+=6){
        this.box(a+i,y-h,6,14,i%12?p[3]:canvasCloth[5])
        this.box(a+i,y-h+11,6,4,i%12?p[2]:canvasCloth[3])
        this.box(a+i,y-h+15,5,2,i%12?p[3]:canvasCloth[4])
      }
      this.box(a,y-6,w,6,cedar[3])
      for(let i=0;i<14;i++)this.box(a+this.rand(w-3),y-9+this.rand(4),3,3,this.rand(2)?p[4]:this.t[5])
      return
    }
    for(let j=0;j<h;j++){
      const d=Math.round((1-j/h)*w*.44+3)
      this.box(x-d,y-j,d*2,1,p[1])
      this.box(x-d+1,y-j,d,1,p[4])
      this.box(x,y-j,d-1,1,p[2])
      this.box(x-d*.58,y-j,2,1,p[3])
      this.box(x+d*.44,y-j,2,1,p[3])
      if(j<h*.56)this.box(x-d*.36,y-j,Math.round(d*.55),1,iron[0])
    }
    this.box(x-2,y-h-4,3,7,cedar[3])
    this.stroke(x-3,y-h+3,a-6,y+2,canvasCloth[3])
  }
  rock(x,y,w,h,p){
    for(let j=0;j<h;j+=2){
      const d=Math.floor(Math.abs((j/h)-.5)*w*.6)+this.rand(2)
      this.box(x+d,y+j,w-d*2,2,j>h*.42?p[1]:p[3])
      this.box(x+w*.56,y+j,Math.max(1,w*.44-d),2,p[2])
      if(j<4)this.box(x+d,y+j,w-d*2,2,p[4])
    }
  }
  palm(x,y,h){
    const top=y-h
    this.stroke(x,y,x+3,top,'#6b3b28',4)
    for(let j=0;j<h;j+=5)this.box(x+3-Math.floor(j*3/h),top+j,3,2,'#cc9455')
    for(const [dx,dy] of [[-16,-2],[14,3],[-11,-10],[9,-9],[-8,5],[8,6]]){
      for(let i=0;i<12;i++){
        const u=x+3+dx*i/12,v=top+dy*i/12-4*Math.sin(i*Math.PI/12)
        this.box(u,v,3,5,'#385035')
        this.box(u,v,3,2,i<6?'#779247':'#a4ac54')
      }
    }
  }
  tree(x,y,h){
    const p=['#152831','#1f3736','#2b5143','#407052','#63855a']
    this.box(x-2,y-11,4,12,cedar[1])
    for(let i=0;i<4;i++){
      const v=y-i*h*.17-4,d=Math.round(h*(.31-i*.042))
      for(let j=0;j<d+3;j+=2){
        const w=d-j*.71+this.rand(2)
        this.box(x-w,v-j,2*w,3,p[1])
        this.box(x-w,v-j,w+this.rand(4),3,p[2+i%2])
        if(j>d*.6)this.box(x-w,v-j,w,2,this.snow?'#c1d5e3':p[4])
      }
    }
  }
  ground(){
    const grass=this.p.grass
    this.box(0,0,540,570,this.p.floor)
    this.box(0,365,540,205,grass[1])
    for(let i=0;i<2100;i++){
      const x=this.rand(540),y=this.rand(570)
      this.box(x,y,5+this.rand(19),3+this.rand(7),this.rand(2)?'#0b111c18':'#efe5a40d')
    }
    for(let i=0;i<6900;i++){
      const x=this.rand(540),y=this.rand(570),n=this.rand(5)
      this.box(x,y,2+this.rand(4),1+this.rand(3),y>366?grass[n]:'#1d161f35')
      if(y>366&&n===3)this.box(x,y-3,1,4,grass[4])
    }
    const rock=[iron[0],this.dry?'#513441':'#222636',this.p.rock,this.dry?'#955638':'#4a505d',this.snow?'#acbfd1':this.dry?'#ce8853':'#626771']
    for(let y=-20;y<335;y+=9){
      for(const d of [-1,1]){
        const extent=Math.max(0,224-1.38*y)+this.rand(14)
        for(let x=0;x<extent;x+=21)this.rock(270+d*(270-x)-18,y,24+this.rand(24),17+this.rand(18),rock)
      }
    }
    const track=this.dry?'#bc8050':this.snow?'#878487':'#88755f'
    for(const [size,color] of [[22,'#332c35'],[19,'#605652'],[15,track]]){
      for(const [a,b] of links){
        const [,x,y]=posts[a],[,u,v]=posts[b]
        this.stroke(x-size/2,y-size/2,u-size/2,v-size/2,color,size)
      }
    }
    for(const [a,b] of links){
      const [,x,y]=posts[a],[,u,v]=posts[b]
      for(let i=0;i<115;i++){
        const f=this.rand(100)/100
        this.box(x+f*(u-x)-8+this.rand(16),y+f*(v-y)-8+this.rand(16),4,2,this.rand(2)?'#4d3b3340':'#ffdead47')
      }
    }
    for(let y=396;y<590;y+=11)for(let j=0;j<9;j++){
      const x=this.rand(540)
      if(Math.abs(x-270)<=221-(y-395)*.8)continue
      if(!this.dry)this.tree(x,y,18+this.rand(23))
      else if(this.rand(8)===0)this.palm(x,y,20+this.rand(18))
      else this.rock(x,y,6+this.rand(8),6+this.rand(8),this.s)
    }
  }
  paint(){
    this.ground()
    this.state=91
    for(const x of [192,284])this.wall(x,91,64)
    this.stronghold(270,58,true)
    for(const d of [-1,1]){
      this.tower(270+d*86,101,20,25)
      this.torch(270+d*26,103)
      for(let i=1;i<=4;i++)this.wall(270+d*(86+i*6)-5,91+i*9,11)
      this.wall(270+d*133-27,128,54)
      this.tower(270+d*159,132,18,27)
    }
    this.stronghold(270,164,false)
    this.foundry(83,183)
    this.barracks(457,183)
    for(const [x,y,w,p,v] of [[31,267,40,brick,1],[131,271,50,cedar,0],[39,311,46,cedar,0],[124,319,38,iron,1],[406,271,44,iron,0],[501,265,48,this.r,1],[388,315,42,this.r,1],[494,309,46,brick,0]]){
      this.cottage(x,y,w,p,v)
    }
    this.tent(270,266,48,30,cedar,true)
    this.tent(226,282,42,28,brick,true)
    this.tent(314,282,42,28,this.r,true)
    this.wall(14,366,225)
    this.wall(301,366,138)
    this.wall(477,366,49)
    for(const x of [17,164,376,524])this.tower(x,370,23,38,x===17||x===524)
    for(let i=0;i<50;i++){
      const d=this.rand(58)-29
      if(Math.abs(d)>7)this.rock(453+d,343+this.rand(30),5+this.rand(9),6+this.rand(6),this.s)
    }
    for(const x of [50,94]){
      for(const d of [-6,6]){
        this.stroke(x+d+6,333,x+d-2,373,cedar[0],5)
        this.stroke(x+d+7,333,x+d-1,373,cedar[4],2)
      }
      for(let i=0;i<8;i++)this.box(x-i+2,335+i*5,12,2,canvasCloth[4])
    }
    this.stone(231,341,78,52)
    this.tower(227,395,30,54,true)
    this.tower(313,395,30,54,true)
    this.roof(270,344,62,12,iron,false)
    this.arch(270,395,17)
    for(let j=0;j<7;j++)this.box(257+j*4,362,2,8,this.s[2])
    for(const d of [-1,1])this.torch(270+d*26,378)
    for(const [x,y,w,h,p] of [[195,498,40,26,canvasCloth],[346,494,38,25,cedar],[231,506,34,26,cedar],[307,510,44,33,canvasCloth],[270,499,55,39,canvasCloth]])this.tent(x,y,w,h,p)
    for(const x of [152,385]){
      this.box(x-7,521,15,3,iron[1])
      this.stroke(x-9,521,x+7,514,cedar[3],3)
      this.stroke(x-7,514,x+9,521,cedar[3],3)
      for(let i=0;i<22;i++)this.box(x-5+this.rand(10),518-this.rand(11),3,5,this.rand(2)?'#ee5e29':'#ffd15f')
      this.glow(x,516,23,'#ff922695')
    }
  }
}
