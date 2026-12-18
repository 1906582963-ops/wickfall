// Patrol, listen for footsteps, inspect a disturbance or pursue a confirmed sighting.
'use strict';

function newGuard(route,post,id) {
  const sentry = !!post;
  const home = sentry ? point(post) : route[0];
  const face = sentry ? post[2] : bearing(home,route[1]);
  return {
    ...home, route, sentry, id, face, base:face, waypoint:1,
    rail:sentry?[home,point(post.slice(3))]:null, postWait:1.1,
    step:id*.067, wait:0, path:[], goal:null, lamp:null, repair:0,
    meter:0, alarm:false, noticed:false, sees:false, memory:0, last:null,
    listen:0, source:null, moving:false
  };
}

function ringWatchBell(s,watch,location) {
  watch.bellUntil=s.time+2.6;
  sound(s,watch.hound?'bark':'bell',watch);
  ripple(s,watch,'bell',250);
  // Send a roaming keeper to the sighting, even beyond hearing distance.
  let backup=null;
  for(const g of s.guards) {
    if(g.sentry || g.hound || g.steward || g.repair || g.noticed || g.sees) continue;
    if(!backup || distance(g,location)<distance(backup,location)) backup=g;
  }
  if(backup) {
    backup.source=position(location);
    backup.listen=5;
    backup.calledUntil=s.time+2;
  }
}

function hearNoise(s,source,kind,radius) {
  ripple(s,source,kind,radius);
  for (const g of s.guards) {
    if(g.hound && !g.alarm && kind==='stone' && distance(g,source)<=320) {
      // The metal clink steals its attention, even mid-investigation.
      g.lured=g.listen=4.5;
      g.source=position(source);
      g.noticed=false;
      g.memory=g.meter=0;
      continue;
    }
    if(g.lured>0) continue;
    if (g.noticed || g.sees || g.repair>0 || g.calledUntil>s.time) continue;
    if(g.panel?.reset && kind!=='stone') continue;
    const falloff = clearLine(s.map,g,source) ? 1 : .66;
    if (distance(g,source) > radius * falloff * (g.steward?1.75:1)) continue;
    g.source = position(source);
    g.listen = kind==='stone' ? 4.5 : 1.65;
  }
}

function turnTo(g,angle,dt) {
  const max = (g.alarm ? 7 : g.steward ? 2.3 : 4.7)*dt;
  g.face = wrap(g.face + clamp(wrap(angle-g.face),-max,max));
}

function approach(s,g,goal,speed,dt) {
  if (distance(g,goal)<1.5) return true;
  if (!g.goal || distance(g.goal,goal)>6 || !g.path.length) {
    g.goal = position(goal);
    g.path = routeTo(s.map,g,goal);
  }
  const next = g.path[0];
  if (!next) return false;
  const d = distance(g,next), a = bearing(g,next);
  turnTo(g,a,dt);
  if (Math.abs(wrap(a-g.face)) > .85) return false;
  const step = Math.min(d,speed*dt);
  g.x += Math.cos(a)*step;
  g.y += Math.sin(a)*step;
  if (d<=step) g.path.shift();
  g.moving = true;
  g.step -= dt;
  if (g.step<=0) {
    g.step = g.alarm ? .28 : .48;
    sound(s,'boot',g);
    ripple(s,g,'boot',58);
  }
  return false;
}

function patrol(s,g,dt) {
  if (g.sentry) {
    turnTo(g,g.base + Math.sin(.92*s.time+g.id)*1.03,dt);
    g.postWait-=dt;
    if(g.postWait>0) return;
    const end=g.rail[g.waypoint], remaining=distance(g,end);
    if (remaining<.01) {
      g.waypoint=1-g.waypoint;
      g.postWait=1.1;
      return;
    }
    const step=Math.min(1,dt*31/remaining);
    g.x+=(end.x-g.x)*step;
    g.y+=(end.y-g.y)*step;
    g.moving=true;
    g.step-=dt;
    if(g.step<=0) {
      g.step=.65;
      sound(s,'boot',g);
      ripple(s,g,'boot',62);
    }
    return;
  }
  if (g.wait > 0) {
    g.wait -= dt;
    const scan=g.steward?Math.sin(g.wait*2.5)*.88:0;
    turnTo(g,bearing(g,g.route[g.waypoint])+scan,dt);
  } else if (approach(s,g,g.route[g.waypoint],g.hound?78:g.steward?42:HEIST.patrol+4*s.index,dt)) {
    g.waypoint = (g.waypoint+1)%g.route.length;
    g.wait = g.steward?2.5:.64;
  }
}

function updateGuard(s,g,dt) {
  g.moving = false;
  if(g.hound) g.lured=Math.max(0,g.lured-dt);
  trackSuspicion(s,g,dt);
  g.listen = Math.max(0,g.listen-dt);
  if(g.panel && (g.listen>0 || g.sees || g.noticed)) g.panel.reset=0;
  if (g.sees || g.noticed) {
    g.listen = g.repair = g.wait = 0;
    const angle = bearing(g,g.last);
    if (g.sees && !g.alarm) turnTo(g,angle,dt);
    else if (g.sentry || distance(g,g.last)<6) {
      turnTo(g,g.sees ? angle : g.face+dt*2.2,dt);
    } else approach(s,g,g.last,g.alarm ? HEIST.chase : HEIST.investigate,dt);
  } else if (g.listen > 0) {
    g.wait = 0;
    if (g.sentry || distance(g,g.source)<8) {
      turnTo(g,g.sentry ? bearing(g,g.source) : g.face+dt*1.8,dt);
    } else approach(s,g,g.source,g.hound?106:HEIST.investigate,dt);
  } else if(g.panel) resetBreaker(s,g,dt);
  else if (g.lamp) tendWick(s,g,dt);
  else patrol(s,g,dt);
}
