// A snuffed wick draws the nearest available keeper off his patrol.
'use strict';

function nearestLamp(s) {
  let closest, reach=HEIST.reach;
  for (const lamp of s.map.lamps) {
    const d=distance(s.player,lamp);
    if (d<=reach && clearLine(s.map,s.player,lamp)) {
      closest=lamp;
      reach=d;
    }
  }
  return closest;
}

function releaseKeeper(lamp) {
  if (lamp.owner) {
    lamp.owner.lamp = null;
    lamp.owner.repair = 0;
    lamp.owner = null;
  }
}

function kindle(s,lamp) {
  lamp.lit = true;
  releaseKeeper(lamp);
  lamp.flash = s.time;
  sound(s,'flame',lamp);
  ripple(s,lamp,'spark',65);
}

function toggleLamp(s,lamp=nearestLamp(s)) {
  if (!lamp || lamp.cut) return;
  if (!lamp.lit) return kindle(s,lamp);
  lamp.lit = false;
  lamp.offAt = s.time;
  s.snuffed++;
  sound(s,'snuff',lamp);
  ripple(s,lamp,'smoke',52);
}

// Keep a pending lamp in the queue even when every keeper is busy.
function dispatchKeepers(s) {
  for (const lamp of s.map.lamps) {
    if (lamp.cut || lamp.lit || lamp.owner || s.time - lamp.offAt < .38) continue;
    let shortest = Infinity;
    for (const g of s.guards) {
      if (g.sentry || g.hound || g.steward || g.lamp || g.noticed) continue;
      const path = routeTo(s.map,g,lamp);
      if (!path.length) continue;
      const travel = path.reduce((d,p,i)=>d+distance(p,path[i-1] || g),0);
      if (travel < shortest) {
        shortest = travel;
        lamp.owner = g;
      }
    }
    if (lamp.owner) lamp.owner.lamp = lamp;
  }
}

function tendWick(s,g,dt) {
  const lamp = g.lamp;
  if (distance(g,lamp)>27 || !clearLine(s.map,g,lamp)) {
    approach(s,g,lamp,HEIST.investigate,dt);
    return;
  }
  turnTo(g,bearing(g,lamp),dt);
  g.repair += dt;
  if (g.repair >= 2.6 && g.repair-dt < 2.6) {
    sound(s,'flint',lamp);
    ripple(s,lamp,'spark',30);
  }
  if (g.repair >= HEIST.repairs) kindle(s,lamp);
}
