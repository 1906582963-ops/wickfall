// A single fixed step advances the heist and checks the unseen exit condition.
'use strict';

function beginHeist(index,audio=null) {
  const map = constructManor(index);
  const guards = map.plan.patrols.map((path,id) => newGuard(path.map(point),null,id));
  for (const post of map.plan.posts) guards.push(newGuard(null,post,guards.length));
  if(map.plan.hound) guards.push({
    ...newGuard(map.plan.hound.map(point),null,guards.length),hound:true,lured:0
  });
  const beams=(map.plan.beams || []).map(newSearchlight);
  const plates=(map.plan.plates || []).map(newAlarmPlate);
  const circuits=installCircuits(map,guards);
  return {
    map, guards, beams, plates, circuits, trips:0, observers:[...guards,...beams,...plates], index, audio,
    player:{...point(map.plan.start),step:0,face:-.7,quiet:false},
    time:0, beat:0, stones:3, loot:0, snuffed:0, alerts:0, doubts:0,
    flying:[], ripples:[], caught:null, escaped:false
  };
}

function ripple(s,source,kind,radius) {
  const duration = kind==='bell' ? 2.6 : kind==='loot' ? 1 : kind==='boot' ? .85 : .66;
  s.ripples.push({...position(source),kind,radius,age:0,duration});
}

function rating(s) {
  return s.alerts ? 'Loud' : s.doubts ? 'Shadow' : 'Ghost';
}

function advanceHeist(s,keys,dt=STEP) {
  if (s.caught || s.escaped) return;
  s.time += dt;
  s.ripples = s.ripples.filter(r => (r.age+=dt)<r.duration);
  moveThief(s,keys,dt);
  tickCircuits(s);
  if (keys.use) operateDevice(s);
  if (keys.throwAt) throwPebble(s,keys.throwAt);
  landPebbles(s,dt);
  stealRelics(s);
  dispatchKeepers(s);
  for(const plate of s.plates) tickAlarmPlate(s,plate,dt);
  for(const beam of s.beams) sweepSearchlight(s,beam,dt);
  for (const g of s.guards) updateGuard(s,g,dt);
  const risk = threat(s);
  s.beat -= dt;
  if (s.beat<=0 && (risk.hot || risk.amount>.4)) {
    s.beat = .89-.24*risk.amount;
    sound(s,'pulse',s.player);
  }
  s.escaped = !s.caught && !risk.seen && !risk.hot && gateUnlocked(s) && distance(s.player,s.map.exit)<39;
}
