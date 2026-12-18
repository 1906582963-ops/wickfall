// Clip cones against cover and shadow, then accumulate or decay suspicion.
'use strict';

const inCurtain = (map,p) => map.veils.find(b => p.x >= b.x && p.x <= b.x+b.w && p.y >= b.y && p.y <= b.y+b.h);
const burning = lamp=>lamp?.lit && !lamp.cut;
function inShadow(map,p) {
  const room=map.rooms.find(r=>p.x>=r.x && p.y>=r.y && p.x<r.x+r.w && p.y<r.y+r.h);
  return !burning(room?.lamp);
}

function fieldOfView(map,g) {
  if(g.hound) return {range:g.lured?24:inShadow(map,g)?78:150,half:.46,short:78};
  if(g.steward) return g.panel?.reset ? {range:34,half:.4,short:34} :
    {range:inShadow(map,g)?60:170,half:.72,short:60};
  const short = g.sentry ? 48 : 86;
  const crisis = g.alarm || g.noticed;
  const full = (g.sentry ? 275 : 222) + (crisis ? 24 : 0);
  return {
    range:g.repair > 0 ? 32 : inShadow(map,g) ? short : full,
    half:g.repair > 0 ? .42 : (g.sentry ? .63 : .53) + (crisis ? .1 : 0),
    short
  };
}

// The renderer and the eye use identical obstruction and dark-room limits.
function castRay(map,g,angle,view) {
  const dx = Math.cos(angle), dy = Math.sin(angle);
  let limit = view.range;
  for (const b of map.blocks) limit = Math.min(limit,hitBox(g.x,g.y,dx,dy,b));
  for (const b of map.veils) {
    const stop = hitBox(g.x,g.y,dx,dy,b);
    if (stop > 0) limit = Math.min(limit,stop);
  }
  if (limit > view.short) for (const room of map.rooms) {
    if (burning(room.lamp)) continue;
    const edge = hitBox(g.x,g.y,dx,dy,room);
    limit = Math.min(limit,Math.max(edge,view.short));
  }
  return limit;
}

function seesThief(map,g,p) {
  const d = distance(g,p);
  // A quiet hiding place stays safe during a passing patrol. Only a pursuer
  // following a confirmed sighting can reach inside at contact distance.
  if (inCurtain(map,p)) return g.alarm && d < 17 && clearLine(map,g,p);
  if (d < 24 && clearLine(map,g,p)) return true;
  const angle = bearing(g,p), view = fieldOfView(map,g);
  if(g.hound && !g.lured && d<=78 && d<=castRay(map,g,angle,view)) return true;
  return Math.abs(wrap(angle-g.face)) < view.half && d <= castRay(map,g,angle,view);
}

function trackSuspicion(s,g,dt) {
  const p = s.player;
  g.sees = seesThief(s.map,g,p);
  if (g.sees) {
    const d = distance(g,p);
    g.last = position(p);
    g.memory = HEIST.search;
    g.meter = Math.min(1,g.meter + dt * (d < 25 ? 2.7 : (1.16 - d/550) * (p.quiet ? .76 : 1)));
    if (!g.noticed && g.meter >= .28) {
      g.noticed = true;
      s.doubts++;
      sound(s,'notice',g);
    }
    if (!g.alarm && g.meter >= 1) {
      g.alarm = true;
      s.alerts++;
      sound(s,'alarm',g);
      if(g.sentry || g.hound) ringWatchBell(s,g,p);
    }
    if (g.alarm && d < 26) s.caught = g.hound?'Lantern Hound':g.sentry?'Nightwatch':g.steward?'Steward':'Lampkeeper';
  } else {
    g.memory = Math.max(0,g.memory-dt);
    g.meter = Math.max(0,g.meter-dt*(g.alarm ? .25 : .36));
    if (g.memory === 0 || (!g.noticed && !g.meter)) {
      g.alarm = g.noticed = false;
      g.last = null;
    }
  }
}

function threat(s) {
  const observers=s.observers;
  const hot = observers.some(g=>g.alarm);
  const seen = observers.some(g=>g.sees);
  const uneasy = observers.some(g=>g.noticed || g.listen>0);
  const amount = Math.max(...observers.map(g=>Math.max(g.meter,g.noticed ? .35*g.memory/HEIST.search : 0)));
  const label = hot ? (seen ? 'Alert' : 'Recovering') :
    seen ? (uneasy ? 'Suspicious' : 'Exposed') : uneasy ? 'Searching' : amount>0 ? 'Caution' : 'Hidden';
  return {hot,seen,amount,label};
}
