const engine=process.argv[2] && require('path').resolve(process.argv[2]);
if(!engine) throw Error('Supply the path to the Ashmark engine directory.');
process.chdir(__dirname);
const fs=require('fs'), {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
 try {
 const p=await b.newPage();
 p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.error(e));
 for(const name of ['pixel','buildkit','beasts','buildmodels','build-vale','build-karn','build-ashgor','build-sylvan','build-camp','defmodels','model','worldflora']){
 let content=fs.readFileSync(engine+'/'+name+'.js','utf8');
 if(name==='model')content=content.replace('const I={F:free?',[
 'PX.faces=F; PX.sample=(f,u,v)=>{',
 'const b=Math.min(3,toneOf(f.cls==="lip"?"roof":f.cls,dot(litN(f),L))+(f.sh|0));',
 'let mat,t;',
 'for(const dc of f.dec){const du=Math.floor(u)-dc.u0,dv=Math.floor(v)-dc.v0;if(du>=0&&du<dc.w&&dv>=0&&dv<dc.h){const ch=dc.rows[dc.h-1-dv][du];if(ch!=="."){[mat,t]=DCOL[ch]; break;}}}',
 'if(!mat)[mat,t]=texel(f,u,f.vo?v+f.vo:v,b,sd,2);',
 'if(mat==="glass"||mat==="fire")return [23,35,49,254];',
 'return (f.alt&&mat===f.mat&&ALTR(mat,f.alt)||ramps()[mat])[Math.min(3,Math.max(0,t))];};',
 'const I={F:free?'].join('\n'));
 await p.addScriptTag({content})
 }
 const art=await p.evaluate(()=>{
 const A={models:{},sprites:{}},size=1024,cv=PX.canvas(size,size),g=cv.getContext('2d'),im=g.createImageData(size,size);
 let x=1,y=1,line=0;
 for(const [type,seed] of [['cottage',3],['townhouse',2],['tavern',7],['keep',3],['windmill',8],['well',2],['stall',4],['smithy',4],['barn',3],['tower',1],['chapel',4],['cottage',7]]){
 const spec={type,seed,detail:2,culture:'vale',fort:2,lv:2};
 const m=PX.buildingModel(spec),faces=PX.faces.filter(f=>!f.ghost&&f.P.length>=3);
 let points=faces.flatMap(f=>f.P),min=[0,1,2].map(i=>Math.min(...points.map(a=>a[i]))),max=[0,1,2].map(i=>Math.max(...points.map(a=>a[i])));
 console.log(type,seed,JSON.stringify([min,max]),faces.length,JSON.stringify(PX.buildingModelSpec(spec).parts.filter(p=>p.k==='rotor')),JSON.stringify(m.fit));
 const verts=[],uv=[],idx=[];
 for(const f of faces){
 const local=f.P.map(q=>{const d=q.map((v,i)=>v-f.O[i]),dot=a=>a.reduce((s,n,i)=>s+n*d[i],0);return [dot(f.eu)*f.su+(f.uo||0),dot(f.ev)]});
 const u=local.map(t=>t[0]),v=local.map(t=>t[1]),u0=Math.floor(Math.min(...u)),v0=Math.floor(Math.min(...v)),w=Math.max(1,Math.ceil(Math.max(...u))-u0),h=Math.max(1,Math.ceil(Math.max(...v))-v0);
 if(x+w+2>size){x=1;y+=line+2;line=0}line=Math.max(line,h);
 if(y+h>=size)throw Error('overflow');
 for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){
 const col=PX.sample(f,u0+.5+Math.max(0,Math.min(i,w-1)),v0+.5+Math.max(0,Math.min(j,h-1)));
 im.data.set(col.length===4?col:[...col,255],((y+j)*size+x+i)*4);
 }
 const first=verts.length/3;
 f.P.forEach(([a,b,c],i)=>{verts.push(a,c+(f.prio||0)*.002,b*2);uv.push((x+u[i]-u0)/size,1-(y+v[i]-v0)/size);if(i>=2)idx.push(first,first+i-1,first+i)});
 x+=w+2;
 }
 A.models[type+seed]={verts,uv,idx};
 }
 console.log('atlas',y+line);
 const mask=PX.canvas(size,size),mg=mask.getContext('2d'),maskData=mg.createImageData(size,size);
 for(let i=3;i<im.data.length;i+=4){
 if(im.data[i]===254){maskData.data.set([255,172,67,255],i-3);im.data[i]=255}
 else maskData.data[i]=255
 }
 mg.putImageData(maskData,0,0);A.windows=mask.toDataURL();
 g.putImageData(im,0,0); A.atlas=cv.toDataURL();
 const sprite=(key,o)=>{const c=o.img||o;A.sprites[key]=[c.toDataURL(),c.width,c.height,o.ax??c.width/2,o.ay??c.height]};
 const F=PX.flora;
 for(let i=0;i<5;i++){
 for(const name of ['oak','beech','maple','pine','ash','birch'])sprite(name+i,F.treePic(name,i,2,false));
 sprite('bush'+i,F.bushPic(i,'oak'));sprite('flower'+i,F.flowersPic(i));sprite('rock'+i,F.boulderPic(i,11,true));sprite('reed'+i,F.cattailPic(i));sprite('fern'+i,F.fernPic(i));
 }
 return JSON.stringify(A,(k,n)=>typeof n==='number'?+n.toFixed(6):n)
 });
 fs.writeFileSync('assets.js','const ASSETS='+art+';');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
