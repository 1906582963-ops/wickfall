// The full dotted arc previews the sweep. Only the clipped bright shaft detects.
'use strict';

function castSearchlight(map,b,t) {
  const fan=lightFan(map,b,BEAM_VIEW,b.face);
  const triggered=b.sees || b.alarm;
  const edge=b.warning?'#FFE680':triggered?'#FF4676':'#E0FEFF';
  const ice=b.warning?'#FFD660':triggered?'#FF235C':'#82EFFF';
  ctx.save();
  ctx.fillStyle=glow(b.x,b.y,BEAM_VIEW.range,ice+'DB',ice+'32',ice+'78');
  ctx.fill(fan);
  ctx.strokeStyle=edge;
  ctx.lineWidth=2.3;
  ctx.stroke(fan);
  ctx.clip(fan);
  at(b.x,b.y,b.face,()=>{
    for(let i=-3;i<=3;i++) line([4,0,506,29*i],edge+'57',1.5);
    if(triggered) for(let d=0;d<500;d+=24) ring(0,0,d+t*70%24,null,'#FFC0C8A0',1.6);
  });
  ctx.restore();
  const radius=BEAM_VIEW.range*.82;
  at(b.x,b.y,b.base,()=>{
    ctx.beginPath();
    ctx.arc(0,0,radius,-b.span,b.span);
    ctx.setLineDash([5,6]);
    paint(null,'#9AE5FF9C',1.6);
    ctx.setLineDash([]);
    for(const d of [-1,1]) at(0,0,b.span*d,()=>{
      path([radius,9*d,radius-5,-4*d,radius+5,-4*d],'#C4F3FFAB');
    });
  });
}

function clockworkTurret(b,t) {
  const color=b.offline?'#3B4F5E':b.warning?'#FFD660':b.sees||b.alarm?'#FF386C':'#6CE4FF';
  at(b.x,b.y,b.face,()=>{
    ring(0,0,24,'#2A2431',INK,3);
    for(let k=0;k<8;k++) {
      ctx.rotate(TAU/8);
      box(17,-5,9,10,'#C19D54',INK,1.7,1);
    }
    ring(0,0,20,'#5C492B','#E6C275',2.4);
    ring(0,0,14,'#19273C',INK,2);
    for(const d of [-1,1]) ring(-9,d*12,2.3,PALE,INK);
    path([-7,-7,18,-14,18,14,-7,7],'#37607D',INK,2.2);
    box(14,-15,9,30,PALE,INK,2,3);
    if(!b.offline) halo(20,0,44,color+'DA');
    oval(21,0,5,12,b.offline?INK:'#F8FFFF',color,2.3);
    ring(0,0,7,'#12294B',color,1.8);
    star(0,0,6,b.offline?color:'#E7FDFF');
  });
  if(b.offline) {
    star(b.x+22,b.y-16,4+3*Math.sin(t*13),'#ADF5FF');
    tag(b.x,b.y-41,'OFFLINE','#8AC8DC',88);
  } else if (b.sees || b.bellUntil>t) tag(b.x,b.y+44,'BEAM!',b.warning?PALE:'#FF6797',80);
}

function beamWarning(s) {
  const lens=s.beams.filter(b=>b.sees).sort((a,b)=>b.meter-a.meter)[0];
  if(!lens) return;
  const {x,y}=s.player;
  const accent=lens.warning?'#FFDE70':'#FF6886';
  const cy=y<65?y+46:y-46, cx=clamp(x,59,W-59);
  ring(x,y,28+10*lens.warning/BEAM_WARNING,null,accent,3);
  tag(cx,cy,'BREAK SIGHT',accent,118);
  box(cx-57,cy+6,114,4,INK);
  box(cx-57,cy+6,114*(lens.warning?lens.warning/BEAM_WARNING:lens.meter),4,accent);
}

function keyGlyph(x,y,scale,color) {
  at(x,y,-Math.PI*.25,()=>{
    ctx.scale(scale,scale);
    line([-5,0,22,0],INK,10);
    for (let i=0;i<2;i++) line([12+8*i,-1,12+8*i,10],INK,9);
    for (let i=0;i<2;i++) line([12+8*i,0,12+8*i,9],color,5);
    line([-5,0,23,0],color,6);
    ring(-12,0,10,INK,INK,5);
    ring(-12,0,8,null,color,5);
  });
}

function plateColor(p) {
  return p.armed?'#FF6446':p.remaining<.8?'#FFE68A':'#79F0EB';
}

function drawAlarmPlate(p) {
  const color=plateColor(p);
  const vertical=p.h>p.w;
  at(p.x,p.y,vertical?Math.PI/2:0,()=>{
    const w=Math.max(p.w,p.h)/2;
    box(-w,-24,2*w,48,p.armed?'#631D19':'#123742',INK,4,4);
    box(-w+2,-21,2*w-4,42,null,color,2,3);
    for(const d of [-1,1]) {
      for(let k=26;k<w-6;k+=11) line([k*d-4,-17,k*d+4,17],color+'88',5);
      for(const y of [-18,18]) ring(d*(w-5),y,2,GOLD,INK);
    }
  });
  at(p.x,p.y,0,()=>{
    halo(0,0,44,color+(p.pressure?'FF':'52'));
    ring(0,0,23,INK,GOLD,1.6);
    ctx.beginPath();
    ctx.arc(0,0,18,-Math.PI/2,-Math.PI/2+TAU*p.remaining/3);
    paint(null,color,4);
    if(p.armed) {
      ring(0,8,3,color);
      path([-10,6,-7,2,-6,-6,-2,-9,2,-9,6,-6,7,2,10,6],color);
      ring(0,-10,2,color);
    } else {
      for(const y of [-4,4]) line([-8,y+3,0,y-3,8,y+3],color,3);
    }
  });
}

function plateSignal(p,t) {
  const color=plateColor(p);
  if(p.bellUntil>t) tag(p.x,p.y-38,'BELL!',color,74);
  else if(p.w>=p.h) tag(p.x,p.y+(p.y>135 && p.y<280?-40:40),
    (p.armed?'ARMED':p.remaining<.8?'HURRY':'CROSS')+'  '+p.remaining.toFixed(1),color,108);
}

function drawPickups(s,t) {
  for(const c of s.map.caches) {
    if(c.used) continue;
    ring(c.x,c.y,13,'#33242B',INK,2);
    ctx.setLineDash([3,4]);
    ring(c.x,c.y,14,null,'#C2D1DE',1.5);
    ctx.setLineDash([]);
    for(const [dx,dy] of [[-5,3],[5,3],[0,-5]]) oval(c.x+dx,c.y+dy,5,4,'#EDE7DA',INK,1.4);
    if(s.stones<3) star(c.x+11,c.y-10,6+Math.sin(t*4),PALE);
  }
  const k=s.map.key;
  if(!k || k.taken) return;
  halo(k.x,k.y,57,'#FFCF57C2');
  ring(k.x,k.y,26,'#452545','#E2AC55',2.4);
  ring(k.x,k.y,22,'#260F2E','#814650',2);
  keyGlyph(k.x,k.y+2*Math.sin(t*3),1,'#FFE07D');
  star(k.x+19,k.y-19,7+Math.sin(t*4)*2,'#FFFFEA');
  if(s.beams.length || distance(k,s.player)<168) tag(k.x,k.y>480||s.circuits.length?k.y-42:k.y+42,'MASTER KEY','#FFDE76',114);
}
