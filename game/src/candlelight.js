'use strict';

// Split a fan at every occluder corner to keep the cast shadows sharp.
function lightFan(map,origin,view,face) {
  const arc = view.half;
  const rays = [-arc,arc];
  for(let a=-arc+.048; a<arc; a+=.048) rays.push(a);
  for(const b of map.occluders) {
    for (const x of [b.x,b.x+b.w]) for(const y of [b.y,b.y+b.h]) {
      if (Math.abs(x-origin.x)>view.range || Math.abs(y-origin.y)>view.range) continue;
      const a = wrap(Math.atan2(y-origin.y,x-origin.x)-face);
      if (Math.abs(a)<arc-.00003) rays.push(a-.00002,a+.00002);
    }
  }
  const fan = new Path2D();
  fan.moveTo(origin.x,origin.y);
  for(const a of rays.sort((a,b)=>a-b)) {
    const d = castRay(map,origin,a+face,view);
    fan.lineTo(origin.x+Math.cos(a+face)*d,origin.y+Math.sin(a+face)*d);
  }
  fan.closePath();
  return fan;
}

function cacheManor(map) {
  map.occluders = [...map.blocks,...map.veils,...map.rooms];
  map.floor = layer(W,H,()=>layFloor(map));
  map.masonry = layer(W,H,()=>drawMasonry(map));
  for(const l of map.lamps) l.fan=lightFan(map,l,{half:Math.PI,range:239,short:Infinity},0);
}

function illuminate(s,t) {
  const {map}=s;
  if (!map.floor) cacheManor(map);
  ctx.drawImage(map.floor,0,0);
  const theme=WING_THEME[map.index];
  box(0,0,W,H,theme.shade);
  for(const room of map.rooms) {
    if (burning(room.lamp)) continue;
    box(room.x,room.y,room.w,room.h,theme.dark);
    for(let k=0;k<room.w+room.h;k+=10) {
      const x=room.x+k, y=room.y;
      line([Math.min(x,room.x+room.w),y+Math.max(0,k-room.w),x-Math.min(room.h,k),y+Math.min(room.h,k)],'#87CAFF0A');
    }
  }
  ctx.save();
  ctx.globalCompositeOperation='screen';
  for(const l of map.lamps) {
    if (!burning(l)) continue;
    const f=Math.sin(t*5+l.x)+.5*Math.sin(t*13+l.y);
    const bloom=l.flash===undefined ? 0 : Math.max(0,1-(s.time-l.flash)/.37);
    ctx.fillStyle=glow(l.x,l.y,210+f*5+bloom*18,theme.fire+'A9',theme.pool+'00',theme.pool+'53');
    ctx.fill(l.fan);
  }
  for(const g of s.guards) {
    if(g.sentry || g.hound) continue;
    ctx.fillStyle=glow(g.x,g.y,91,g.steward?'#D292FF70':'#FDB63C70','#CA551000');
    ctx.fill(lightFan(map,g,{half:Math.PI,range:91,short:Infinity},0));
  }
  ctx.restore();
}

function patrolTrails(s) {
  for (const g of s.guards) {
    if (g.sentry) {
      const [a,b]=g.rail;
      at(a.x,a.y,bearing(a,b),()=>{
        const length=distance(a,b);
        for(const side of [-3,3]) line([0,side,length,side],'#D8AC5EA8',1.6);
        for(const x of [0,length]) {
          ring(x,0,8,'#382816','#DBAF63',2);
          gem(x,0,4,GOLD);
        }
      });
      ring(g.x,g.y,27,null,'#DDAD6688',1.5);
      for(let a=0;a<TAU;a+=TAU/8) gem(g.x+Math.cos(a)*27,g.y+Math.sin(a)*27,3,'#BE955D');
    } else {
      if (!g.trail) {
        const coords=[g.route[0].x,g.route[0].y];
        g.route.forEach((p,i)=>{
          for(const k of routeTo(s.map,p,g.route[(i+1)%g.route.length])) coords.push(k.x,k.y);
        });
        g.trail=coords;
      }
      line(g.trail,'#F3C48161',2,[3,11]);
      for(const p of g.route) gem(p.x,p.y,3,'#DEB68169');
    }
  }
}

function renderVisionCone(s,g,t) {
  const {x,y}=g, view=fieldOfView(s.map,g);
  if(g.hound && !g.lured) {
    const scent=lightFan(s.map,g,{range:78,short:Infinity,half:Math.PI},0);
    ctx.save();
    ctx.fillStyle='#FF89331C';
    ctx.strokeStyle='#FFC175';
    ctx.lineWidth=2.7;
    ctx.setLineDash([5,4]);
    ctx.lineDashOffset=-t*13;
    ctx.fill(scent);
    ctx.stroke(scent);
    ctx.restore();
  }
  const lure=g.lamp && !g.noticed && !g.listen;
  const concern=g.noticed || g.listen;
  const tint=g.alarm?'#FF382F':concern?'#FF831F':g.steward?'#BA7AFF':lure?'#FFCE6B':'#FFC044';
  const edge=g.alarm?'#FF5950':concern?'#FFA03B':g.steward?VIOLET:lure?'#7AD4E6':'#FFDA7AC9';
  const fan = lightFan(s.map,g,view,g.face);
  ctx.save();
  ctx.fillStyle=glow(x,y,view.range,tint+'BA',tint+(g.alarm?'49':'23'),tint+(g.alarm?'8A':'68'));
  ctx.fill(fan);
  ctx.strokeStyle=edge;
  ctx.lineWidth=g.alarm?3:concern?2.4:1.6;
  if (lure || (g.sentry && inShadow(s.map,g))) ctx.setLineDash([7,5]);
  ctx.stroke(fan);
  ctx.clip(fan);
  for(let i=-2;i<=2;i++) {
    const a=g.face+view.half*i/3;
    line([x,y,x+Math.cos(a)*view.range,y+Math.sin(a)*view.range],'#FFFAC723');
  }
  if (g.alarm) {
    for(let i=0;i<view.range;i+=16) {
      const r=i+(t*44%16);
      ring(x,y,r,null,'#FF989760',2);
    }
  }
  ctx.restore();
}

function flame(x,y,r,t) {
  at(x,y,Math.sin(t*7+x)*.1,()=>{
    path([-r,1,-.8*r,-r,.22*r,-2.37*r,r,-.45*r,.9*r,.6*r,0,r,-.66*r,.74*r],'#FFA02D');
    oval(0,-1,.64*r,1.05*r,'#FFFACF');
  });
}

function sconce(l,t) {
  const {x,y}=l;
  oval(x,y+7,15,8,'#080B1077');
  const lit=burning(l);
  ring(x,y,13,'#302632',lit?'#EBB657':'#637896',2);
  gem(x,y,16,'#252131',lit?'#D78B37':'#99BCE1',1.6);
  box(x-8,y+3,16,5,lit?'#D58730':'#56657E',INK,1.5,2);
  if (lit) {
    halo(x,y-4,52,'#FF9B11CF');
    halo(x,y-4,22,'#FFE853E6');
    flame(x,y-3,6,t);
    for(let i=0;i<6;i++) {
      const a=t*.6+2.41*i+x;
      ring(x+Math.cos(a)*(22+i*6),y+Math.sin(a)*25,1+Math.sin(a)*.5,'#FFEC9FB8');
    }
  } else if(l.cut) {
    fuseBolt(x,y,'#7FA9BC');
  } else {
    halo(x,y,37,'#5CB4FF5C');
    ring(x,y-2,6,null,ICE,2.2);
    for(let i=0;i<4;i++) {
      const v=(t*.56+i*.25)%1;
      ctx.beginPath();
      ctx.moveTo(x,y-8);
      ctx.bezierCurveTo(x+13*Math.sin(v*5),y-18,x-18*Math.cos(v*8),y-25,x+13*Math.sin(v*7),y-16-39*v);
      paint(null,'rgba(198,225,255,'+(.8-v*.54)+')',2.6);
    }
  }
}
