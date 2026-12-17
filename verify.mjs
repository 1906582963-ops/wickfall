// Local gameplay regression suite. Run with node verify.mjs, no test framework.
import { readFileSync } from 'node:fs';
import { compileFunction } from 'node:vm';
import assert from 'node:assert/strict';

const files = ['config','geometry','manors','sight','lamps','guards','thief','sound','heist','replays'];
const game = files.map(name => readFileSync(new URL('./game/src/'+name+'.js', import.meta.url),'utf8')).join('\n');
const runChecks = compileFunction(game+'\n('+verify.toString()+')()', ['assert']);
runChecks(assert);

function verify() {
  const rest={x:0,y:0};
  const wait=(s,n)=>{for(let i=0;i<n;i++) advanceHeist(s,rest)};
  let repairs=0;
  for(let index=0;index<3;index++) {
    const s=beginHeist(index), map=s.map;
    for(const p of [...map.lamps,...map.relics,map.exit,...map.plan.patrols.flat().map(point)]) {
      assert(walkable(map,p.x,p.y));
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
  assert.equal(threat(captureReplay('cover')).label,'Hidden');
  const snuff=captureReplay('snuff');
  assert.equal(snuff.stones,2);
  assert(snuff.guards.some(g=>g.repair>0));
  assert.equal(captureReplay('vault').loot,3);

  const runs=[
    [...BRIAR_ROUTE,[391,531,1],[681,531],[833,437],[934,411],[1113,462],[1154,490],[1167,123],[1138,39],250],
    [...GALLERY_ROUTE,'E',[1090,338],[957,220],'E',[1024,134],[1128,131],'E',[1130,58],
      [1168,149],[1004,198],[1053,344],[1091,417],[1138,515],300],
    [...VAULT_ROUTE,[1149,134],[1158,72],[1135,40]]
  ];
  runs.forEach((inputs,index)=>{
    const s=replayHeist(index,inputs);
    assert.equal(s.loot,3);
    assert(s.escaped && !s.caught && !threat(s).hot && !threat(s).seen);
    if(index===1) assert(s.alerts>0,'The gallery escape must survive an alarm');
    console.log(s.map.plan.name,timecode(s.time),rating(s),s.alerts,'alarms, escaped unseen.');
  });
}
