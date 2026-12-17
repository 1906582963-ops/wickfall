// Draw the scarf, uniforms, treasures, gate and guard tells in local coordinates.
'use strict';

function hoodedThief(p,t,exposed,lit) {
  const rim=exposed?'#FFA74A':'#8AD7FF';
  halo(p.x,p.y,47,rim+'55');
  ring(p.x,p.y,24+Math.sin(t*4),null,rim,2);
  ring(p.x,p.y,28,null,rim+'55');
  at(p.x,p.y,p.face,()=>{
    const tail=Math.sin(t*(p.moving?13:4))*5;
    const bob=p.moving?2*Math.sin(t*20):0;
    if (p.quiet) ctx.scale(.94,.9);
    oval(-2,4,17,16,'#030611AA');
    for(const d of [-1,1]) oval(d*bob*2,12*d,7,5,'#293F57',INK,2);
    path([-13,0,-26,4+tail,-39,tail*1.3,-34,-4+tail,-40,-9+tail,-24,-6+tail,-10,-9],'#4596D0',INK,2);
    line([-12,-6,-23,-2+tail,-32,-4+tail],'#99E2FF',2);
    oval(-3,0,12,16,'#6294C7',INK,2.5);
    path([-19,0,-8,-11,4,-13,13,-8,16,0,12,10,3,13,-8,11],exposed?'#FBE8C8':lit?'#F7EAD3':'#EDF5FF',INK,2.6);
    path([-15,0,-7,8,3,10,-4,4],'#96B5D6');
    oval(8,0,6,9,'#102036','#6898BD',1.5);
    for(const d of [-1,1]) oval(10,d*4,1.8,1.25,'#ABEDFF');
    path([29,-5,37,0,29,5],rim,INK,1.4);
  });
}

function keeperOrWatch(g,t) {
  const bob = g.moving?Math.sin(g.step*13)*2:0;
  const watch=g.sentry;
  oval(g.x+2,g.y+6,21,17,'#04060BA6');
  at(g.x,g.y,g.face,()=>{
    if (g.repair>0) ctx.scale(.88,.94);
    for (const d of [-1,1]) oval(3+bob*d*2,12*d,10,5,'#432D24',INK,2);
    if (watch) {
      path([-21,-18,-3,-22,8,-17,10,17,-3,22,-21,18,-16,0],'#384152',INK,3);
      line([-17,-17,-13,0,-17,17],'#90A6C5',2);
      line([-19,19,32,13],INK,6);
      line([-19,19,32,13],GOLD,3);
      path([21,15,24,6,28,10,40,12,28,16,27,22],'#FCEDCB',INK,2);
    } else {
      path([-7,-17,8,-10,11,12,-5,18,-23,12,-19,2,-25,-9],'#8C2D38',INK,2.7);
      line([-19,-10,-16,1,-19,10],'#EE915A',2);
      gem(-14,0,4,GOLD);
    }
    for(const d of [-1,1]) {
      oval(1,d*14,9,6,watch?'#72839B':'#CF773F',INK,2);
      line([-3,d*16,6,d*15],watch?'#E5E9FC':'#FFD779',2.5);
    }
    if(watch) {
      path([-13,-6,-5,-13,8,-11,14,0,8,11,-5,13,-13,6],'#7790AA',INK,2.5);
      path([3,-10,11,-7,14,0,11,7,3,10],'#111E30');
      line([-12,0,12,0],'#F0DCB2',4);
      line([-10,0,-18,0],'#CADBFA',6);
    } else {
      ring(0,0,13,'#421D29',INK,2);
      ring(0,0,10,'#8C2D38','#FFCF69',2.4);
      oval(8,0,4,9,'#3A1C25',INK);
      line([-6,-5,-7,1,-4,6],'#DE5C50',2.5);
      line([7,12,20,11],INK,6);
      box(12,5,15,13,'#AD6321',INK,2.4,3);
      halo(20,11,24,'#FFC739DB');
      ring(20,11,5,'#FFF8C6','#FFB72D',1.7);
    }
  });
}

function relicShrine(r,i,t) {
  const {x,y}=r;
  ring(x,y+5,19,'#0A131C',INK,2);
  ring(x,y,18,'#1B2833','#B6945F',2);
  gem(x,y,14,'#172433','#977848');
  if(r.stolen) return;
  halo(x,y,49,'#1DF5BA99');
  at(x,y-4+2*Math.sin(3*t+i),0,()=>{
    gem(0,0,23,'#16413CCA',JADE,1.8);
    if(i===0) {
      path([-11,-10,11,-10,7,0,2,4,2,9,9,12,-9,12,-2,9,-2,4,-7,0],GOLD,INK,1.6);
    } else if (i===1) {
      ring(0,0,12,null,PALE,3);
      path([-5,-5,0,-15,5,-5,14,0,5,5,0,15,-5,5,-14,0],GOLD,INK);
    } else {
      path([-13,-8,-6,-2,0,-12,6,-2,13,-8,9,10,-9,10],GOLD,INK,1.7);
      line([-8,7,8,7],'#975215',2);
    }
    gem(0,-1,6,JADE,'#E4FFED',1.5);
    star(15,-14,6+3*Math.sin(4*t),'#FDFFF0');
  });
}

function jadeGate(s,t) {
  const open = s.loot===3;
  const {x,y}=s.map.exit;
  const sign=y<200?1:-1;
  const edge=open?JADE:'#DEBA76';
  halo(x,y,open?102:69,open?'#13FBC89F':'#2AC6946A');
  at(x,y,0,()=>{
    box(-36,-30,72,58,'#232C39',INK,3,8);
    box(-31,-25,62,50,open?'#10534D':'#0D2226',edge,2.4,6);
    if(!open) {
      for(let i=-2;i<=2;i++) box(i*11-3,-23,6,46,'#53616E',INK,1.4);
      box(-28,-8,56,16,'#1B2634',INK,2);
      for(let i=0;i<3;i++) gem((i-1)*17,0,6,s.loot>i?JADE:'#232735',edge,1.5);
    } else {
      halo(0,0,45,'#72FFE6BF');
      for(let i=-1;i<=1;i++) {
        const k=(i*13+3*Math.sin(t*5))*sign;
        line([-13,k+6*sign,0,k-3*sign,13,k+6*sign],'#D8FFF3',3.4);
      }
    }
    for(const d of [-1,1]) {
      box(d*36-5,-29,10,58,'#606A73',INK,2,2);
      gem(d*36,0,7,JADE,'#172537',2);
    }
    line([-28,25*sign,28,25*sign],JADE,3);
  });
}

function guardSignals(s,g,t) {
  const {x,y}=g;
  if (g.alarm && !g.sees) {
    const p=g.last;
    line([x,y,p.x,p.y],'#FF9389B0',1.8,[4,5]);
    ring(p.x,p.y,18+Math.sin(t*6)*3,'#EF55382B','#FFAF9D',1.5);
    at(p.x,p.y,0,()=>{
      path([-16,0,-7,-11,6,-11,13,-4,13,5,6,11,-7,11],'#FFE3D9A1','#FFD5C7',1.6);
      oval(6,0,5,8,'#763A40');
      for (const d of [-1,1]) ring(7,3*d,1.5,'#FFF2DF');
    });
    if (distance(g,p)>55) tag(p.x,p.y+30,'LAST SEEN','#FFB6A4',93);
  }
  if(g.noticed || g.listen>0 || g.sees) {
    const danger=g.alarm;
    const accent=danger?'#FF5246':'#FFAB36';
    const k=y>49?y-35:y+36;
    if(danger) path([x,k-16,x+15,k+11,x-15,k+11],accent,INK,2);
    else gem(x,k,14,accent,INK,2);
    letters(danger?'!':'?',x,k+1,18,INK);
    if(g.meter>0) {
      ctx.beginPath();
      ctx.arc(x,y,24,-Math.PI/2,TAU*g.meter-Math.PI/2);
      paint(null,accent,3);
    }
  } else if(g.repair>0) {
    ring(x,y,25,null,INK,5);
    ctx.beginPath();
    ctx.arc(x,y,25,-Math.PI/2,TAU*g.repair/HEIST.repairs-Math.PI/2);
    paint(null,'#FFD865',4);
    tag(x,y>54?y-42:y+42,'RELIGHTING','#FFDD8C',113);
  } else if(g.lamp) {
    ring(x,y-29,10,INK,ICE);
    flame(x,y-27,4,t);
  }
}
