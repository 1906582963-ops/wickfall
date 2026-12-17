// Local gameplay regression suite. Run with node verify.mjs, no test framework.
import { readFileSync } from 'node:fs';
import { compileFunction } from 'node:vm';
import assert from 'node:assert/strict';

const files = ['config','geometry','manors','sight','lamps','guards','thief','sound','heist','records','searchlights','traps','replays'];
const game = files.map(name => readFileSync(new URL('./game/src/'+name+'.js', import.meta.url),'utf8')).join('\n');
const runChecks = compileFunction(game+'\n('+verify.toString()+')()', ['assert']);
runChecks(assert);

function verify() {
  const rest={x:0,y:0};
  const wait=(s,n)=>{for(let i=0;i<n;i++) advanceHeist(s,rest)};
  let repairs=0;
  assert.equal(MANORS.length,5);
  for(let index=0;index<MANORS.length;index++) {
    const s=beginHeist(index), map=s.map;
    assert.equal(s.stones,3);
    assert.equal(!!map.key,index>0);
    assert.equal(map.rooms.length,map.lamps.length);
    assert.equal(map.rooms.reduce((total,r)=>total+r.w*r.h,0),W*H);
    for(const g of s.guards.filter(g=>g.sentry)) {
      assert(clearLine(map,...g.rail,RADIUS),'Nightwatch route intersects cover');
      for(const v of map.veils) {
        const [a,b]=g.rail;
        assert(hitBox(a.x,a.y,b.x-a.x,b.y-a.y,v,RADIUS)>1);
      }
    }
    const patrols=s.guards.flatMap(g=>g.route || g.rail);
    for(const p of [...map.lamps,...map.relics,...map.caches,...(map.key?[map.key]:[]),map.exit,...patrols]) {
      assert(walkable(map,p.x,p.y),'Blocked in wing '+index+' at '+JSON.stringify(p));
      assert(routeTo(map,s.player,p).length>0);
    }
    for (const g of s.guards.filter(g=>!g.sentry)) {
      for (const [i,p] of g.route.entries()) {
        let from=p;
        for (const to of routeTo(map,p,g.route[(i+1)%g.route.length])) {
          for (const v of map.veils) {
            assert(hitBox(from.x,from.y,to.x-from.x,to.y-from.y,v,RADIUS)>1,'Patrol clips curtain');
          }
          from=to;
        }
      }
    }
    wait(s,1800);
    assert.equal(s.doubts,0,'Starting point must be safe');
    for(const [i] of map.lamps.entries()) {
      const q=beginHeist(index), lamp=q.map.lamps[i];
      Object.assign(q.player,position(lamp));
      toggleLamp(q);
      assert(inShadow(q.map,q.player));
      Object.assign(q.player,point(q.map.plan.start));
      wait(q,45);
      assert(lamp.owner && !lamp.owner.sentry && !lamp.owner.hound);
      wait(q,1455);
      assert(lamp.lit && !lamp.owner);
      repairs++;
    }
  }
  console.log(repairs,'lamps restored. All patrols avoid curtain hiding places.');

  const hidden=beginHeist(0);
  const v=hidden.map.veils[0];
  hidden.player.x=v.x+v.w/2;
  hidden.player.y=v.y+v.h/2;
  Object.assign(hidden.guards[0],position(hidden.player));
  assert(!seesThief(hidden.map,hidden.guards[0],hidden.player));
  const contact=beginHeist(0);
  Object.assign(contact.player,position(contact.guards[0]));
  wait(contact,40);
  assert.equal(contact.caught,'Lampkeeper');
  const alarm=captureReplay('alert');
  assert.equal(threat(alarm).label,'Recovering');
  assert(alarm.guards.some(g=>g.sentry && g.bellUntil>alarm.time));
  assert(alarm.guards.some(g=>!g.sentry && g.listen>0));
  assert(alarm.ripples.some(r=>r.kind==='stone'));
  assert.equal(threat(captureReplay('cover')).label,'Hidden');
  const snuff=captureReplay('snuff');
  assert.equal(snuff.stones,2);
  assert(snuff.guards.some(g=>g.repair>0));
  const vault=captureReplay('vault');
  assert(gateUnlocked(vault) && !threat(vault).seen && !threat(vault).hot && !vault.caught);
  assert.equal(vault.plates.filter(p=>p.armed).length,2);
  const finale=captureReplay('finale');
  assert(!finale.caught && !finale.map.key.taken && finale.beams.length===3);
  assert(finale.guards.some(g=>g.hound && !g.lured));
  const obs=captureReplay('observatory');
  assert.equal(obs.beams.length,3);
  assert(!obs.caught && !obs.map.key.taken);
  const overlap={player:{x:0,y:0},map:{blocks:[],lamps:[{x:51,y:0},{x:0,y:22},{x:0,y:55}]}};
  assert.equal(nearestLamp(overlap),overlap.map.lamps[1]);
  overlap.map.blocks.push({x:-5,y:6,w:10,h:3});
  assert.equal(nearestLamp(overlap),overlap.map.lamps[0]);
  const test=beginHeist(3);
  test.loot=3;
  assert(!gateUnlocked(test));
  const {exit,key,caches}=test.map;
  assert(!canEnter(test.map,exit.x,exit.y));
  Object.assign(test.player,position(key));
  stealRelics(test);
  assert(gateUnlocked(test) && canEnter(test.map,exit.x,exit.y));
  test.stones=0;
  Object.assign(test.player,position(caches[0]));
  stealRelics(test);
  stealRelics(test);
  assert.equal(test.stones,1);
  assert.equal(beginHeist(3).stones,3);
  const lens=test.beams[0];
  const floor={blocks:[],veils:[],rooms:[{x:0,y:0,w:W,h:H,lamp:{lit:false}}]};
  assert(caughtInBeam(floor,lens,key),'Mechanical lens must see through darkness');
  floor.blocks.push({x:430,y:260,w:41,h:41});
  assert(!caughtInBeam(floor,lens,key),'Cover must cut the beam');
  const sentry=beginHeist(3);
  const beam=sentry.beams[0];
  Object.assign(sentry.player,{x:360,y:277});
  // Hold a lens steady to isolate warning, charge and decay from the sweep.
  const expose=frames=>{for(let i=0;i<frames;i++) sweepSearchlight(sentry,beam,STEP)};
  expose(14);
  assert(beam.warning>0 && !beam.meter);
  expose(1);
  assert(!beam.warning && !beam.meter);
  expose(30);
  assert(Math.abs(beam.meter-.475)<1e-8);
  Object.assign(sentry.player,point(sentry.map.plan.start));
  expose(20);
  assert(Math.abs(beam.meter-.225)<1e-8);
  expose(20);
  Object.assign(sentry.player,{x:360,y:277});
  expose(78);
  assert(!beam.alarm);
  expose(1);
  assert(beam.alarm && sentry.guards.some(g=>g.listen>0));
  Object.assign(sentry.player,point(sentry.map.plan.start));
  expose(250);
  assert(!beam.alarm && !beam.meter);
  console.log('Lamp choice, alarm bell, stone refill, key gate, beam occlusion and recovery passed.');

  // Count unlit frames at the central key and across the full pickup disc.
  // For the disc, use angular extent without cover, a conservative lower bound.
  const dome=beginHeist(3);
  const centre=dome.map.key;
  const period=dome.beams[0].period;
  assert(dome.beams.every(b=>b.period===period));
  for(const radius of [0,HEIST.grab]) {
    const windows=[];
    let clear=0;
    for(let n=0;n<Math.round(period/STEP);n++) {
      dome.time=n*STEP;
      for(const b of dome.beams) sweepSearchlight(dome,b,STEP);
      const lit=dome.beams.some(b=>radius===0?caughtInBeam(dome.map,b,centre):
        Math.abs(wrap(bearing(b,centre)-b.face))<=BEAM_VIEW.half+Math.asin(radius/distance(b,centre)));
      if(!lit) clear++;
      else if(clear) {
        windows.push(clear*STEP);
        clear=0;
      }
    }
    assert.equal(windows.length,2);
    assert(windows.every(t=>t>=2));
    console.log('IV key radius',radius,'beam-free seconds per',period,'s:',windows.map(t=>t.toFixed(3)));
  }

  const crypt=beginHeist(2),plate=crypt.plates[0];
  const tickPlate=frames=>{
    for(let n=0;n<frames;n++) {
      crypt.time+=STEP;
      tickAlarmPlate(crypt,plate,STEP);
    }
  };
  Object.assign(crypt.player,position(plate));
  tickPlate(10);
  assert(!plate.alarm);
  tickPlate(10);
  assert(plate.alarm && crypt.alerts===1 && crypt.guards.some(g=>g.listen));
  Object.assign(crypt.player,point(crypt.map.plan.start));
  tickPlate(250);
  assert(!plate.armed && !plate.alarm);
  Object.assign(crypt.player,position(plate));
  tickPlate(30);
  assert.equal(crypt.alerts,1);
  const spire=beginHeist(4),hound=spire.guards.find(g=>g.hound);
  spire.map.lamps.forEach(l=>l.lit=false);
  Object.assign(spire.player,{x:hound.x-57,y:hound.y});
  assert(seesThief(spire.map,hound,spire.player),'Hound must sense the thief behind it in darkness');
  hearNoise(spire,{x:475,y:280},'stone',HEIST.pebble);
  assert(hound.lured && !seesThief(spire.map,hound,spire.player));
  hound.lured=0;
  for(let i=0;i<70;i++) trackSuspicion(spire,hound,STEP);
  assert(hound.alarm && hound.bellUntil>spire.time);
  console.log('Clock plates, safe crossing, hound scent, pebble diversion and barking passed.');

  const runs=[
    [...BRIAR_ROUTE,30,[951,398],150,[1143,397],[1138,494],150,[1144,350],'E',
      [1044,236],{stone:[876,222]},[1157,167],[1137,46]],
    [...GALLERY_ROUTE,30,[863,343],[993,373],'E',[1118,358],[1140,276],90,[1114,197],
      [1137,51],[1048,176],[979,196],[859,350],180,[711,446],[582,449],'E',[448,438],
      [293,510],'E',[83,500],[349,542],[730,538],[944,518],'E',[1138,509]],
    [...VAULT_ROUTE,[1133,46]],
    [...OBSERVATORY_ROUTE,[600,276],[599,400],'E',[598,500],[749,504],'E',[839,447],[836,334],
      [1023,410],[1141,401],30,[1140,490],[1024,397],[1025,193],[1134,45]],
    [...BELFRY_ROUTE,60,[397,329],{stone:[239,265]},[552,307],[600,494],90,[779,508],
      [859,442],[964,414],[1007,496],[1162,493],'E',[1135,350],[1118,291],[894,141],
      [1008,148],'E',[1134,58],[966,41],[756,118],[600,46]]
  ];
  assert.equal(runs.length,MANORS.length);
  runs.forEach((inputs,index)=>{
    const s=replayHeist(index,inputs);
    assert.equal(s.loot,3);
    assert(s.escaped && !s.caught && !threat(s).hot && !threat(s).seen);
    if(index===1) assert(s.alerts>0,'The gallery escape must survive an alarm');
    else assert.equal(s.alerts,0,s.map.plan.name+' should be escapable without alarms');
    console.log(s.map.plan.name,timecode(s.time),rating(s),s.alerts,'alarms, escaped unseen.');
  });
}
