// The full dotted arc previews the sweep. Only the clipped bright shaft detects.
'use strict';

function castSearchlight(map,b,t) {
  const fan=lightFan(map,b,BEAM_VIEW,b.face);
  const triggered=b.sees || b.alarm;
  const edge=triggered?'#FF4676':'#E0FEFF';
  const ice=triggered?'#FF235C':'#82EFFF';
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
  const color=b.sees||b.alarm?'#FF386C':'#6CE4FF';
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
    halo(20,0,44,color+'DA');
    oval(21,0,5,12,'#F8FFFF',color,2.3);
    ring(0,0,7,'#12294B',color,1.8);
    star(0,0,6,'#E7FDFF');
  });
  if (b.sees || b.bellUntil>t) tag(b.x,b.y+44,'BEAM!','#FF6797',80);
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
  if(s.beams.length || distance(k,s.player)<168) tag(k.x,k.y+42,'MASTER KEY','#FFDE76',114);
}
