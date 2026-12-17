// Simulation scale, movement speeds and measurements shared by all wings.
'use strict';

const STEP = 1 / 60;
const W = 1200, H = 560;
const RADIUS = 11;
const HEIST = {
  run: 153, sneak: 80, reach: 54, grab: 32, throwRange: 305,
  footfall: 91, pebble: 240, repairs: 3, search: 4,
  patrol: 49, investigate: 71, chase: 129
};
const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const bearing = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const point = ([x, y]) => ({x, y});
const position = ({x, y}) => ({x, y});
const roomAt = ({x, y}) => Math.floor(x / 300) + 4 * (y < 180 ? 0 : y < 380 ? 1 : 2);
const timecode = t => [Math.floor(t / 60), Math.floor(t % 60)].map(k => String(k).padStart(2,'0')).join(':');
