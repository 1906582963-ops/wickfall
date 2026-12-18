// Composite the live manor, footsteps, intent trails and action prompts.
'use strict';

const ORIGIN = {x:40,y:91};

function soundWaves(s) {
  for(const r of s.ripples) {
    const v=r.age/r.duration, boot=r.kind==='boot';
    const accent=({boot:GOLD,run:ICE,stone:PALE,smoke:ICE,loot:JADE,spark:GOLD,bell:'#FF7258',key:GOLD,refill:PALE})[r.kind];
    ctx.save();
    ctx.globalAlpha=(1-v)*(boot?.72:.92);
    if (!boot) ctx.setLineDash([5,6]);
    ring(r.x,r.y,5+v*r.radius,null,accent,1.7);
    ring(r.x,r.y,3+v*r.radius*.66,null,accent,1);
    ctx.setLineDash([]);
    const caption={loot:'+1 RELIC',stone:'CLINK',key:'+1 KEY',refill:'+1 PEBBLE'}[r.kind];
    if(caption) tag(r.x,r.y-27-v*35,caption,accent,90);
    if(r.kind==='spark' || r.kind==='smoke' || r.kind==='loot') {
      for(let i=0;i<8;i++) star(r.x+Math.cos(i*2.4)*v*r.radius,r.y+Math.sin(i*2.4)*v*r.radius-13*v,4,accent);
    }
    ctx.restore();
  }
  for(const p of s.flying) {
    const k=p.age/p.duration;
    const x=p.start.x*(1-k)+p.land.x*k, y=p.start.y*(1-k)+p.land.y*k;
    oval(x,y,6,3,INK);
    ring(x,y-40*Math.sin(k*Math.PI),5,PALE,INK,2);
  }
}

function manorFrame(theme) {
  box(22,73,1236,596,theme.frame,'#080A10',3,4);
  box(25,76,1230,590,null,theme.edge,2);
  box(32,83,1216,576,theme.cap,theme.trim,1.4);
  for (const x of [31,1249]) for(let y=82;y<666;y+=72) gem(x,y,5,'#B1854B',INK);
  for(const x of [171,519,764,1102]) {
    box(x-40,77,80,12,'#7697C8','#0A0C17',3);
    for (let i=-2;i<=2;i++) box(x+i*17-1,76,3,14,'#12192A');
    line([x-39,87,x+39,87],'#AFD6F7',2);
  }
}

function renderManor(s,t,aim) {
  const risk=threat(s);
  const theme=WING_THEME[s.index];
  box(0,0,1280,720,theme.back);
  manorFrame(theme);
  at(ORIGIN.x,ORIGIN.y,0,()=>{
    box(0,0,W,H,INK);
    ctx.clip();
    ctx.lineJoin='round';
    illuminate(s,t);
    floorCables(s,t);
    patrolTrails(s);
    for(const plate of s.plates) drawAlarmPlate(plate);
    for(const b of s.beams) if(!b.offline) castSearchlight(s.map,b,t);
    for(const g of s.guards) renderVisionCone(s,g,t);
    ctx.drawImage(s.map.masonry,0,0);
    soundWaves(s);
    jadeGate(s,t);
    for(const l of s.map.lamps) sconce(l,t);
    for(const b of s.beams) clockworkTurret(b,t);
    const {panel,lamp}=nearbyDevice(s);
    for(const c of s.circuits) breakerPanel(s,c,t);
    drawPickups(s,t);
    s.map.relics.forEach((r,i)=>relicShrine(r,i,t));
    for(const g of s.guards) {
      const device=g.lamp||g.panel;
      if (device && !g.noticed && !g.listen && !g.repair && !g.panel?.reset) {
        ctx.lineDashOffset=-t*23;
        const trail=[g.x,g.y];
        const route=g.goal && distance(g.goal,device)<1 ? g.path : routeTo(s.map,g,device);
        for(const corner of route) trail.push(corner.x,corner.y);
        line(trail,g.panel?VIOLET:'#9DE7F7D9',2.3,[7,6]);
        ctx.lineDashOffset=0;
        if(g.lamp) ring(device.x,device.y,20+Math.sin(t*6)*2,null,ICE,1.4);
      }
      keeperOrWatch(g,t);
    }
    const veil=inCurtain(s.map,s.player);
    hoodedThief(s.player,t,risk.seen,!veil && !inShadow(s.map,s.player));
    for(const b of s.map.veils) velvetVeil(b,b===veil || s.guards.some(g=>inCurtain(s.map,g)===b));
    for(const g of s.guards) guardSignals(s,g,t);
    for(const plate of s.plates) plateSignal(plate,t);
    for(const c of s.circuits) breakerSignal(s,c,c===panel);
    const gate=s.map.exit;
    const locked=s.map.key && !s.map.key.taken;
    const gateLabel=locked?'EXIT · KEY NEEDED':s.loot<3?'EXIT  ·  '+s.loot+'/3':risk.hot||risk.seen?'LOSE SIGHT':'EXIT OPEN';
    const labelY=gate.y+(s.index===6?25:gate.y<200?40:-42);
    tag(gate.x,labelY,gateLabel,locked?'#FFE079':JADE,locked?146:112);
    const p=s.player;
    if(s.beams.some(b=>b.sees)) beamWarning(s);
    else if(lamp) {
      const hint=lamp.cut?'POWER CUT':lamp.lit?'E  ·  SNUFF':'E  ·  RELIGHT';
      tag(lamp.x,lamp.y<60||p.y<lamp.y?lamp.y+40:lamp.y-38,hint,burning(lamp)?PALE:ICE);
    }
    else if(veil && !risk.seen) tag(p.x,p.y>H-55?p.y-40:p.y+40,risk.hot?'KEEP LOW':'CONCEALED',ICE);
    if(aim && s.stones && distance(aim,p)>24) {
      const land=stoneLanding(s.map,p,aim);
      ring(land.x,land.y,7,null,'#FFF0C88F',1.3);
      ring(land.x,land.y,2,PALE);
    }
  });
  if(risk.hot || risk.amount>.4) {
    ctx.save();
    ctx.globalAlpha=.25+.1*Math.sin(t*10);
    box(0,0,1280,720,glow(640,360,735,'transparent','#FF3020','transparent'));
    ctx.restore();
  }
}
