// Draw the scarf, uniforms, treasures, gate and guard tells in local coordinates.
'use strict';

function hoodedThief(p,t,exposed,lit) {
  const rim=exposed?'#FFB04A':'#B8F4FF';
  halo(p.x,p.y,58,exposed?'#FFB04AC0':'#58D9FFA6');
  ring(p.x,p.y,28+Math.sin(t*4),null,rim,2.6);
  ring(p.x,p.y,34,null,rim+'88',1.5);
  at(p.x,p.y,p.face,()=>{
    const tail=Math.sin(t*(p.moving?13:4))*6;
    const bob=p.moving?3*Math.sin(t*20):0;
    path([33,-8,46,0,33,8,36,0],rim,INK,2);
    if (p.quiet) ctx.scale(.94,.92);
    oval(-2,4,22,23,'#030611B0');
    path([-24,-17,-8,-22,9,-17,13,0,9,17,-8,22,-24,17,-20,0],'#397AB6',INK,3);
    for(const d of [-1,1]) {
      line([-21,d*16,-9,d*20,6,d*16],rim,2.2);
      line([-19,d*11,-4,d*7],'#214574',3);
      oval(10+d*bob,16*d,8,5,'#17273D',INK,3);
      oval(12+d*bob,16*d,6,4,'#223148',rim,1.5);
      const k=tail+d*11;
      path([-11,d*4,-27,k-4,-47,k+tail,-39,k+4,-46,k+9,-28,k+5,-10,d*10],'#49B9FF',INK,2.5);
      line([-12,d*6,-28,k-1,-39,k+2],'#E1F7FF',1.9);
    }
    path([-21,0,-6,-13,9,-14,18,-8,21,0,18,8,9,14,-6,13],exposed?'#FFDB9D':lit?'#FFEBC9':'#F2F8FF',INK,3);
    path([-19,0,-4,10,10,11,2,6],'#9ABBD5');
    line([-17,0,0,-2,12,0],'#FFFFFF',2.7);
    path([10,-11,17,-7,20,0,17,7,10,11,13,0],'#122036');
    line([8,-11,12,0,8,11],'#69AEE1',2);
  });
}

function keeperOrWatch(g,t) {
  if(g.hound) return lanternHound(g,t);
  if(g.steward) return drawSteward(g,t);
  const bob = g.moving?Math.sin(g.step*13)*2:0;
  const watch=g.sentry;
  oval(g.x+2,g.y+6,21,17,'#04060BA6');
  at(g.x,g.y,g.face,()=>{
    if(watch) ctx.scale(1.12,1.12);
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
      line([-12,-16,-6,-12,-12,-8],PALE,2);
      path([6,-21,10,-25,15,-24,19,-17,7,-15],'#FFD56B',INK,1.8);
      ring(14,-16,2,PALE,INK);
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

function drawSteward(g,t) {
  at(g.x,g.y,g.face,()=>{
    ctx.setLineDash([3,5]);
    ring(0,0,36,null,'#CFAFFFB3',2);
    ctx.setLineDash([]);
    const stride=g.moving?4*Math.sin(t*13):0;
    const silver='#E8EFFA',gold='#EBD388';
    oval(-3,5,24,19,'#04081494');
    for(const d of [-1,1]) oval(7+stride*d,11*d,11,6,'#312139',INK,2);
    path([-24,-17,-6,-22,10,-17,11,16,-7,21,-24,16,-19,0],'#5D3482',INK,2.6);
    line([-20,-14,-16,2,-20,14],'#AD7DE0',2.2);
    line([-13,16,6,-17],silver,6);
    for(const d of [-1,1]) oval(1,16*d,8,5,silver,INK,2);
    path([-14,-6,-6,-14,6,-14,14,-6,14,6,6,14,-6,14,-14,6],'#301847',INK,3);
    path([-11,-5,-5,-11,5,-11,11,-5,11,5,5,11,-5,11,-11,5],'#5D3482',gold,2);
    gem(-1,0,6,silver,'#2F144D',1.6);
    line([8,-11,14,-20,23,-21],INK,8);
    line([8,-11,14,-20,23,-21],'#F0C96A',4);
    path([18,-25,32,-31,32,-11,18,-17],'#F0C96A',INK,2.5);
    oval(32,-21,4,10,'#713D2C',gold,2);
    if(g.listen) for(const x of [38,43]) line([x,-26,x+2,-21,x,-16],silver,1.8);
  });
}

function lanternHound(g,t) {
  at(g.x,g.y,g.face,()=>{
    const stride=g.moving?Math.sin(t*18)*5:0;
    const tail=Math.sin(t*6)*10;
    const copper='#E9964C',iron='#262028';
    oval(0,4,31,16,'#03040795');
    line([-15,0,-29,tail*.5,-39,tail-4],INK,8);
    line([-15,0,-29,tail*.5,-39,tail-4],copper,4);
    for(const d of [-1,1]) for(const side of [-1,1]) {
      oval(d*(14+stride*side),side*11,8,4,iron,copper,1.8);
    }
    oval(-6,0,18,11,iron,INK,3);
    path([-22,0,-15,-8,5,-11,9,0,5,11,-15,8],iron,copper,2);
    for(const x of [-12,-6,0]) line([x-3,-6,x,0,x-3,6],copper,1.6);
    halo(7,0,34,'#FF7624DA');
    box(4,-12,6,24,'#FFE177',INK,1.5,2);
    path([11,-8,6,-17,21,-11,31,-5,31,5,21,11,6,17,11,8],iron,INK,4);
    path([11,-8,6,-17,21,-11,31,-5,31,5,21,11,6,17,11,8],iron,copper,2);
    for(const d of [-1,1]) line([16,d*7,22,d*4],'#FFF593',3);
    box(26,-4,7,8,INK,copper,1,2);
  });
  if(!g.alarm) tag(g.x,g.y+41,g.lured?'LURED':'HOUND',g.lured?ICE:'#FFB878',78);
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
  const open=gateUnlocked(s), locked=s.map.key && !s.map.key.taken;
  const {x,y}=s.map.exit;
  const sign=y<200?1:-1;
  const edge=open?JADE:'#DEBA76';
  halo(x,y,open?102:69,open?'#13FBC89F':'#2AC6946A');
  at(x,y,0,()=>{
    box(-36,-30,72,58,'#232C39',INK,3,8);
    box(-31,-25,62,50,open?'#10534D':'#0D2226',edge,2.4,6);
    if (locked) {
      for(let i=-2;i<=2;i++) box(i*12-3,-23,6,46,'#E9BC5A',INK,1.5);
      ring(0,0,18,'#684421',INK,2);
      ring(0,0,15,'#FFE48C','#AF7523',2);
      ring(0,-4,5,INK);
      path([-2,-3,2,-3,5,9,-5,9],INK);
    } else if(!open) {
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
      gem(d*36,0,7,locked?GOLD:JADE,'#172537',2);
    }
    line([-28,25*sign,28,25*sign],JADE,3);
  });
}

function guardSignals(s,g,t) {
  const {x,y}=g;
  if(g.bellUntil>t) tag(x,y+43,g.hound?'BARK!':'BELL!','#FF8265',74);
  if (g.alarm && !g.sees) {
    const p=g.last;
    line([x,y,p.x,p.y],'#FF9389B0',1.8,[4,5]);
    ring(p.x,p.y,18+Math.sin(t*6)*3,'#EF55382B','#FFAF9D',1.5);
    at(p.x,p.y,0,()=>{
      path([-16,0,-7,-11,6,-11,13,-4,13,5,6,11,-7,11],'#FFE3D9A1','#FFD5C7',1.6);
      oval(6,0,5,8,'#763A40');
      for (const d of [-1,1]) ring(7,3*d,1.5,'#FFF2DF');
    });
    if (distance(g,p)>55 && distance(s.player,p)>70) tag(p.x,p.y+30,'LAST SEEN','#FFB6A4',93);
  }
  const attending=g.steward && !g.noticed && !g.sees;
  if(attending) {
    const label=g.listen?'HEARD!':g.panel?.reset?'RESETTING':'STEWARD';
    const dy=g.y>H-61?-45:45;
    tag(x,y+dy,label,VIOLET,label==='RESETTING'?106:90);
  }
  if(g.noticed || g.listen>0 || g.sees || (g.panel && !g.panel.reset)) {
    const danger=g.alarm;
    const accent=danger?'#FF5246':attending?VIOLET:'#FFAB36';
    const k=y>49 && !(attending && y>H-61)?y-35:y+36;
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
