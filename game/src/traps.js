// The four entrances to the vault alternate on one six-second escapement.
'use strict';

function newAlarmPlate([x,y,w,h,offset]) {
  return {x:x+w/2,y:y+h/2,w,h,offset,armed:offset<3,remaining:3,
    alarm:false,pressure:0,meter:0,memory:0};
}

function tickAlarmPlate(s,plate,dt) {
  const phase=(s.time+plate.offset)%6;
  const armed=phase<3;
  if(armed!==plate.armed && distance(plate,s.player)<180) sound(s,'flint',plate);
  plate.armed=armed;
  plate.remaining=3-phase%3;
  const p=s.player;
  const standing=Math.abs(p.x-plate.x)<plate.w/2 && Math.abs(p.y-plate.y)<plate.h/2;
  // A moment to step back if the clock turns as the thief reaches the lip.
  plate.pressure=armed && standing ? plate.pressure+dt : 0;
  if(!plate.alarm && plate.pressure>=.2) {
    plate.alarm=true;
    s.alerts++;
    sound(s,'alarm',plate);
    ringWatchBell(s,plate,p);
  }
  if(plate.alarm) {
    plate.memory=plate.pressure?HEIST.search:Math.max(0,plate.memory-dt);
    plate.alarm=plate.memory>0;
  }
  plate.meter=plate.alarm?plate.memory/HEIST.search:plate.pressure/.2;
}
