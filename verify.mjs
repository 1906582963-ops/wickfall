// Local gameplay regression suite. Run with node verify.mjs, no test framework.
import { readFileSync } from 'node:fs';
import { compileFunction } from 'node:vm';
import assert from 'node:assert/strict';

const files = ['config','geometry','manors','sight','lamps','guards','thief','sound','heist','records','searchlights','replays'];
const game = files.map(name => readFileSync(new URL('./game/src/'+name+'.js', import.meta.url),'utf8')).join('\n');
const runChecks = compileFunction(game+'\n('+verify.toString()+')()', ['assert']);
runChecks(assert);

function verify() {
  const rest={x:0,y:0};
  const wait=(s,n)=>{for(let i=0;i<n;i++) advanceHeist(s,rest)};
  let repairs=0;
  for(let index=0;index<MANORS.length;index++) {
    const s=beginHeist(index), map=s.map;
    assert.equal(s.stones,3);
    for(const g of s.guards.filter(g=>g.sentry)) {
      assert(clearLine(map,...g.rail,RADIUS),'Nightwatch route intersects cover');
      for(const v of map.veils) {
        const [a,b]=g.rail;
        assert(hitBox(a.x,a.y,b.x-a.x,b.y-a.y,v,RADIUS)>1);
      }
    }
    for(const p of [...map.lamps,...map.relics,...map.caches,...(map.key?[map.key]:[]),map.exit,...map.plan.patrols.flat().map(point)]) {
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
      assert(lamp.owner && !lamp.owner.sentry);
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
  assert.equal(captureReplay('vault').loot,3);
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
  for(let i=0;i<42;i++) sweepSearchlight(sentry,beam,STEP);
  assert(beam.alarm && sentry.guards.some(g=>g.listen>0));
  Object.assign(sentry.player,point(sentry.map.plan.start));
  for(let i=0;i<250;i++) sweepSearchlight(sentry,beam,STEP);
  assert(!beam.alarm && !beam.meter);
  console.log('Lamp choice, alarm bell, stone refill, key gate, beam occlusion and recovery passed.');

  const runs=[
    [...BRIAR_ROUTE,[391,531,1],[681,531],[833,437],[934,411],[1113,462],[1154,490],[1167,123],[1138,39],250],
    [...GALLERY_ROUTE,20,'E',[1090,338],[957,220],'E',[1024,134],[1128,131],'E',[1130,58],
      [1168,149],[1004,198],[1053,344],[1091,417],[1138,515],300],
    [...VAULT_ROUTE,[1149,134],[1158,72],[1135,40]],
    [...OBSERVATORY_ROUTE,[600,276],[598,500],[749,504],'E',[839,447],[836,334],
      [1015,337],[1023,410],[1141,401],30,[1140,490],[1024,397],[1025,193],[1134,45],310]
  ];
  runs.forEach((inputs,index)=>{
    const s=replayHeist(index,inputs);
    assert.equal(s.loot,3);
    assert(s.escaped && !s.caught && !threat(s).hot && !threat(s).seen);
    if(index===1) assert(s.alerts>0,'The gallery escape must survive an alarm');
    console.log(s.map.plan.name,timecode(s.time),rating(s),s.alerts,'alarms, escaped unseen.');
  });
}
