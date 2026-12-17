// Canvas drawing primitives, type and palette shared by the manor and menus.
'use strict';

const canvas = document.getElementById('game');
let ctx = canvas.getContext('2d');
const INK = '#080B10', GOLD = '#E6BA69', PALE = '#F5DEAC', JADE = '#4CE0B3', ICE = '#97D5FC';
const SERIF = 'Georgia, "Times New Roman", serif', SANS = '"Trebuchet MS", "Segoe UI", sans-serif', MONO = 'Consolas, monospace';
const TAU = Math.PI*2;

function layer(w,h,draw) {
  const image = document.createElement('canvas');
  image.width = w;
  image.height = h;
  const prev = ctx;
  ctx = image.getContext('2d');
  draw();
  ctx = prev;
  return image;
}

function at(x,y,a,draw) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(a);
  draw();
  ctx.restore();
}

function paint(fill,edge,width=1) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function box(x,y,w,h,fill,edge,width=1,r=0) {
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,r);
  paint(fill,edge,width);
}

function oval(x,y,rx,ry,fill,edge,width) {
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,TAU);
  paint(fill,edge,width);
}

function ring(x,y,r,fill,edge,width) {
  oval(x,y,r,r,fill,edge,width);
}

function path(coords,fill,edge,width) {
  ctx.beginPath();
  for (let i=0;i<coords.length;i+=2) ctx.lineTo(coords[i],coords[i+1]);
  if (fill) ctx.closePath();
  paint(fill,edge,width);
}

function line(coords,color,width=1,dashes=[]) {
  ctx.setLineDash(dashes);
  path(coords,null,color,width);
  ctx.setLineDash([]);
}

function gem(x,y,r,fill,edge,width=1) {
  path([x,y-r,x+r,y,x,y+r,x-r,y],fill,edge,width);
}

function glow(x,y,r,inner,outer,mid) {
  const ramp = ctx.createRadialGradient(x,y,0,x,y,r);
  ramp.addColorStop(0,inner);
  if (mid) ramp.addColorStop(.49,mid);
  ramp.addColorStop(1,outer);
  return ramp;
}

function halo(x,y,r,color) {
  box(x-r,y-r,r*2,r*2,glow(x,y,r,color,'transparent'));
}

function letters(str,x,y,size,color,align='center',font=SANS,spacing=0,bold=true) {
  ctx.textBaseline = 'middle';
  ctx.font = (bold?'bold ':'')+size+'px '+font;
  ctx.textAlign = align;
  ctx.letterSpacing = spacing+'px';
  ctx.fillStyle = color;
  ctx.fillText(str,x,y);
}

function tag(x,y,str,accent,width=106) {
  x = clamp(x,width/2,W-width/2);
  y = clamp(y,11,H-11);
  box(x-width/2,y-11,width,22,'#0A101BEF',accent,1,4);
  letters(str,x,y+1,12,accent,'center',SANS,.8);
}

function star(x,y,r,color) {
  path([x,y-r,x+r*.2,y-r*.2,x+r*.74,y,x+.2*r,y+.2*r,x,y+r,x-r*.2,y+r*.2,x-r*.74,y,x-.2*r,y-.2*r],color);
}
