// A clockwork lens ignores darkness. Cover, curtains and timing still work.
'use strict';

const BEAM_VIEW={range:506,half:.20,short:Infinity};
const BEAM_WARNING=.25;

function newSearchlight([x,y,base,span,period,phase]) {
  return {x,y,base,span,period,phase,face:base+span*Math.sin(phase),
    meter:0,sees:false,alarm:false,noticed:false,memory:0,warning:0};
}

function caughtInBeam(map,lens,target) {
  if (lens.offline || inCurtain(map,target)) return false;
  const direction=bearing(lens,target);
  if(Math.abs(wrap(direction-lens.face))>BEAM_VIEW.half) return false;
  return distance(lens,target)<=castRay(map,lens,direction,BEAM_VIEW);
}

function sweepSearchlight(s,lens,dt) {
  lens.face=lens.base+lens.span*Math.sin(lens.phase+s.time*2*Math.PI/lens.period);
  const wasVisible=lens.sees;
  lens.sees=caughtInBeam(s.map,lens,s.player);
  if (lens.sees) {
    lens.memory=HEIST.search;
    // Duck out and back before the meter clears and the lens still tracks you.
    if(!wasVisible && !lens.alarm && !lens.meter) {
      lens.warning=BEAM_WARNING;
      sound(s,'lens',lens);
    }
    const grace=Math.min(dt,lens.warning);
    lens.warning=lens.warning<=dt+1e-9 ? 0 : lens.warning-grace;
    lens.meter=Math.min(1,lens.meter+(dt-grace)*.95);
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
    lens.warning=0;
    lens.memory=Math.max(0,lens.memory-dt);
    lens.meter=Math.max(0,lens.meter-dt*(lens.alarm?.25:.75));
    if(!lens.memory || (!lens.alarm && !lens.meter)) {
      lens.alarm=false;
      lens.noticed=false;
    }
  }
}
