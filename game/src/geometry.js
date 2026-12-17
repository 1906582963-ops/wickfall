'use strict';

// A single segment/rectangle test for sight, throwing stones and clearance.
function hitBox(x, y, dx, dy, box, pad = 0) {
  const ix = 1 / (dx || 1e-10), iy = 1 / (dy || 1e-10);
  const a = (box.x - pad - x) * ix, b = (box.x + box.w + pad - x) * ix;
  const c = (box.y - pad - y) * iy, d = (box.y + box.h + pad - y) * iy;
  const near = Math.max(0, Math.min(a,b), Math.min(c,d));
  return near <= Math.min(Math.max(a,b), Math.max(c,d)) ? near : Infinity;
}

function clearLine(map, a, b, pad = 0) {
  const dx = b.x - a.x, dy = b.y - a.y;
  return !map.blocks.some(box => hitBox(a.x, a.y, dx, dy, box, pad) <= 1);
}

function walkable(map, x, y, r = RADIUS) {
  return x >= r && x <= W-r && y >= r && y <= H-r &&
    !map.blocks.some(b => x > b.x-r && x < b.x+b.w+r && y > b.y-r && y < b.y+b.h+r);
}

// Precompute a visibility graph of expanded cover corners. Routes can start and
// finish between nodes, including the precise position of a sound or a last sighting.
function buildNavigation(map) {
  const corners = [];
  const p = RADIUS + 2;
  for (const b of map.blocks) {
    for (const x of [b.x-p,b.x+b.w+p]) for (const y of [b.y-p,b.y+b.h+p]) {
      if (walkable(map,x,y,p-1)) corners.push({x,y});
    }
  }
  const n = corners.length;
  const cost = corners.map(a => corners.map(b => clearLine(map,a,b,RADIUS) ? distance(a,b) : Infinity));
  const next = corners.map(() => corners.map((_,i) => i));
  for (let k=0; k<n; k++) for (let i=0; i<n; i++) for (let j=0; j<n; j++) {
    const via = cost[i][k] + cost[k][j];
    if (cost[i][j] > via) {
      cost[i][j] = via;
      next[i][j] = next[i][k];
    }
  }
  map.nav = {corners,cost,next};
}

function routeTo(map, start, goal) {
  if (clearLine(map,start,goal,RADIUS-0.01)) return [position(goal)];
  const {corners,cost,next} = map.nav;
  const visible = target => corners.map((p,i) => ({i,d:distance(target,p)}))
    .filter(({i}) => clearLine(map,target,corners[i],RADIUS-0.01));
  const ends = visible(goal);
  let first, last, best = Infinity;
  for (const a of visible(start)) for (const b of ends) {
    const length = a.d + cost[a.i][b.i] + b.d;
    if (length < best) {
      first = a.i;
      last = b.i;
      best = length;
    }
  }
  if (!isFinite(best)) return [];
  const points = [corners[first]];
  while (first !== last) {
    first = next[first][last];
    points.push(corners[first]);
  }
  points.push(position(goal));
  return points;
}
