'use strict';
/* ---------- PX engine: a 32-px paper doll, a DRAFT (the owner, 2026-12-01: "What if we can improve the sprite to be 32x32 size (just
   draft first)"). Not loaded by the game nor the wiki: only its viewer, engine/dolls32.html. The same idea as doll.js at twice its
   resolution: a hand-made skeleton (each pixel a body region and a shade 0 lit ... 3 the edge), parts laid over it by slot, no outline
   (the edge each part's darkest tone), the owner's style (a small head turned a little, arms hanging and flaring to the hands at the
   hips, an A stance, muted cloth, dark straps, a shadow underfoot), with what the extra pixels allow: brow, nose and jaw shading (no
   eyes), a thumb, folds in cloth, a belt's buckle, boots' cuffs, shoulders, mail's rings, plate's shine. Plain script on window.PX:
   PX.doll32(spec), PX.DOLL32 ---------- */
(function(PX){
  /* the skeleton, 19 wide, 28 rows over a shadow row (regions as doll.js: s scalp, f face, n neck and shoulders, c chest, b belly,
     u upper arm, l forearm, h hand, p hips, t thigh, k knee and shin, o foot). Its left half his right (the weapon hand), its right his
     left; facing the picture's left (mirrored to face right). Head rows 0-5 (forehead 2, brow 3, nose 4, mouth and jaw 5), neck 6,
     shoulders 7-8, chest 9-11, waist 12-13, belt 14, hips 15-16 (the hands beside them, the thumb forward), thighs 17-20, knee 21,
     shins 22-25, feet 26-27 */
  const SKEL=[
    ['.......ssss........','.......0112........'],
    ['......ssssss.......','......001123.......'],
    ['......fffsss.......','......000123.......'],
    ['......fffffs.......','......011023.......'],
    ['.....ffffffs.......','.....1010023.......'],
    ['......fffff........','......20113........'],
    ['........nnn........','........223........'],
    ['.....nnnnnnnnn.....','.....210000123.....'],
    ['...uunnnnnnnnnuu...','...1001000001223...'],
    ['..uuucccccccccuuu..','..102100001122223..'],
    ['..uuucccccccccuuu..','..102100011222223..'],
    ['.uuu.ccccccccc.uuu.','.102.210001123.223.'],
    ['.lll..bbbbbbb..lll.','.102..2100123..223.'],
    ['.lll..bbbbbbb..lll.','.102..1100122..223.'],
    ['.lll.ppppppppp.lll.','.102.210000123.223.'],
    ['lll..ppppppppp..lll','102..210001123..223'],
    ['hhhh.ppppppppp.hhhh','1010.210010123.1223'],
    ['hhh..ttttttttt..hhh','102..210121123..223'],
    ['.hh..tttt.tttt..hh.','.12..2001.1123..23.'],
    ['.....tttt.tttt.....','.....2001.1123.....'],
    ['.....tttt.tttt.....','.....2011.1223.....'],
    ['.....kkkk.kkkk.....','.....2001.1123.....'],
    ['....kkkk...kkkk....','....2101...1223....'],
    ['....kkk.....kkk....','....201.....123....'],
    ['....kkk.....kkk....','....201.....123....'],
    ['....kkk.....kkk....','....312.....223....'],
    ['...oooo....oooo....','...1002....1123....'],
    ['..ooooo...ooooo....','..23333...23333....']];
  SKEL.forEach(([a,b],i)=>{if(a.length!==19||b.length!==19)throw new Error('doll32 row '+i)});
  // the cell: 32 x 32, the skeleton's middle column at OX+9, his feet on row FOOT, the shadow under them; drawn on a grid M wider each
  // side (a weapon raised, a spear's head) and cut to what is drawn
  const D={W:32,H:32,OX:6,FOOT:30,M:10,MID:9};
  // the races: skin, rows taken out (drop: a dwarf's neck, a chest, a thigh and a shin row), wide (the middle column doubled: the
  // body that many px broader, the head kept), and their own (beard, tusk, brow)
  const RACES={human:{skin:'skin'},dwarf:{skin:'dwarf',drop:[6,10,19,23],wide:2,beard:true},orc:{skin:'orc',drop:[6],wide:2,tusk:true,brow:true,moves:[['sf','',-1,1,0,5]]}};
  /* materials, four tones each: doll.js's (MAT), and these */
  const MAT={fur:['#d0ccc0','#a8a498','#7c786e','#545048'],furB:['#9a7a56','#7a5a3a','#5a4028','#3a2a1a'],forest:['#6c9a50','#4e7a3a','#36582a','#22381c'],
    dark:['#56525e','#3e3a46','#2c2832','#1c1a20'],crimson:['#b8343e','#8a1e2a','#64141e','#400c12'],teal:['#5aa8b2','#3f8a96','#2c6670','#1c444c'],
    white:['#f2f0e6','#d8d4c4','#aea898','#807a6c'],banner:['#f6d86a','#e0b23a','#b0821e','#7a5412'],linen:['#ece6cc','#c8c2a6','#9c967e','#726c5a'],
    dleather:['#6e4a34','#523424','#3a2418','#26160e'],bone:['#f0ecd8','#d8d0b4','#aaa288','#7a7460'],tan:['#cb804a','#a15735','#682a19','#402830'],olive:['#ebe185','#beb050','#8e8e37','#5d6527'],rust:['#a86440','#80482c','#5c321e','#3c2012'],smear:['#fbf8ec','#d8d6cc','#b4b4aa','#909088']};
  const HAIR={brown:'brown',blond:'blond',black:'black_h',ginger:'ginger',grey:'greyh'};
  const SHADOW=['#000037','#1f2303'];
  const shadeHex=(c,f)=>PX.shade?PX.shade(c,f):c,rampHex=c=>[shadeHex(c,1.28),c,shadeHex(c,.74),shadeHex(c,.52)];
  const BASE=()=>PX.DOLL&&PX.DOLL.MAT||{};
  /* the parts by slot, in the order laid on (back first: what hangs behind him, drawn before his body).
     cover: the regions it colours; rows: only these skeleton rows; cols: only these columns; dark: tones a step darker; tex: its
     surface (mail rings, plate shine, cloth folds, quilting, fur, hair strands, laces); skirt: rows [from, to] the part closes over
     the gap between his legs, a pixel wider at its hem; open: the neck's opening left skin (rows, cols); shape: pixels of its own,
     rows of tones ('0'-'3' its material, 'a'-'d' a second m2, '.' none) at a skeleton (column, row), on the head or the body */
  const SLOTS=['back','legs','boots','shirt','tunic','armour','arms','tabard','belt','strap','gear','hair','beard','head','crest','neck'];
  const PARTS={
    hose:{slot:'legs',cover:'ptk'},breeches:{slot:'legs',cover:'pt'},
    boots:{slot:'boots',cover:'ok',rows:[22,27],cuff:true},shoes:{slot:'boots',cover:'o'},
    greaves:{slot:'boots',cover:'ko',rows:[21,27],tex:'plate',dark:0},gauntlets:{slot:'arms',cover:'h',tex:'plate'},
    shirt:{slot:'shirt',cover:'ncbul',rows:[7,16],open:[[7,8],[8,10]],tex:'crease'},
    tunic:{slot:'tunic',cover:'ncbulpt',rows:[7,20],skirt:[17,20],tex:'fold',open:[[7,8],[8,10]]},
    jerkin:{slot:'tunic',cover:'ncbpt',rows:[7,19],skirt:[17,19],tex:'quilt',open:[[7,7],[8,10]]},
    robe:{slot:'tunic',cover:'ncbulptko',rows:[7,26],skirt:[17,26],tex:'fold',open:[[7,7],[8,10]]},
    mail:{slot:'armour',cover:'ncbupt',rows:[7,19],skirt:[17,19],tex:'mail',jag:true},
    plate:{slot:'armour',cover:'ncbp',rows:[7,15],tex:'plate',pauldron:true},
    vambraces:{slot:'arms',cover:'ul',tex:'plate'},
    tabard:{slot:'tabard',cover:'cbpt',rows:[9,20],cols:[5,13],skirt:[17,20],tex:'fold'},
    surcoat:{slot:'tabard',cover:'ncbpt',rows:[8,21],cols:[5,13],skirt:[17,21],tex:'fold'},
    belt:{slot:'belt',line:'belt'},sash:{slot:'belt',line:'sash'},strap:{slot:'strap',line:'strap'},
    satchel:{slot:'gear',bag:true},
    // (a cross on a surcoat)
    cross:{slot:'gear',shape:{at:'body',c:8,row:10,rows:['.1.','111','.1.','.1.','.2.']}},
    // hair: a crop (the scalp, a fringe at the brow, no hair beside the face), worn longer down his back, none
    crop:{slot:'hair',cover:'s',tex:'hair',shape:{at:'head',c:8,row:2,rows:['1']}},
    long:{slot:'hair',cover:'s',tex:'hair',shape:{at:'head',c:10,row:2,rows:['..1','..12','.122','.123','..23']}},
    bald:{slot:'hair'},topknot:{slot:'hair',shape:{at:'head',c:9,row:-2,rows:['.1','12','.3']}},
    // beards: a full one over his jaw and down his chest (a dwarf's), a braid (Brann's: his jaw, then a braid tied twice)
    beard:{slot:'beard',jaw:true,shape:{at:'head',c:6,row:5,rows:['.0001.','00111','01112','.1122','.122.','..2..']}},
    braid:{slot:'beard',jaw:true,shape:{at:'head',c:7,row:5,rows:['011','.12','.01','.a.','.12','.01','.12','.a.','.2.']}},
    // the head: a cap (a leather or quilted coif over the scalp, its seam), a hood (its peak over the brow, the cowl behind his head
    // and round his neck onto his shoulders), a kettle helm (its brim), a great helm (face and all: a sight, breaths, a cross of
    // bands), a nasal helm (a dwarf's: a bar down his nose), a pelt mantle (fur over the shoulders)
    cap:{slot:'head',cover:'s',rows:[0,2],shape:{at:'head',c:6,row:2,rows:['01']}},
    hood:{slot:'head',cover:'s',hood:true,shape:{at:'head',c:4,row:-1,rows:[
      '...0111','..0....2','.0......2','.1......2','........2','........3','.......23','...011223','.0011111223','12.......23']}},
    kettle:{slot:'head',cover:'s',rows:[0,1],shape:{at:'head',c:4,row:-1,rows:['...0112','..001122','..001122','0001111223']}},
    great:{slot:'head',cover:'sf',great:true,shape:{at:'head',c:5,row:-1,rows:['..00112','.0011223','0.......3','0.......3','0.......3','0.......3','.0.....23','..00112..']}},
    nasal:{slot:'head',cover:'s',rows:[0,2],shape:{at:'head',c:6,row:-1,rows:['.0112','','','1','2']}},
    plume:{slot:'crest',shape:{at:'head',c:7,row:-5,rows:['..011','.0112','01122','.112.','..2..']}},
    feather:{slot:'crest',shape:{at:'head',c:11,row:-3,rows:['..0','.01','.1.','12.']}},
    mantle:{slot:'neck',tex:'fur',shape:{at:'body',c:2,row:6,rows:['.....00112','..00111111222','001111111112223','0.1.1.1.1.2.2.3']}},
    scarf:{slot:'neck',shape:{at:'body',c:6,row:6,rows:['.0011122.','..01112..','.......12','.......12','........2']}},
    pauldron:{slot:'gear'}};
  // the weapons, each drawn upright (its point up) with its grip at [gx, gy]: its letters' materials and tones; a shield the same
  const KEY={a:['steel',0],b:['steel',1],c:['steel',2],d:['steel',3],w:['wood',1],x:['wood',2],y:['wood',3],g:['gold',0],G:['gold',2],
    l:['leather',1],L:['leather',3],i:['iron',1],I:['iron',3],s:['linen',1],t:['team',0],T:['team',1],U:['team',2],V:['team',3],o:['steel',0],O:['steel',2],r:['iron',0],R:['iron',2]};
  const WEAPONS={
    sword:{g:[2,12],rows:['..a..','..ab.','..ab.','..ab.','..ab.','..ab.','..ab.','..ab.','..ab.','..ab.','gggGG','..lL.','..lL.','..gG.']},
    axe:{g:[4,13],rows:['...xw','.aiiw','aiiIw','aiiIw','aiIIw','.iIIw','..IIx','...Iw','....x','....w','....x','....w','....x','....w','....x','....y']},
    spear:{g:[1,21],rows:['.a.','.ab','aab','aab','.ab','.c.','.d.','.w.','.x.','.w.','.x.','.w.','.x.','.w.','.x.','.w.','.x.','.w.','.x.','.w.','.x.','.w.','.x.','.w.','.x.','.w.','.x.','.w.','.x.','.y.']},
    staff:{g:[1,13],rows:['.wx.','wwxx','.wx.','.TU.','.UV.','.wx.','.wx.','.wx.','.wx.','.wx.','.wx.','.wx.','.wx.','.wx.','.wx.','.wx.','.wx.','.wx.','.wx.','.wx.','.wx.','.wx.','.wx.','.xy.','..y.']},
    bow:{g:[1,11],rows:['s.y','sx.','s.w','s..x','s..w','s..w','s..x','s..w','s..x','s..l','s..L','s..l','s..x','s..w','s..x','s..w','s..w','s..x','s.w','sx.','s.y']},
    shield:{g:[4,5],rows:['RrrrrrrRR','rtttTTTUR','rtttTTTUR','rtttToTUR','rttToOOUR','rtttTOTUR','rtttTTTUR','.rttTTUR.','.rttTTUR.','..rtTUR..','...rUR...','....R....']}};
  /* poses: moves of the body's cells [regions, side (R his right, L his left, '' both), dx, dy, from row, to row].
     idle; a walk of four frames, the near leg leading as the game's (never crossed: the owner, 2026-11-08): a contact (his body down a
     pixel, the far heel up), the legs apart, the far knee lifted, then wider apart, the near heel up, then closing, the near knee
     lifted; the off hand swinging with them; a blow, the weapon arm drawn apart along its rig (SWING) */
  const LEG=(sd,F)=>{if(!F)return[];const k=Math.sign(F),a=Math.abs(F),q=[a>=4?1:0,a>=2?1:0,a>=6?2:a>=4?1:0,0];q[3]=a-q[0]-q[1]-q[2];
    return[['tko',sd,k*q[0],0,19],['ko',sd,k*q[1],0,21],['ko',sd,k*q[2],0,23],['o',sd,k*q[3],0,26]]};
  const UP='sfncbupht';
  const POSES={idle:[[]],
    walk:[[[UP,'',0,1,0,20],['lh','L',1,-1,12],['o','L',0,-1,26]],
      [...LEG('R',-2),...LEG('L',2),['ko','L',0,-2,22],['lh','L',0,-1,12]],
      [[UP,'',0,1,0,20],...LEG('R',-4),...LEG('L',4),['o','R',0,-1,26],['lh','L',-1,-1,12]],
      [...LEG('R',-2),...LEG('L',2),['ko','R',0,-2,22],['lh','L',0,-1,12]]],
    swing:[[[UP,'',1,0,0,20]],[[UP,'',-1,0,0,20],['sf','',-1,0,0,5]],[[UP,'',-1,1,0,20],['sf','',-1,0,0,5]]]};
  // the blow's rig, from his weapon shoulder: elbow, hand (px; -x forward), the weapon's angle (degrees from upright, clockwise)
  const SWING=[{e:[2,-5],h:[3,-10],a:70},{e:[-4,1],h:[-7,3],a:-100,smear:true},{e:[-3,4],h:[-6,8],a:-145}];
  const IDLE_ANGLE={sword:-152,axe:-18,spear:-6,staff:0,bow:0};
  const CAPE={len:{long:25,short:20},flare:{long:7,short:5},sway:[0,1,2,1],inner:17,folds:[.35,.58,.78]};

  const clamp3=t=>Math.max(0,Math.min(3,t|0));
  function skeleton(race){const R=RACES[race]||RACES.human,kept=[];SKEL.forEach((r,i)=>{if(!(R.drop||[]).includes(i))kept.push([r,i])});
    const n=kept.length,oy=D.FOOT-(n-1),w=R.wide|0,cells=[],rowY={};
    kept.forEach(([[rg,sh],row],j)=>{rowY[row]=oy+j;const wd=row>=6?w:0,hs=row<6?w>>1:0;
      for(let c=0;c<19;c++){if(rg[c]==='.')continue;const b={y:oy+j,row,r:rg[c],s:+sh[c],c,side:c<9?'R':c>9?'L':''};
        cells.push({...b,x:D.OX+c+hs+(c>9?wd:0)});if(c===9&&wd)for(let k=1;k<=wd;k++)cells.push({...b,x:D.OX+9+k})}});
    // (a row taken out: its parts' rows read the next row kept)
    for(let r=27;r>=-8;r--)if(rowY[r]===undefined)rowY[r]=r<0?rowY[0]+r:rowY[r+1]!==undefined?rowY[r+1]:oy+n;
    const colX=(c,row)=>D.OX+c+(row<6?w>>1:0)+(c>9&&row>=6?w:0);
    return{cells,rowY,colX,w,n,oy}}
  const inRows=(c,p)=>!p.rows||c.row>=p.rows[0]&&c.row<=p.rows[1];
  // a part's surface on a cell: its tone from the body's shade s
  function texTone(p,c,s){const t=s+(p.dark|0);switch(p.tex){
    case 'mail':if(s>=3)return 3;return clamp3((c.row&1?((c.c+1)&1)+1:(c.c&1))+(s>=2?1:0));
    case 'plate':{if('cbpn'.includes(c.r)){const k=c.c<=5?1:c.c<=7?0:c.c<=9?1:c.c<=11?2:3;return clamp3(k+(c.row===12?1:0)-(c.row===13&&k<2?1:0)+(c.row===9&&k===1?-1:0))}
      return s===0?0:s===1?0:s}
    case 'fold':if(c.row>=15&&'ptk'.includes(c.r)){const m=(c.c+(c.side==='L'?1:0))%3;return clamp3(m===1?Math.max(t,2):m===2&&s<2?t-1:t)}return t;
    case 'quilt':if(c.c===9&&'cbp'.includes(c.r))return c.row&1?3:1;return clamp3(t+(c.row%3===0&&s<3?1:0));
    case 'crease':return clamp3(t+((c.r==='l'&&c.row===12)||(c.r==='u'&&c.row===11)?1:0));
    case 'hair':return clamp3(t+((c.c*2+c.row)%4===0?1:0));
    case 'fur':return clamp3(t+(PX.hash(c.c,c.row,5)<.3?1:PX.hash(c.c,c.row,5)>.8?-1:0));
    default:return t}}

  /* a figure: spec {race, skin, hair, style, beard, parts ([name, material, overrides]), team, weapon, shield, cape {cloth, lining, hem,
     len, fur}, quiver, pose, frame, flip}. Returns a canvas cut round what is drawn, with cell {x, y} (where the 32 x 32 cell's top
     left is in it) and anchors */
  PX.doll32=spec=>{const race=spec.race||'human',R=RACES[race]||RACES.human,S=skeleton(race),M=D.M,GW=D.W+2*M,GH=D.H+2*M,G=new Array(GW*GH).fill(null);
    const put=(x,y,k,t)=>{x=Math.round(x);y=Math.round(y);if(x<-M||y<-M||x>=D.W+M||y>=D.H+M||!k)return;G[(y+M)*GW+x+M]=[k,clamp3(t)]};
    const get=(x,y)=>x<-M||y<-M||x>=D.W+M||y>=D.H+M?null:G[(y+M)*GW+x+M];
    const pose=POSES[spec.pose]||POSES.idle,fr=(spec.frame|0)%pose.length,moves=pose[fr].concat(R.moves||[],spec.moves||[]);
    const mv=(r,side,row)=>{let dx=0,dy=0;for(const [rg,sd,x,y,from,to] of moves)if(rg.includes(r)&&(!sd||side===sd)&&row>=(from||0)&&(to===undefined||row<=to)){dx+=x;dy+=y}return[dx,dy]};
    const at=c=>{const [dx,dy]=mv(c.r,c.side,c.row);return[c.x+dx,c.y+dy]};
    // (a shape's anchor: a skeleton column and row on his head or his body, wherever the pose has them)
    const place=(sh,c,row)=>{const [dx,dy]=sh.at==='head'?mv('s','',0):mv('c','',9);return[S.colX(c,Math.max(row,sh.at==='head'?0:6))+dx,(row<0?S.rowY[0]+row:S.rowY[row])+dy]};
    const parts=[];for(const [n,m,x] of spec.parts||[])if(PARTS[n])parts.push({...PARTS[n],...(x||{}),name:n,m});
    const style=spec.style||'crop';if(PARTS[style])parts.push({...PARTS[style],name:style,m:'hair'});
    if(spec.beard??R.beard)parts.push({...PARTS[spec.beard&&PARTS[spec.beard]?spec.beard:'beard'],name:'beard',m:'hair',m2:spec.beardTie||'leather'});
    parts.sort((a,b)=>SLOTS.indexOf(a.slot)-SLOTS.indexOf(b.slot));
    const headCover=parts.some(p=>p.slot==='head'&&p.cover&&p.cover.includes('s'));
    const swing=spec.pose==='swing'?SWING[fr]:null,armOut=c=>swing&&c.side==='R'&&'ulh'.includes(c.r);
    const anchor=(c0,row,r)=>{const c=S.cells.find(q=>q.c===c0&&q.row===row&&q.r===r)||S.cells.find(q=>q.r===r);return at(c)};
    const hand=anchor(1,17,'h'),off=anchor(17,17,'h'),offArm=anchor(16,13,'l');
    // behind him: his cape, a quiver, a spear's shaft
    const wk=spec.weapon,wAng=swing?swing.a:IDLE_ANGLE[wk]||0,wBehind=false;
        if(spec.cape)drawCape(spec.cape);
    if(spec.quiver)for(let k=0;k<8;k++){const x=S.colX(15,8)-1-Math.round(k*.55)+mv('c','',9)[0],y=S.rowY[7]-3+k+mv('c','',9)[1];put(x,y,'leather',k===0?0:k&1?1:2);put(x+1,y,'leather',3);if(k===0){put(x,y-1,spec.quiver,0);put(x+1,y-2,spec.quiver,1);put(x-1,y-2,'linen',0);put(x+2,y-1,'linen',1)}}
    // the body: skin, then each part over the regions it covers
    const stored={};
    for(const c of S.cells){let k='skin',t=c.s;
      for(const p of parts){if(!p.cover||!p.cover.includes(c.r)||!inRows(c,p)||p.cols&&(c.c<p.cols[0]||c.c>p.cols[1]))continue;
        if(p.open&&c.row>=p.open[0][0]&&c.row<=p.open[0][1]&&c.c>=p.open[1][0]&&c.c<=p.open[1][1]&&!(c.row===p.open[0][1]&&(c.c===p.open[1][0]||c.c===p.open[1][1])))continue;
        if(p.jag&&c.row===p.rows[1]&&(c.c&1))continue;
        k=p.m;t=texTone(p,c,c.s)}
      // (a hood over his ear and the back of his jaw)
      if(c.r==='f'&&c.c>=10&&parts.some(p=>p.hood)){k=parts.find(p=>p.hood).m;t=2}
      // (a face: the brow heavier, an orc's; under a great helm none)
      if(c.r==='f'&&R.brow&&c.row===3&&c.c<=8&&k==='skin')t=Math.min(3,t+1);
      if(c.side==='R'&&!stored[c.r])stored[c.r]=k;
      if(armOut(c))continue;const [x,y]=at(c);put(x,y,k,t)}
    // (the skirts: a tunic's, a robe's, a mail shirt's closed over the gap between his legs, a pixel wider at the hem, folds down it)
    for(const p of parts){if(!p.skirt)continue;const rows={};for(const c of S.cells){if(c.row<p.skirt[0]||c.row>p.skirt[1]||!'ptko'.includes(c.r))continue;const [x,y]=at(c);const r=rows[y]||(rows[y]=[x,x,c.row]);r[0]=Math.min(r[0],x);r[1]=Math.max(r[1],x)}
      const ys=Object.keys(rows).map(Number).sort((a,b)=>a-b),last=ys[ys.length-1];
      ys.forEach(y=>{let [x0,x1,row]=rows[y];if(p.cols){x0=Math.max(x0,S.colX(p.cols[0],row)+mv('p','',15)[0]);x1=Math.min(x1,S.colX(p.cols[1],row)+mv('p','',15)[0])}const f=y>=last-1&&!p.cols?1:0;
        for(let x=x0-f;x<=x1+f;x++){const i=x-x0,m=(i+1)%3;let t=p.jag&&y===last?(x&1?-1:2):x===x0-f?2:x===x1+f?3:p.tex==='mail'?(y&1?((x+1)&1)+1:(x&1)):m===0?2:m===1&&i<(x1-x0)/2?0:1;if(t<0)continue;if(y===last&&p.tex!=='mail')t=Math.max(t,2);put(x,y,p.m,t)}})}
    // (boots' cuffs: their top row turned down, a pixel wider and lit; the toe's cap lit)
    for(const p of parts){if(!p.cuff)continue;for(const sd of ['R','L']){const k=S.cells.filter(c=>c.side===sd&&p.cover.includes(c.r)&&inRows(c,p));if(!k.length)continue;const top=Math.min(...k.map(c=>c.row)),tc=k.filter(c=>c.row===top);
        for(const c of tc){const [x,y]=at(c);put(x,y,p.m,c.s>=2?1:0)}const ex=sd==='R'?Math.min(...tc.map(c=>at(c)[0]))-1:Math.max(...tc.map(c=>at(c)[0]))+1;put(ex,at(tc[0])[1],p.m,2);
        const toe=k.filter(c=>c.r==='o').sort((a,b)=>a.x-b.x)[0];if(toe){const [x,y]=at(toe);put(x,y,p.m,0)}}}
    // (a plate's pauldrons: domes over his shoulders, lit on his right, a lame's edge under each)
    if(parts.some(p=>p.pauldron)){const m=parts.find(p=>p.pauldron).m,PD=['..001','.0001','00112','1223.'];
      for(const sd of ['R','L'])PD.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch==='.')return;const c=sd==='R'?1+i:17-i,[dx,dy]=mv('u',sd,9);put(S.colX(c,8)+dx,S.rowY[7+j]+dy,m,+ch+(sd==='L'?1:0))}))}
    // the lines: a belt (its buckle, its tongue hanging), a sash (two rows, its knot and ends at his left hip), a strap shoulder to hip
    for(const p of parts){if(!p.line)continue;const [dx,dy]=mv('p','',15),y=S.rowY[14]+dy,x0=S.colX(5,14)+dx,x1=S.colX(13,14)+dx,mid=S.colX(9,14)+dx;
      if(p.line==='belt'){for(let x=x0;x<=x1;x++)put(x,y,p.m,x===x0||x===x1?3:2);put(mid-1,y,'gold',0);put(mid,y,'gold',1);put(mid+1,y,'gold',2);put(mid,y,'iron',3);put(mid+1,y+1,p.m,3)}
      else if(p.line==='sash'){for(let x=x0;x<=x1;x++){put(x,y,p.m,x===x0?1:x>=x1-1?2:(x+1)%3?1:0);put(x,y+1,p.m,x===x0?2:3-((x&1)?1:0))}put(x1,y,p.m,0);put(x1+1,y+1,p.m,1);put(x1+1,y+2,p.m,2);put(x1,y+3,p.m,2);put(x1+1,y+4,p.m,3)}
      else{const [cx,cy]=mv('c','',9),a=[S.colX(5,8)+cx,S.rowY[8]+cy],b=[S.colX(12,15)+cx,S.rowY[15]+cy],n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));
        for(let k=0;k<=n;k++){const x=a[0]+Math.round((b[0]-a[0])*k/n),yy=a[1]+Math.round((b[1]-a[1])*k/n);put(x,yy,p.m,1);put(x+1,yy,p.m,3)}}}
    // (a satchel on his left hip: a flap, its buckle)
    for(const p of parts){if(!p.bag)continue;const [dx,dy]=mv('p','',15),x=S.colX(12,15)+dx,y=S.rowY[15]+dy;
      ['00011','01112','12223','.2233'].forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.')put(x+i,y+j,p.m,+ch)}));put(x+2,y+1,'gold',1)}
    // the parts' own pixels round their anchors (a beard's jaw first: the face below the nose his beard's)
    for(const p of parts){if(p.jaw&&!headCover||p.jaw&&parts.some(q=>q.hood))for(const c of S.cells)if(c.r==='f'&&(c.row===5||c.row===4&&c.c>=8)){const [x,y]=at(c);put(x,y,p.m,c.s+(c.row===4?0:0))}
      if(!p.shape||p.slot==='hair'&&headCover)continue;const sh=p.shape;
      sh.rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='.')return;const [x,y]=place(sh,sh.c+i,sh.row+j);let k=p.m,t;
        if(ch>='a'&&ch<='d'){k=p.m2||p.m;t=ch.charCodeAt(0)-97}else t=+ch;if(p.tex==='fur')t=clamp3(t+(PX.hash(x,y,3)<.3?1:0));put(x,y,k,t)}))}
    // (a great helm: its sight and its breaths, dark; a hood over his ear)
    if(parts.some(p=>p.great)){const [dx,dy]=mv('s','',0);for(let c=5;c<=9;c++)put(S.colX(c,3)+dx,S.rowY[3]+dy,'black',c===9?2:3);put(S.colX(7,5)+dx,S.rowY[5]+dy,'black',2);put(S.colX(9,5)+dx,S.rowY[5]+dy,'black',2)}
    // (an orc's jaw: heavier, jutting under his nose, a tusk up from it each side)
    if(R.tusk){const [dx,dy]=mv('s','',0),X=c=>S.colX(c,5)+dx,Y=S.rowY[5]+dy;put(X(5),Y,'skin',1);put(X(6),Y,'skin',0);put(X(6),Y+1,'skin',2);put(X(7),Y+1,'skin',2);put(X(8),Y+1,'skin',3);put(X(6),Y,'bone',0);put(X(8),Y,'bone',1)}
    if(spec.scar){const [dx,dy]=mv('s','',0);put(S.colX(8,3)+dx,S.rowY[3]+dy,'#e8a888',0);put(S.colX(9,4)+dx,S.rowY[4]+dy,'#e8a888',1)}
    // his weapon arm in a blow, drawn apart: upper arm, forearm, fist
    let hw=hand;if(swing){const sh=at(S.cells.find(c=>c.c===3&&c.row===9)),[sx,sy]=[sh[0]+mv('c','',9)[0]-mv('u','R',9)[0],sh[1]],e=[sx+swing.e[0],sy+swing.e[1]],h=[sx+swing.h[0],sy+swing.h[1]];hw=h;
      limb([sx,sy],e,1.6,stored.u||'skin');limb(e,h,1.4,stored.l||'skin');
      // (the strike's smear: a pale arc where the weapon's tip has swept, from the wind-up to here, only off his body)
      // (the strike's smear: the pale sweep of the blade's outer part from the wind-up to here, only where nothing else is)
      if(swing.smear&&WEAPONS[wk]){const reach=WEAPONS[wk].g[1],h0=[sx+SWING[0].h[0],sy+SWING[0].h[1]];let d=swing.a-SWING[0].a;if(d>180)d-=360;if(d<-180)d+=360;
        for(let i=0;i<=48;i++){const q=.62+.38*i/48,an=(SWING[0].a+d*q)*Math.PI/180,hx=h0[0]+(h[0]-h0[0])*q,hy=h0[1]+(h[1]-h0[1])*q;
          for(let r=reach*.7;r<=reach;r+=.5){const x=Math.round(hx+r*Math.sin(an)),y=Math.round(hy-r*Math.cos(an));if(q<.85&&((x+y)&1||r<reach*.88)||r<reach*.82&&q<.95)continue;if(!get(x,y))put(x,y,'smear',q>.93?0:q>.85?1:2)}}}}
    // the weapon and shield: behind or before him; then the fist over the grip
    if(WEAPONS[wk]&&wBehind)gear(wk,hw,wAng);
    redrawFist(false);
    if(spec.shield&&!swing)gear('shield',[offArm[0],offArm[1]+1],0,spec.shield);
    if(WEAPONS[wk]&&!wBehind&&wk!=='bow')gear(wk,hw,wAng);
    if(wk==='bow')gear('bow',off,0);
    if(spec.shield&&swing)gear('shield',[offArm[0],offArm[1]+1],0,spec.shield);
    redrawFist(true);
    // the shadow underfoot
    {const feet=S.cells.filter(c=>c.r==='o').map(at),fy=Math.max(...feet.map(f=>f[1]))+1,xs=feet.map(f=>f[0]),x0=Math.min(...xs)-1,x1=Math.max(...xs)+1;
      if(!spec.noShadow)for(let x=x0;x<=x1;x++)if(!get(x,fy))put(x,fy,feet.some(f=>f[0]===x)?SHADOW[1]:SHADOW[0],0)}
    function redrawFist(final){if(!final&&!swing)return;if(swing){const [x,y]=hw,k=stored.h||'skin';[[0,0,1],[-1,0,0],[1,0,2],[0,1,2],[-1,1,1],[1,1,3],[0,-1,1],[-1,-1,0]].forEach(([i,j,t])=>put(x+i,y+j,k,t))}
      else if(WEAPONS[wk]&&wk!=='bow')for(const c of S.cells)if(c.r==='h'&&c.side==='R'&&c.row>=16){const [x,y]=at(c);if(Math.abs(x-hw[0])<=2&&Math.abs(y-hw[1])<=1)put(x,y,stored.h||'skin',c.s)}}
    // (a limb: a thick line, lit along its upper left)
    function limb(a,b,r,k){const x0=Math.floor(Math.min(a[0],b[0])-r-1),x1=Math.ceil(Math.max(a[0],b[0])+r+1),y0=Math.floor(Math.min(a[1],b[1])-r-1),y1=Math.ceil(Math.max(a[1],b[1])+r+1),L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const px=x-a[0],py=y-a[1],u=Math.max(0,Math.min(L,px*ux+py*uy)),vx=px-u*ux,vy=py-u*uy,d=Math.hypot(vx,vy);if(d>r)continue;
        const side=vx*-1+vy*-1;put(x,y,k,d>r-.7?(side>0?1:3):side>0?0:1)}}
    // (a piece of gear: its upright picture turned to angle a (degrees, clockwise) about its grip, set at p; each pixel the colour most
    //  of its 4 x 4 samples land on, so a turned line stays a line)
    function gear(kind,p,a,team){const W=WEAPONS[kind],rows=W.rows,[gx,gy]=W.g,r=a*Math.PI/180,co=Math.cos(r),si=Math.sin(r),ext=rows.length+rows[0].length;
      for(let y=-ext;y<=ext;y++)for(let x=-ext;x<=ext;x++){const n=new Map();let best=null,bn=0,hit=0;
        for(let sy=0;sy<4;sy++)for(let sx=0;sx<4;sx++){const dx=x+(sx+.5)/4-.5,dy=y+(sy+.5)/4-.5,u=dx*co+dy*si,v=-dx*si+dy*co,ix=Math.floor(gx+u+.5),iy=Math.floor(gy+v+.5);
          const ch=rows[iy]&&rows[iy][ix];if(!ch||ch==='.')continue;hit++;const q=(n.get(ch)||0)+1;n.set(ch,q);if(q>bn){bn=q;best=ch}}
        if(!best||hit<7)continue;let [k,t]=KEY[best];if(k==='team')k=team||'team';put(p[0]+x,p[1]+y,k,t)}}
    // (a cape of cloth behind him: from his shoulders, flaring behind (his back, the picture's right) to its hem, its lining showing at
    //  its front edge, folds down it, its hem its own colour and scalloped; a pelt's ragged)
    function drawCape(C){const [dx,dy]=mv('c','',9),top=S.rowY[8]+dy,len=C.len==='short'?'short':'long',bot=S.rowY[CAPE.len[len]]+dy,inner=S.rowY[CAPE.inner]+dy,
        sw=spec.pose==='walk'?CAPE.sway[fr]:swing?[1,2,3][fr]:0,fl=CAPE.flare[len]+sw,xa=S.colX(4,9)+dx,xb=S.colX(15,9)+dx+1;
      for(let y=top;y<=bot;y++){const t=(y-top)/Math.max(1,bot-top),L=xa-Math.round(t*1.5),Rr=xb+Math.round(Math.sqrt(t)*fl*.6+t*fl*.4),xl=y>=inner?S.colX(11,17)+dx:L;
        // (its folds fanning down from his shoulder blades: each a shaded column, lit on its left, at a share of the cape's width)
        const fx=CAPE.folds.map(q=>Math.round(L+q*(Rr-L)));
        for(let x=xl;x<=Rr;x++){let k=C.cloth,tone;
          if(C.fur)tone=x===Rr?3:clamp3(1+(PX.hash(x,y,11)<.35?1:PX.hash(x,y,11)>.8?-1:0));
          else if(y===bot){k=C.hem||C.cloth;tone=x===Rr?3:x===L?1:2}
          else if(x===Rr)tone=t>.5&&C.lining?(k=C.lining,1):3;
          else if(x===L&&y<inner){k=C.lining||C.cloth;tone=1}
          else tone=y<top+3?1:fx.includes(x)?2:fx.includes(x+1)?0:x===Rr-1?2:1;
          put(x,y,k,tone)}
        if(y===bot)for(let x=xl+1;x<Rr;x++)if(C.fur?PX.hash(x,y,4)<.5:(x+fr)%3===0)put(x,y+1,C.fur?C.cloth:C.hem||C.cloth,C.fur?2:3)}}
    if(spec.cape&&!spec.cape.fur){const [dx,dy]=mv('c','',9);for(const c of S.cells){if(!(c.row===7&&(c.c<=6||c.c>=12)||c.row===8&&c.r==='u'))continue;const [x,y]=at(c);if(armOut(c))continue;put(x,y,spec.cape.cloth,c.s<=1?c.s:c.s)}put(S.colX(7,7)+dx,S.rowY[7]+dy,'gold',0)}
    // painted: each channel's ramp
    const ramp=rampFor(spec);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;G.forEach((q,i)=>{if(!q)return;const x=i%GW,y=(i/GW)|0;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)});
    if(spec.full){x0=0;y0=0;x1=GW-1;y1=GH-1}
    const w=x1-x0+1,h=y1-y0+1,cv=PX.canvas(w,h,g=>{const im=g.createImageData(w,h),o=im.data;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const q=G[y*GW+x];if(!q)continue;
      const col=ramp(q[0])[q[1]],j=((y-y0)*w+(x-x0))*4;o[j]=parseInt(col.slice(1,3),16);o[j+1]=parseInt(col.slice(3,5),16);o[j+2]=parseInt(col.slice(5,7),16);o[j+3]=255}g.putImageData(im,0,0)});
    let out=cv;if(spec.flip){out=PX.canvas(w,h,g=>{g.save();g.translate(w,0);g.scale(-1,1);g.drawImage(cv,0,0);g.restore()})}
    out.cell={x:spec.flip?(x1-(M+D.W-1)):(M-x0),y:M-y0};return out};
  // a channel's ramp: team, hair, skin by the spec; '#rrggbb' its own; then these materials, doll.js's
  const rampFor=spec=>{const R=RACES[spec.race||'human']||RACES.human,B=BASE();
    return n=>{if(n[0]==='#')return rampHex(n);const nm=n==='team'?spec.team||'blue':n==='hair'?spec.hair||'brown':n==='skin'?spec.skin||R.skin:n;
      if(nm[0]==='#')return rampHex(nm);if(n==='hair')return B[HAIR[nm]]||MAT[nm]||B[nm]||B.brown;return MAT[nm]||B[nm]||B.grey||['#999','#777','#555','#333']}};
  // a piece of gear on its own, upright (the viewer's)
  PX.DOLL32={D,SKEL,RACES,MAT,PARTS,SLOTS,WEAPONS,POSES,SWING,CAPE,
    /* the looks of the draft's gallery: the hero and his companions in their signature outfits, then the troops */
    LOOKS:{
      hero:{hair:'brown',style:'crop',parts:[['hose','dleather'],['boots','leather'],['shirt','linen'],['jerkin','tan'],['belt','dleather']],cape:{cloth:'banner',hem:'#ece2c4',lining:'#9a7a3a',len:'long'},weapon:'sword'},
      brann:{hair:'ginger',style:'crop',beard:'braid',beardTie:'leather',parts:[['hose','wool'],['boots','furB'],['shirt','buff'],['jerkin','dleather'],['belt','leather'],['mantle','fur']],cape:{cloth:'fur',len:'short',fur:true},weapon:'axe'},
      elske:{hair:'blond',style:'long',parts:[['shoes','leather'],['robe','white'],['sash','teal'],['strap','leather'],['satchel','leather'],['hood','white']],cape:{cloth:'white',lining:'#9a8e78',hem:'teal',len:'long'},weapon:'staff',team:'teal'},
      tavi:{hair:'brown',style:'crop',parts:[['hose','dleather'],['boots','leather'],['shirt','buff'],['tunic','forest'],['belt','leather'],['strap','leather'],['hood','forest'],['feather','#d4482a']],cape:{cloth:'forest',lining:'#24301e',hem:'#7a5432',len:'short'},quiver:'#d4482a',weapon:'bow'},
      ander:{hair:'black',style:'crop',scar:true,parts:[['hose','dark'],['boots','dleather'],['shirt','dark'],['jerkin','dleather'],['belt','leather'],['scarf','crimson']],cape:{cloth:'#34303a',lining:'crimson',hem:'#1c1a20',len:'long'},weapon:'sword'},
      militia:{hair:'blond',style:'crop',parts:[['hose','buff'],['boots','leather'],['shirt','team'],['jerkin','tan'],['sash','dleather'],['cap','steel']],weapon:'sword'},
      archer:{hair:'blond',style:'crop',parts:[['hose','wool'],['boots','leather'],['shirt','buff'],['tunic','team'],['belt','leather'],['strap','leather'],['hood','olive']],quiver:'linen',weapon:'bow'},
      spearman:{hair:'black',style:'crop',parts:[['hose','grey'],['boots','leather'],['shirt','team'],['mail','mail'],['tabard','team'],['belt','leather'],['kettle','steel']],weapon:'spear',shield:'team'},
      knight:{hair:'brown',style:'crop',parts:[['hose','mail'],['greaves','steel'],['shirt','mail'],['mail','mail'],['plate','steel'],['vambraces','steel'],['gauntlets','steel'],['surcoat','linen'],['cross','team'],['belt','dleather'],['great','steel'],['plume','team']],weapon:'sword',shield:'team'},
      orc:{race:'orc',hair:'black',style:'topknot',parts:[['breeches','dleather'],['shoes','dleather'],['jerkin','leather',{cover:'cbpt'}],['strap','dleather'],['sash','crimson']],weapon:'axe'},
      dwarf:{race:'dwarf',hair:'ginger',beard:'beard',parts:[['hose','wool'],['boots','leather'],['shirt','team'],['mail','mail'],['belt','leather'],['nasal','iron']],weapon:'axe',shield:'team'}}};
})(window.PX=window.PX||{});
