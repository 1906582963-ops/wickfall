// Brass controls, live cable paths and in-world countdowns.
'use strict';

const VOLT='#62F0FF', VIOLET='#D8B8FF';

function fuseBolt(x,y,color) {
  at(x,y,0,()=>path([-1,-13,9,-13,2,-2,9,-2,-6,14,-3,3,-10,3],color,INK,1.6));
}

function floorCables(s,t) {
  for(const c of s.circuits) {
    const devices=c.lamps.map(i=>s.map.lamps[i]).concat(s.beams[c.beam]);
    const wires=devices.map(p=>[c.x,c.y,c.x,p.y,p.x,p.y]);
    for(const wire of wires) line(wire,'#06121CEA',6);
    for(const wire of wires) line(wire,c.expires?'#334952':'#9E7144',3.7);
    if(c.expires) continue;
    ctx.lineDashOffset=-t*42;
    for(const wire of wires) line(wire,'#52E0FFCC',2.6,[12,9]);
    ctx.lineDashOffset=0;
  }
}

function breakerPanel(s,c,t) {
  const {x,y}=c, down=!!c.expires, ready=!down && c.ready<=t;
  const pip=ready?'#48F0B4':down?'#FF5A5A':'#F7C279';
  if(down) {
    halo(x,y,55,'#00D3FF80');
    ring(x,y,26,null,INK,5);
    ctx.beginPath();
    ctx.arc(x,y,26,-Math.PI/2,TAU*blackoutLeft(s,c)/BLACKOUT_SECONDS-Math.PI/2);
    paint(null,VOLT,3.5);
    for(let i=0;i<3;i++) {
      const k=(t*2+i/3)%1;
      star(x+18+k*16,y-17+Math.sin(i*3+t*7)*14,6*(1-k),'#C1F9FF');
    }
  }
  box(x-19,y-19,38,40,'#1E2B34',INK,3,4);
  box(x-17,y-17,34,34,null,'#E8C05C',2.6,3);
  fuseBolt(x-5,y,down?'#5A7080':'#FFE45E');
  for(const dx of [-13,13]) for(const dy of [-13,13]) ring(x+dx,y+dy,1.4,PALE);
  box(x+6,y-10,6,20,INK);
  box(x+4,y+(down?3:-10),10,7,pip,INK,1.5,2);
}

function breakerSignal(s,c,nearest) {
  const {x,y}=c, down=!!c.expires, ready=!down && c.ready<=s.time;
  const shift=s.player.y>y && distance(s.player,c)<94?-43:43;
  if(down) tag(x,y+shift,'BLACKOUT '+blackoutLeft(s,c).toFixed(1)+'s',VOLT,130);
  else if(nearest && ready) tag(x,y+shift,'E  ·  TRIP FUSE','#FFE066',126);
  else if(!ready) tag(x,y+shift,'COOLING '+Math.ceil(c.ready-s.time)+'s',PALE,102);
  else tag(x,y+shift,'FUSE '+c.name,'#FFE066',74);
}

function circuitStatus(s) {
  const active=s.circuits.filter(c=>c.expires);
  box(316,12,146,26,'#0B1C29',active.length?VOLT:VIOLET,1.3,4);
  if(!active.length) {
    letters('STEWARD ON DUTY',389,26,12,VIOLET,'center',SANS,.5);
    return;
  }
  const label=active.length===1?'BLACKOUT '+blackoutLeft(s,active[0]).toFixed(1)+'s':
    active.map(c=>c.name+' '+blackoutLeft(s,c).toFixed(1)+'s').join('   ');
  at(330,25,0,()=>{ctx.scale(.74,.74);fuseBolt(0,0,VOLT)});
  letters(label,399,26,13,VOLT,'center',SANS,.5);
}
