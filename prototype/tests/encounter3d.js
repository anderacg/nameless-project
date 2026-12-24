'use strict';
// Nothing of the road's encounters or a grave stays a flat picture in the 3D view (gfx/roadside3d.js, gfx/graves3d.js; the owner,
// 2026-12-24: "Can you check whether the encounter and all other sprites are in 3d?").
Kit.suite(({ok,info})=>{
  const t=T,W=t.World3D;
  if(!window.THREE){
    const req=new XMLHttpRequest();req.open('GET',t.WORLD3D.lib,false);req.send();(0,eval)(req.responseText)
  }
  const view={scene:new THREE.Scene(),veiled:m=>m,veilU:{}},rs=new t.Roadside3D(view),gv=new t.Graves3D(view);
  const old={now:W.now,fires:W.fires,wagons:W.wagons,roadside:W.roadside,graves:W.graves,harbor:W.harbor,yard:W.yard,model:W.model,ctx};
  const sees=[],note=k=>(...a)=>{sees.push(k);return true};
  let drew=0;
  const pen=new Proxy({globalAlpha:1,createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:k==='drawImage'?()=>{drew++}:()=>{},set:(o,k,v)=>{o[k]=v;return true}});
  const n=(m,k)=>[...m.groups].filter(([q,g])=>g.n&&(q===k||q.startsWith(k+':'))).reduce((s,[,g])=>s+g.n,0);
  try{
    ctx=pen;W.now={up:2,x:0,y:0,L:0};W.roadside=rs;W.graves=gv;W.harbor={};
    W.fires={pit:note('pit'),camp:note('camp'),ashes:note('ashes'),smoulder:note('smoulder'),dust:note('dust')};
    W.wagons={encounter:note('cart')};W.yard=note('yard');W.model=note('model');

    // ---- every kind's things: a model, or laid on the ground
    const e={k:'toll',x:40,y:50,seed:7,dir:1,race:'human',fac:'vale'};
    rs.begin();const flat=[];
    for(const p of [{k:'fire'},{k:'embers'},{k:'smoke'},{k:'mud'},{k:'cloth'},{k:'bld'},{k:'bedroll'},{k:'basket'},{k:'barrier'},{k:'prop',w:'barrels'},{k:'prop',w:'woodpile'}]){
      const q={x:40,y:50,o:{col:'#3366aa'},n:5,s:{width:16,height:12},...p};
      if(!t.ENC_SCENE.stood(e,q,0,0))flat.push(p.k+(p.w||''))
    }
    rs.end();
    ok(!flat.length&&!drew,'every thing of an encounter stands as a model or lies on the ground'+(flat.length?': flat '+flat:''));
    ok(['pit','camp','ashes','smoulder','yard','model'].every(k=>sees.includes(k)),'fires, embers and smoke are the fires\' own; mud and a cloth lie on the land; a tent its model');
    ok(n(rs,'bedroll')===1&&n(rs,'straps')===1&&n(rs,'barrier')===1&&n(rs,'ribbon')===1&&n(rs,'barrel')===3&&n(rs,'woodpile')===1,'a bedroll, a barrier in its colours, barrels, a woodpile stand once each');

    // ---- the graves: each kind, each look
    const kinds=['cairn','grave','small','stone','tomb','remains','crypt'];
    gv.begin();for(const kind of kinds)for(let s=1;s<=t.GRAVES3D.looks;s++)gv.stand({x:s*60,y:80,kind,seed:s},2,1.5,'#aa3344');gv.end();
    ok(kinds.every(k=>n(gv,k)===4),'every kind of grave has its model, '+t.GRAVES3D.looks+' looks each');
    ok(n(gv,'flame')===4*(2+4+2)&&n(gv,'cloth')===4&&n(gv,'drape')===4,'candles burn, a cairn\'s cloth waves, a crypt shows its house\'s colours');
    drew=0;sees.length=0;const S=t.GraveArt.sprite('stone',3);gv.begin();t.GraveArt.put(S,S.ground,0,0);t.GraveArt.put(S,S.cv,0,0,{x:9,y:9,kind:'stone',seed:3});gv.end();
    ok(!drew&&sees.join()==='yard'&&n(gv,'stone')===1,'in the 3D view its ground is laid on the land and its picture not drawn');
    {const ents=[],g=(x,y)=>({x,y,kind:'stone',seed:2,plot:1,inView:()=>true});t.GraveArt.plot(ents,{x:0,y:0},99,null,[g(100,100),g(130,100)]);gv.begin();for(const q of ents)q.f();gv.end();
     ok(ents.every(q=>q.st)&&n(gv,'gate')===1&&n(gv,'wall')>20&&!drew,'a family\'s wall and its gate stand, '+n(gv,'wall')+' stones')}

    // ---- sound shapes, none too heavy
    let most=0,bad=[];
    for(const m of [rs,gv])for(const [k,g] of m.groups){const a=g.geo.attributes.position;most=Math.max(most,a.count/3);if(!a.count||![...a.array].every(Number.isFinite))bad.push(k)}
    ok(!bad.length&&most<2600,'every part a sound shape'+(bad.length?': '+bad:''));info('the heaviest '+Math.round(most)+' faces');
    {const again=new t.Graves3D(view),differ=kinds.filter(k=>[...gv.groups.keys()].filter(q=>q.startsWith(k+':')).some(q=>{const a=gv.groups.get(q).geo.attributes.position.array,b=again.build(q).geo.attributes.position.array;return a.length!==b.length||a.some((v,i)=>v!==b[i])}));
     ok(!differ.length,'made twice, a grave is the same: nothing by chance'+(differ.length?': '+differ:''))}
    W.now=null;drew=0;t.GraveArt.put(S,S.cv,0,0,{x:9,y:9,kind:'stone',seed:3});ok(drew===1,'in the 2D view the picture as before')
  }finally{
    ctx=old.ctx;Object.assign(W,{now:old.now,fires:old.fires,wagons:old.wagons,roadside:old.roadside,graves:old.graves,harbor:old.harbor,yard:old.yard,model:old.model})
  }
});
