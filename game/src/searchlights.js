// A clockwork lens ignores darkness. Cover, curtains and timing still work.
'use strict';

const BEAM_VIEW={range:506,half:.225,short:Infinity};

function newSearchlight([x,y,base,span,period,phase]) {
  return {x,y,base,span,period,phase,face:base+span*Math.sin(phase),
    meter:0,sees:false,alarm:false,noticed:false,memory:0};
}

function caughtInBeam(map,lens,target) {
  if (inCurtain(map,target)) return false;
  const direction=bearing(lens,target);
  if(Math.abs(wrap(direction-lens.face))>BEAM_VIEW.half) return false;
  return distance(lens,target)<=castRay(map,lens,direction,BEAM_VIEW);
}

function sweepSearchlight(s,lens,dt) {
  lens.face=lens.base+lens.span*Math.sin(lens.phase+s.time*2*Math.PI/lens.period);
  lens.sees=caughtInBeam(s.map,lens,s.player);
  if (lens.sees) {
    lens.memory=HEIST.search;
    lens.meter=Math.min(1,lens.meter+dt*1.72);
    if(!lens.noticed && lens.meter>=.3) {
      lens.noticed=true;
      s.doubts++;
      sound(s,'notice',lens);
    }
    if(!lens.alarm && lens.meter===1) {
      lens.alarm=true;
      s.alerts++;
      sound(s,'alarm',lens);
      ringWatchBell(s,lens,s.player);
    }
  } else {
    lens.memory=Math.max(0,lens.memory-dt);
    lens.meter=Math.max(0,lens.meter-dt*(lens.alarm?.25:.6));
    if(!lens.memory || (!lens.alarm && !lens.meter)) {
      lens.alarm=false;
      lens.noticed=false;
    }
  }
}
