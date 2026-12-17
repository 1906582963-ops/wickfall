'use strict';

// Each wing has its own floor, woven borders and heraldic centrepiece.
function layFloor(map) {
  let seed = 327;
  const rnd = () => (seed=seed*16807%2147483647)/2147483647;
  const wing = map.index;
  const tile = wing===1 ? 42 : 68, rise = [17,42,34][wing];
  box(0,0,W,H,['#3B3128','#3E3539','#25303E'][wing]);
  for (let y=0; y<H; y+=rise) {
    for (let x=wing===1?0:-(y/rise%2)*34; x<W; x+=tile) {
      const light = wing===1 ? ((x+y)/42)%2===0 : rnd()>.48;
      box(x,y,tile,rise,light?'#DBB78E10':'#080B1815','#120E1580',1);
      if (wing===0) {
        for (let i=0;i<3;i++) {
          const v=y+3+rnd()*11;
          line([x+2+rnd()*13,v,x+37,v-1,x+63,v],'#26170E44');
        }
      } else if (wing===1) gem(x,y,4,'#171729','#CA99734A');
      else box(x+2,y+2,tile-4,rise-4,null,'#AAAFBA18');
    }
  }
  for (let i=0;i<12;i++) {
    const room=map.rooms[i];
    const {x,y,w,h} = room;
    box(x+14,y+14,w-28,h-28,null,'#B39B7039',1);
    if ([1,4,6,9,11].includes((i+wing*3)%12)) {
      at(x+w/2,y+h/2,0,()=>weaveRunner([112,138,104][wing],h*.28,wing));
    }
    if (i<4) {
      const bx = x + [131,179,124,162][i];
      path([bx-35,0,bx+35,0,bx-54,145,bx-148,145],glow(bx,0,161,'#98C9FF52','#78B6F400'));
      for (let k=-1;k<=1;k++) line([bx+20*k,0,bx+24*k-80,119],'#0C15282E',4);
      line([bx-69,45,bx+12,45],'#0C15282E',4);
    }
  }
  const paper=ctx.getImageData(0,0,W,H);
  for (let n=0;n<paper.data.length;n+=4) {
    const dust=(rnd()-.5)*13;
    for (let c=0;c<3;c++) paper.data[n+c]+=dust;
  }
  ctx.putImageData(paper,0,0);
}

function weaveRunner(w,h,index) {
  for (const d of [-1,1]) for (let y=-h+1;y<h;y+=4) line([w*d,y,(w+5)*d,y],'#BC955A92',2);
  box(-w,-h,w*2,h*2,['#59332C','#962144','#6B552B'][index],'#16121B',2);
  for (const p of [4,8,13]) box(-w+p,-h+p,2*w-p*2,2*h-p*2,null,'#D5AB6D8C',1);
  for (let x=-w+15;x<w-8;x+=12) for (const d of [-1,1]) gem(x,d*(h-6),2,'#D4AB75');
  for (const d of [-1,1]) {
    line([d*30,0,d*(w-21),0],'#AA784F',2);
    for (let x=41;x<w-15;x+=17) gem(d*x,0,7,'#28172940','#B9976159');
  }
  at(0,0,0,()=>{
    for(let i=0;i<8;i++) {
      path([0,0,-8,13,0,h-14,8,13],'#2C142241','#C39B647D');
      ctx.rotate(Math.PI/4);
    }
    gem(0,0,9,'#B9885380');
  });
}

function renderWall(b) {
  const {x,y,w,h}=b;
  box(x,y+6,w,h,'#222938',INK,3,2);
  box(x,y,w,h,'#171C26',INK,2,2);
  box(x+2,y+2,w-4,h-4,null,'#45526B',1.6,1);
  box(x+5,y+5,w-10,h-10,null,'#080E19',1);
  const v = w===22;
  const long = v?h:w;
  for (let i=32;i<long-12;i+=37) {
    if (v) line([x+3,y+i,x+w-3,y+i],'#303A50');
    else line([x+i,y+3,x+i,y+h-3],'#303A50');
  }
  for (const i of [8,long-8]) {
    if (long<27) break;
    const cx=x+(v?w/2:i), cy=y+(v?i:h/2);
    gem(cx,cy,5,'#292C35','#907249');
    ring(cx,cy,1.7,'#C99F60');
  }
}

function oakCrate() {
  box(-23,-18,46,47,'#422618',INK,3,3);
  box(-23,-23,46,46,'#72472B',INK,2,2);
  for(let x=-18;x<17;x+=9) box(x,-18,9,36,'#5B3927','#281B19');
  box(-20,-20,40,40,null,'#BC8852',3);
  for (const sign of [-1,1]) {
    line([-18,-18*sign,18,18*sign],'#261811',8);
    line([-18,-18*sign,18,18*sign],'#AC7440',5);
    line([-18,-19*sign,18,17*sign],'#EBB977',1);
    for(const d of [-1,1]) ring(18*sign,18*d,2,'#A4A4A1',INK,1.5);
  }
}

function pillar() {
  for (const [y,r,f,e] of [[6,22,'#242D3D',INK],[2,21,'#384152','#B8934A'],[-3,19,'#59657B',INK],[-5,16,'#717F90','#A6B6C8'],[-5,11,'#49566B','#303643']]) {
    const points=[];
    for(let i=0;i<8;i++) points.push(Math.cos((i+.5)*TAU/8)*r,y+Math.sin((i+.5)*TAU/8)*r);
    path(points,f,e,1.7);
  }
  gem(0,-5,6,'#9AA6B4');
}

function foldingScreen() {
  for (let i=-1;i<=1;i++) at(i*26,0,i*.22,()=>{
    box(-13,-10,26,20,'#D0AE77','#1C1419',3);
    box(-10,-8,20,15,'#C9B58C','#725232');
    line([-8,4,1,-1,6,-6],'#422D25',1.5);
    oval(-3,-1,2,3,'#6B4636');
    oval(4,0,4,1.6,'#6B4636');
    for(const d of [-1,1]) ring(d*12,0,2.5,'#E1BC67',INK);
  });
}

function velvetVeil(b,inside) {
  at(b.x,b.y,0,()=>{
    ctx.scale(1,b.h/30);
    if (inside) ctx.globalAlpha=.39;
    for(let i=0;i<8;i++) {
      const x=i*10;
      const h=23+6*Math.cos(i*1.8);
      box(x,0,12,h,'#552D57','#190F24',1.5,4);
      box(x+2,1,3,h-5,'#93547B',null,0,2);
      line([x,h-6,x+6,h-3,x+11,h-6],'#D1A570',1.3);
    }
    line([-3,0,86,0],INK,6);
    line([-3,0,86,0],GOLD,2.7);
    for(const x of [-3,86]) ring(x,0,4,GOLD,INK);
  });
}

function drawMasonry(map) {
  for(const b of map.blocks) {
    const {x,y,w,h,kind}=b;
    box(x-3,y+3,w+8,h+9,'#02061191',null,0,5);
    if(kind==='wall') renderWall(b);
    else at(x+w/2,y+h/2,h>w?Math.PI/2:0,kind==='crate'?oakCrate:kind==='pillar'?pillar:foldingScreen);
  }
}
