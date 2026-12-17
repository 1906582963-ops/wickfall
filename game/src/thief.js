// Run or sneak, bounce off cover, toss limited pebbles and collect relics.
'use strict';

function moveThief(s,keys,dt) {
  const p = s.player;
  p.quiet = keys.quiet;
  const len = Math.hypot(keys.x,keys.y);
  p.moving = false;
  if (!len) return;
  const speed = (p.quiet ? HEIST.sneak : HEIST.run) * dt / len;
  p.face = Math.atan2(keys.y,keys.x);
  const x = p.x+speed*keys.x, y = p.y+speed*keys.y;
  const old = position(p);
  if (walkable(s.map,x,p.y)) p.x = x;
  if (walkable(s.map,p.x,y)) p.y = y;
  p.moving = distance(old,p) > .001;
  if (!p.moving) return;
  p.step -= dt;
  if (p.step<=0) {
    p.step = p.quiet ? .42 : .27;
    sound(s,p.quiet?'brush':'step',p);
    if (!p.quiet) hearNoise(s,p,'run',HEIST.footfall);
  }
}

function stoneLanding(map,p,target) {
  const a = bearing(p,target), dx = Math.cos(a), dy = Math.sin(a);
  let max = Math.min(HEIST.throwRange,distance(p,target));
  for (const b of map.blocks) max = Math.min(max,hitBox(p.x,p.y,dx,dy,b,RADIUS)-1);
  const reach = Math.max(0,max);
  return {x:clamp(p.x+dx*reach,12,W-12),y:clamp(p.y+dy*reach,12,H-12)};
}

function throwPebble(s,target) {
  if (s.stones<1) return;
  const land = stoneLanding(s.map,s.player,target);
  const range = distance(s.player,land);
  if (range<24) return;
  s.stones--;
  sound(s,'toss',s.player);
  s.flying.push({start:position(s.player),land,duration:.12+range/870,age:0});
}

function landPebbles(s,dt) {
  for (const shot of s.flying) {
    shot.age += dt;
    if (shot.age >= shot.duration) {
      sound(s,'clink',shot.land);
      hearNoise(s,shot.land,'stone',HEIST.pebble);
    }
  }
  s.flying = s.flying.filter(shot=>shot.age<shot.duration);
}

function stealRelics(s) {
  for (const r of s.map.relics) {
    if (r.stolen || distance(s.player,r)>HEIST.grab || !clearLine(s.map,s.player,r)) continue;
    r.stolen = true;
    s.loot++;
    ripple(s,r,'loot',58);
    sound(s,'chime',r);
    if (s.loot===3) sound(s,'unlock',s.map.exit);
  }
}
