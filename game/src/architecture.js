'use strict';

const WING_THEME = [
  {back:'#070B14',frame:'#1C2637',trim:'#8F7045',sky:'#98C9FF52',floor:'#463527',rug:'#633529',
    cap:'#171C26',drop:'#222938',edge:'#45526B',shade:'#08163094',dark:'#081D3B9E',fire:'#FFBE4A',pool:'#C86818'},
  {back:'#120712',frame:'#2B1628',trim:'#C47B96',sky:'#F09AD458',floor:'#562542',rug:'#C31B61',
    cap:'#241424',drop:'#361E34',edge:'#7A4668',shade:'#210A2278',dark:'#280C2B9E',fire:'#FFA06A',pool:'#CE366C'},
  {back:'#06110E',frame:'#122822',trim:'#7DA37E',sky:'#7CE8BA50',floor:'#235546',rug:'#2C8260',
    cap:'#10221E',drop:'#19342D',edge:'#467866',shade:'#06201885',dark:'#06291FA0',fire:'#D6F06B',pool:'#4BA862'},
  {back:'#070918',frame:'#171C36',trim:'#8EA4D8',sky:'#CBEBFF66',floor:'#283362',rug:'#333C6B',
    cap:'#141830',drop:'#20274A',edge:'#6278B0',shade:'#0A0E2A78',dark:'#0B1236A0',fire:'#F6DE92',pool:'#6E86C8'},
  {back:'#120805',frame:'#2B1810',trim:'#D98C45',sky:'#FFD29452',floor:'#462518',rug:'#9E3E1C',
    cap:'#21120D',drop:'#331B13',edge:'#8C5332',shade:'#1A0B0688',dark:'#1E0C06A2',fire:'#FFD166',pool:'#D96B1F'}
];

function observatoryDome(rnd) {
  const silver='#B8D0F8A6';
  for(let i=0;i<210;i++) star(rnd()*W,rnd()*H,1+rnd()*3,'#C7DDF787');
  at(600,278,0,()=>{
    ring(0,0,152,'#35447BD9',silver,2);
    for(const r of [118,128,146,212,221]) ring(0,0,r,null,silver,r===128?2:1);
    for(let k=0;k<72;k++) {
      line([130,0,k%3?137:144,0],silver,k%3?1:2);
      if(k%9===0) {
        const r=k%18===0?114:74;
        path([0,0,25,-16,r,0,25,16],'#192657','#97BCEA',1.5);
        path([0,0,25,-16,r,0],'#9AAEE590');
        gem(148,0,6,'#CEDFFF','#6D8DC9');
      }
      ctx.rotate(TAU/72);
    }
    for(let i=0;i<3;i++) {
      oval(0,0,176,72,null,'#E9C78D88',2);
      ctx.rotate(TAU/3);
    }
  });
}

function greatBellMosaic() {
  at(600,280,0,()=>{
    const bronze='#FFDF84';
    ring(0,0,126,'#381D13',bronze,3);
    ring(0,0,117,'#63311A',bronze,2);
    for(let i=0;i<48;i++) {
      if(i%6===0) {
        line([80,0,159,0],bronze,3);
        gem(120,0,9,'#BF632A',bronze,2);
      } else line([109,0,117,0],bronze,1.6);
      ctx.rotate(TAU/48);
    }
    ring(0,0,96,'#281912',bronze,3);
    ring(0,-55,17,null,bronze,7);
    ring(0,46,17,bronze,INK,3);
    path([-61,44,-61,36,-46,21,-36,-26,-23,-42,0,-50,23,-42,36,-26,46,21,61,36,61,44],
      '#A35A22',bronze,4);
    line([-42,24,42,24,-42,24,-57,38,57,38],bronze,4);
    line([-28,13,-20,-25,-6,-36],bronze,7);
    gem(0,0,13,'#56361D',bronze,3);
    for(const d of [-1,1]) for(const r of [66,78]) {
      ctx.beginPath();
      ctx.arc(0,0,r,(d<0?Math.PI:0)-.35,(d<0?Math.PI:0)+.35);
      paint(null,bronze,4);
    }
  });
}

// Each wing has its own floor, woven borders and heraldic centrepiece.
function layFloor(map) {
  let seed = 327;
  const rnd = () => (seed=seed*16807%2147483647)/2147483647;
  const wing = map.index;
  const colors=WING_THEME[wing];
  const tile = wing===1 ? 42 : wing===4 ? 52 : 68, rise = [17,42,34,68,52][wing];
  box(0,0,W,H,colors.floor);
  for (let y=0; y<H; y+=rise) {
    for (let x=wing===1?0:-(y/rise%2)*tile/2; x<W; x+=tile) {
      const light = wing===1 ? ((x+y)/42)%2===0 : rnd()>.48;
      box(x,y,tile,rise,light?'#DBB78E10':'#080B1815','#120E1580',1);
      if (wing===0) {
        for (let i=0;i<3;i++) {
          const v=y+3+rnd()*11;
          line([x+2+rnd()*13,v,x+37,v-1,x+63,v],'#26170E44');
        }
      } else if (wing===1) {
        gem(x+21,y+21,21,light?'#B94E8038':'#24122A3C','#F0A2C028');
        gem(x,y,4,'#171729','#CA99736C');
      } else if(wing===2) {
        box(x+2,y+2,tile-4,rise-4,null,'#74B59A52');
        for (const d of [7,61]) ring(x+d,y+7,1.5,'#C7AA6699');
      } else if(wing===4) {
        box(x+3,y+3,46,46,null,'#AA5E315C',2);
        line([x+7,y+44,x+7,y+7,x+44,y+7],'#EFB36240',2);
      } else line([x,y,x+tile,y+rise],'#8BA8E828');
    }
  }
  for (let i=0;i<map.rooms.length;i++) {
    const room=map.rooms[i];
    const {x,y,w,h} = room;
    box(x+14,y+14,w-28,h-28,null,'#B39B7039',1);
    if (y===0) {
      const bx = x + w*.51;
      path([bx-35,0,bx+35,0,bx-54,145,bx-148,145],glow(bx,0,161,colors.sky,'#78B6F400'));
      for (let k=-1;k<=1;k++) line([bx+20*k,0,bx+24*k-80,119],'#0C15282E',4);
      line([bx-69,45,bx+12,45],'#0C15282E',4);
    }
  }
  const runners=[
    [[168,139,135,80],[600,279,228,83],[1028,415,126,91],[600,95,174,55]],
    [[600,74,578,52],[600,279,390,93],[600,489,578,52]],
    [[600,278,253,102],[601,490,284,52],[132,170,96,122],[1072,395,96,123]],
    [[153,88,122,51],[1048,273,124,54],[153,465,123,59]],
    [[600,280,579,58],[600,280,86,266]]
  ];
  for(const [x,y,w,h] of runners[wing]) at(x,y,0,()=>weaveRunner(w,h,wing));
  if(wing===3) observatoryDome(rnd);
  if(wing===4) greatBellMosaic();
  const paper=ctx.getImageData(0,0,W,H);
  for (let n=0;n<paper.data.length;n+=4) {
    const dust=(rnd()-.5)*13;
    for (let c=0;c<3;c++) paper.data[n+c]+=dust;
  }
  ctx.putImageData(paper,0,0);
}

function weaveRunner(w,h,index) {
  for (const d of [-1,1]) for (let y=-h+1;y<h;y+=4) line([w*d,y,(w+5)*d,y],'#BC955A92',2);
  box(-w,-h,w*2,h*2,WING_THEME[index].rug,'#16121B',2);
  for (const p of [4,8,13]) box(-w+p,-h+p,2*w-p*2,2*h-p*2,null,'#D5AB6D8C',1);
  for (let x=-w+15;x<w-8;x+=12) for (const d of [-1,1]) gem(x,d*(h-6),2,'#D4AB75');
  for (const d of [-1,1]) {
    line([d*30,0,d*(w-21),0],'#AA784F',2);
    for (let x=41;x<w-15;x+=17) gem(d*x,0,7,'#28172940','#B9976159');
  }
  at(0,0,0,()=>{
    for(let i=0;i<8;i++) {
      path([0,0,-8,13,0,Math.min(w,h)-14,8,13],'#2C142241','#C39B647D');
      ctx.rotate(Math.PI/4);
    }
    gem(0,0,9,'#B9885380');
  });
}

function renderWall(b,colors) {
  const {x,y,w,h}=b;
  box(x,y+6,w,h,colors.drop,INK,3,2);
  box(x,y,w,h,colors.cap,INK,2,2);
  box(x+2,y+2,w-4,h-4,null,colors.edge,1.6,1);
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
    if(kind==='wall') renderWall(b,WING_THEME[map.index]);
    else at(x+w/2,y+h/2,h>w?Math.PI/2:0,kind==='crate'?oakCrate:kind==='pillar'?pillar:foldingScreen);
  }
}
